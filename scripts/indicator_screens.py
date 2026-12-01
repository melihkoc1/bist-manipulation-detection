"""MEL-20 A: "Teknik analizci taraması" modele karşı (yalnız değerlendirme; model değişmez).

Soru: Haftalık ilk 20 listesini tek bir klasik indikatörle (RSI, MFI, Bollinger %B, ADX, OBV)
ya da basit bir tarama kuralıyla (RSI > 70 ve hacim 2 katı) yapan biri, SPK vakalarını
Kural + PU modeli kadar yakalar mıydı?

Tasarım (Linear MEL-20'de sonuçlardan önce kaydedildi):
- İndikatörler fiyat tablosundan, yalnız t gününe kadarki veriyle, standart parametrelerle hesaplanır.
  Gün içi yüksek/düşük düzeltilmiş ölçeğe close/close_raw ile çevrilir; hacim = TL işlem hacmi.
- Haftalık skor = haftadaki en yüksek günlük değer (modelle aynı to_weekly); evren = Kural + PU'nun
  aynı hafta skorladığı hisseler (aynı hisse-hafta kümesi), sıra ve yüzdelik bu küme içinde.
- Tarama: işaretli hisseler RSI'ye göre üstte; işaretsizler rastgele sırada (tarama yalnız işaretlileri
  listeler, kalan yerler rastgele dolar).
- Ölçüm: evaluate_v2 ile aynı (AUC, recall@20, rastgele taban, lift; 2017–2026, 123 vaka) ve
  Kural + PU'ya karşı eşleştirilmiş vaka bootstrap'i (compare_v2 ile aynı).

Kullanım: python scripts/indicator_screens.py
Çıktı:    data/interim/scores_ind/*.parquet, data/interim/results/indicator_screens.csv
"""

import sys
from pathlib import Path

import duckdb
import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).parent))
from compare_v2 import per_case  # noqa: E402
from evaluate_v2 import evaluate_file, load_cases, peak_dates  # noqa: E402

from bistmd.eval import weekly as W  # noqa: E402
from bistmd.paths import DB_PATH, INTERIM  # noqa: E402

OUT = INTERIM / "scores_ind"
REF = "honest_none_4_kural_pu"
N_BOOT = 4000


def wilder(x: pd.Series, n: int) -> pd.Series:
    return x.ewm(alpha=1 / n, adjust=False, min_periods=n).mean()


def indicators(p: pd.DataFrame) -> pd.DataFrame:
    p = p.sort_values("date").reset_index(drop=True)
    for c in ("close", "close_raw", "high_raw", "low_raw", "value_try"):
        p[c] = pd.to_numeric(p[c], errors="coerce")
    adj = p["close"] / p["close_raw"]
    c, h, lo = p["close"], p["high_raw"] * adj, p["low_raw"] * adj
    h, lo = np.maximum(h, c), np.minimum(lo, c)
    vol = p["value_try"].where(p["value_try"] > 0)
    f = pd.DataFrame({"ticker": p["ticker"], "date": p["date"]})

    d = c.diff()
    rs = wilder(d.clip(lower=0), 14) / wilder(-d.clip(upper=0), 14)
    f["rsi14"] = 100 - 100 / (1 + rs)

    tp = (h + lo + c) / 3
    mf = vol.fillna(0)  # TL hacim ≈ tipik fiyat × adet
    pos = mf.where(tp.diff() > 0, 0).rolling(14, min_periods=14).sum()
    neg = mf.where(tp.diff() < 0, 0).rolling(14, min_periods=14).sum()
    f["mfi14"] = 100 * pos / (pos + neg)

    ma, sd = c.rolling(20, min_periods=20).mean(), c.rolling(20, min_periods=20).std(ddof=0)
    f["bb_pctb"] = (c - (ma - 2 * sd)) / (4 * sd)

    up, dn = h.diff(), -lo.diff()
    pdm = up.where((up > dn) & (up > 0), 0)
    ndm = dn.where((dn > up) & (dn > 0), 0)
    tr = pd.concat([h - lo, (h - c.shift()).abs(), (lo - c.shift()).abs()], axis=1).max(axis=1)
    atr = wilder(tr, 14)
    pdi, ndi = 100 * wilder(pdm, 14) / atr, 100 * wilder(ndm, 14) / atr
    adx = wilder(100 * (pdi - ndi).abs() / (pdi + ndi), 14)
    f["adx14_up"] = adx.where(pdi > ndi, -adx)  # yükseliş trendinin gücü; düşüş trendi en alta

    obv = (np.sign(d).fillna(0) * vol.fillna(0)).cumsum()
    f["obv20"] = (obv - obv.shift(20)) / vol.fillna(0).rolling(20, min_periods=20).sum()

    vratio = vol / vol.shift(1).rolling(20, min_periods=10).median()
    f["scan_flag"] = ((f["rsi14"] > 70) & (vratio > 2)).astype(float)
    return f.replace([np.inf, -np.inf], np.nan)


SCREENS = {
    "ind_rsi14": "RSI (14)",
    "ind_mfi14": "MFI (14)",
    "ind_bb_pctb": "Bollinger %B (20, 2)",
    "ind_adx14_up": "ADX (14), yükseliş yönlü",
    "ind_obv20": "OBV 20 gün eğimi",
    "ind_scan": "Tarama: RSI>70 ve hacim>2×",
}


def weekly(daily: pd.DataFrame, col: str, ref: pd.DataFrame) -> pd.DataFrame:
    s = daily[["ticker", "date", col]].dropna().rename(columns={col: "score"})
    s["week"] = s["date"].dt.to_period("W-FRI").astype(str)
    wk = s.groupby(["week", "ticker"], as_index=False).agg(score=("score", "max"))
    wk = ref[["week", "ticker", "week_start", "week_end"]].merge(wk, on=["week", "ticker"], how="left")
    # Değeri hesaplanamayan (yeni hisse vb.) hisse-haftalar en alta
    wk["score"] = wk["score"].fillna(-np.inf)
    wk["n_week"] = wk.groupby("week")["ticker"].transform("size")
    wk["rank"] = wk.groupby("week")["score"].rank(ascending=False, method="first")
    wk["pct"] = 1 - (wk["rank"] - 1) / wk["n_week"]
    return wk[["week", "ticker", "score", "n_week", "rank", "pct", "week_start", "week_end"]]


def main() -> None:
    con = duckdb.connect(str(DB_PATH), read_only=True)
    px = con.execute("SELECT ticker, date, close, close_raw, high_raw, low_raw, value_try FROM prices "
                     "WHERE date >= '2011-01-01'").df()
    con.close()
    px["date"] = pd.to_datetime(px["date"])
    daily = pd.concat([indicators(g) for _, g in px.groupby("ticker", sort=False)], ignore_index=True)
    rng = np.random.default_rng(0)
    daily["scan"] = np.where(daily["scan_flag"] == 1, 100 + daily["rsi14"], rng.random(len(daily)))
    daily.loc[daily["scan_flag"].isna(), "scan"] = np.nan

    ref = pd.read_parquet(INTERIM / "scores_v2" / f"{REF}.parquet")
    OUT.mkdir(parents=True, exist_ok=True)
    cols = {"ind_rsi14": "rsi14", "ind_mfi14": "mfi14", "ind_bb_pctb": "bb_pctb", "ind_adx14_up": "adx14_up",
            "ind_obv20": "obv20", "ind_scan": "scan"}
    for name, col in cols.items():
        wk = weekly(daily, col, ref)
        wk.to_parquet(OUT / f"honest_none_{name}.parquet", index=False)
        print(f"{name}: {len(wk):,} hisse-hafta, değer yok {np.isinf(wk['score']).mean():.1%}", flush=True)
    # Tarama kaç hisse işaretliyor? (haftalık)
    fl = daily.dropna(subset=["scan_flag"]).copy()
    fl["week"] = fl["date"].dt.to_period("W-FRI").astype(str)
    nflag = fl.groupby(["week", "ticker"])["scan_flag"].max().groupby("week").sum()
    nflag = nflag[nflag.index.isin(ref["week"].unique())]
    print(f"tarama: haftada işaretli hisse medyan {nflag.median():.0f}, ort {nflag.mean():.1f}")

    exact, core6, any12 = load_cases()
    peaks = peak_dates(exact)
    rows = []
    paths = [INTERIM / "scores_v2" / f"honest_none_{m}.parquet" for m in ("random", "0a_kural", "4_kural_pu")]
    paths += [OUT / f"honest_none_{n}.parquet" for n in cols]
    for path in paths:
        rows += [r for r in evaluate_file(path, exact, core6, any12, peaks) if r["period"] in ("2017–2026", "2017–2021", "2022–2026")]
    res = pd.DataFrame(rows)

    # Eşleştirilmiş: her tarama − Kural + PU ve − rastgele (aynı 2017–2026 vakaları)
    ex17 = exact[exact["start"].dt.year >= 2017]
    cache = {}
    for n in [f"scores_v2/honest_none_{m}" for m in ("random", "4_kural_pu")] + [f"scores_ind/honest_none_{n}" for n in cols]:
        cache[n] = per_case(n, ex17, any12)
    prs = []
    brng = np.random.default_rng(0)
    for n in cols:
        for base in ("4_kural_pu", "random"):
            (aa, da), (ab, db) = cache[f"scores_ind/honest_none_{n}"], cache[f"scores_v2/honest_none_{base}"]
            cs = aa.index.intersection(ab.index).intersection(da.index).intersection(db.index)
            sa, na, sb, nb = aa.loc[cs, "sum"].to_numpy(), aa.loc[cs, "size"].to_numpy(), ab.loc[cs, "sum"].to_numpy(), ab.loc[cs, "size"].to_numpy()
            xa, xb = da.loc[cs, "detected"].to_numpy(float), db.loc[cs, "detected"].to_numpy(float)
            idx = brng.integers(0, len(cs), size=(N_BOOT, len(cs)))
            dauc = sa[idx].sum(1) / na[idx].sum(1) - sb[idx].sum(1) / nb[idx].sum(1)
            drec = xa[idx].mean(1) - xb[idx].mean(1)
            prs.append({"tarama": n, "karşı": base, "vaka": len(cs),
                        "dAUC": sa.sum() / na.sum() - sb.sum() / nb.sum(),
                        "dAUC_lo": np.quantile(dauc, .025), "dAUC_hi": np.quantile(dauc, .975),
                        "drec20": xa.mean() - xb.mean(),
                        "drec_lo": np.quantile(drec, .025), "drec_hi": np.quantile(drec, .975)})
    pr = pd.DataFrame(prs)
    (INTERIM / "results").mkdir(parents=True, exist_ok=True)
    res.to_csv(INTERIM / "results" / "indicator_screens.csv", index=False)
    pr.to_csv(INTERIM / "results" / "indicator_screens_paired.csv", index=False)

    pd.set_option("display.width", 200)
    for per in ("2017–2026", "2017–2021", "2022–2026"):
        r = res[res["period"] == per]
        print(f"\n== {per} ({int(r['n_cases'].max())} vaka)")
        for _, x in r.iterrows():
            print(f"{x['model']:16s} AUC {x['auc']:.3f} [{x['auc_lo']:.3f}–{x['auc_hi']:.3f}]  "
                  f"rec@20 {x['rec@20']:.3f} (rnd {x['rnd@20']:.3f}) lift {x['lift@20']:.2f}  "
                  f"rec@50 {x['rec@50']:.3f}  önce@20 {x['pre_peak@20']:.2f}  isabet@10 lift {x['plift@10']:.1f}")
    print("\n== Eşleştirilmiş (2017–2026)")
    for _, x in pr.iterrows():
        print(f"{x['tarama']:14s} − {x['karşı']:10s} dAUC {x['dAUC']:+.3f} [{x['dAUC_lo']:+.3f}, {x['dAUC_hi']:+.3f}]  "
              f"drec20 {x['drec20']:+.3f} [{x['drec_lo']:+.3f}, {x['drec_hi']:+.3f}]")


if __name__ == "__main__":
    main()
