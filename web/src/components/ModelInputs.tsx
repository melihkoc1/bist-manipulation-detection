import { useT } from "../i18n";
import { FEATURE_TEXT, RULE_TEXT } from "./ui";

type L2 = [string, string];

/** Kural modeli: 6 kural (src/bistmd/models/core.py RuleScore ile aynı eşikler). */
const RULES: { k: keyof typeof RULE_TEXT; cond: L2; why: L2 }[] = [
  { k: "excess_ret_20",
    cond: ["Son 20 işlem gününde hissenin getirisi BIST 100'ün en az 30 puan (logaritmik) üzerinde.", "Over the last 20 trading days the stock beat the BIST 100 by at least 30 points (log return)."],
    why: ["Piyasa yükselirken her hisse yükselir; şüpheli olan, piyasadan kopan yükseliştir.", "When the market rises everything rises; what is suspicious is a rise detached from the market."] },
  { k: "value_ratio_5d_60",
    cond: ["Son 5 günün ortalama işlem hacmi (TL), önceki 60 günün normalinin en az 3 katı.", "Average trading value (TL) of the last 5 days is at least 3× the normal of the previous 60 days."],
    why: ["Pompalama hacimle gelir: fiyatı itmek ve yeni alıcı çekmek için işlem yoğunluğu artırılır.", "A pump comes with volume: trading is ramped up to push the price and attract new buyers."] },
  { k: "close_loc_5",
    cond: ["Son 5 günde kapanış ortalama olarak günün en düşük–en yüksek aralığının üst %30'unda.", "Over the last 5 days the close sat on average in the top 30% of the daily low–high range."],
    why: ["Fiyatın her gün sonunda tepeye taşınması, sürekli alım baskısının ya da kapanışa yönelik emirlerin izi olabilir.", "A price carried to the top every day can reflect constant buying pressure or orders aimed at the close."] },
  { k: "limit_up_10",
    cond: ["Son 10 işlem gününde en az 2 kez tavan.", "At least 2 limit-up days in the last 10 trading days."],
    why: ["BIST'te günlük fiyat değişim sınırı var; art arda tavan pompalamanın tipik görüntüsüdür ve yeni alıcıları cezbeder.", "BIST has a daily price limit; repeated limit-ups are the typical look of a pump and lure new buyers."] },
  { k: "float_turnover_ratio_60",
    cond: ["Halka açık payların günlük el değiştirme hızı, önceki 60 günün normalinin en az 3 katı.", "Daily turnover of the free float is at least 3× its normal of the previous 60 days."],
    why: ["Halka açık kısmı küçük hisselerde az parayla büyük etki yaratılabilir; devir hızı bunu hacimden daha iyi ölçer.", "In stocks with a small free float little money moves the price a lot; turnover measures this better than value traded."] },
  { k: "up_days_10",
    cond: ["Son 10 işlem gününün en az 7'sinde fiyat yükseldi.", "The price rose on at least 7 of the last 10 trading days."],
    why: ["Doğal yükselişlerde geri çekilmeler olur; manipülasyonda fiyat çoğu zaman merdiven gibi, kesintisiz çıkar.", "Natural rallies have pullbacks; in manipulation the price often climbs like a staircase, without breaks."] },
];

/** Öğrenen modelin (PU) 32 göstergesi, gruplu. Adlar FEATURE_TEXT ile aynı. */
const GROUPS: { title: L2; items: { keys: string[]; what: L2; why: L2 }[] }[] = [
  { title: ["Getiri ve yükseliş", "Return and rise"], items: [
    { keys: ["ret_1", "ret_5", "ret_20", "ret_60"],
      what: ["Hissenin 1 gün, 1 hafta, 1 ay ve 3 aydaki fiyat değişimi.", "The stock's price change over 1 day, 1 week, 1 month and 3 months."],
      why: ["Pompalamanın ana izi hızlı ve büyük yükseliştir; farklı süreler kısa sıçramayı uzun yükselişten ayırır.", "The main trace of a pump is a fast, large rise; several horizons separate a short spike from a long run-up."] },
    { keys: ["ret_5_z", "ret_20_z"],
      what: ["Haftalık ve aylık getirinin, hissenin kendi normal oynaklığına bölünmüş hâli.", "Weekly and monthly return divided by the stock's own normal volatility."],
      why: ["Oynak bir hissede %20 sıradandır, durgun bir hissede olağan dışı; her hisse kendi geçmişiyle karşılaştırılır.", "20% is ordinary for a volatile stock and extraordinary for a quiet one; each stock is compared with its own past."] },
    { keys: ["up_days_10"],
      what: ["Son 10 işlem gününden kaçında fiyatın yükseldiği.", "On how many of the last 10 trading days the price rose."],
      why: ["Kesintisiz, geri çekilmesiz yükselişi yakalar.", "Catches a steady rise without pullbacks."] },
    { keys: ["dist_from_60_low"],
      what: ["Kapanışın son 3 ayın en düşük fiyatından ne kadar yukarıda olduğu.", "How far the close is above the lowest price of the last 3 months."],
      why: ["Yükselişin toplam büyüklüğü; öğrenen modelin en çok baktığı ikinci gösterge.", "The total size of the rise; the second most important input of the learning model."] },
    { keys: ["drawdown_from_60_high"],
      what: ["Kapanışın son 3 ayın zirvesinden ne kadar aşağıda olduğu.", "How far the close is below the high of the last 3 months."],
      why: ["Hissenin zirvede mi yoksa zirveden düşüşte mi olduğunu gösterir (yükseliş ya da satış evresi).", "Shows whether the stock is at its peak or falling from it (run-up or sell-off phase)."] },
  ] },
  { title: ["Oynaklık", "Volatility"], items: [
    { keys: ["vol_20"],
      what: ["Son 1 ayda günlük getirilerin ne kadar dalgalandığı.", "How much daily returns fluctuated over the last month."],
      why: ["Fiyat davranışının ne kadar sert olduğunu ölçer; diğer göstergeler için referanstır.", "Measures how violent price behaviour is; a reference for other inputs."] },
    { keys: ["vol_ratio_20_60"],
      what: ["Son 1 ayın oynaklığı ÷ son 3 ayın oynaklığı.", "Volatility of the last month ÷ volatility of the last 3 months."],
      why: ["Sakin bir hissenin aniden hareketlenmesini yakalar.", "Catches a quiet stock suddenly coming alive."] },
  ] },
  { title: ["Piyasaya göre", "Relative to the market"], items: [
    { keys: ["xu_ret_20"],
      what: ["BIST 100 endeksinin son 1 aylık getirisi.", "The BIST 100 index's return over the last month."],
      why: ["Genel piyasa yükselişini hisseye özgü yükselişten ayırmak için.", "Separates a market-wide rally from a stock-specific one."] },
    { keys: ["excess_ret_5", "excess_ret_20"],
      what: ["Hissenin 1 haftalık ve 1 aylık getirisi eksi BIST 100'ün aynı dönemdeki getirisi.", "The stock's 1-week and 1-month return minus the BIST 100's over the same period."],
      why: ["Piyasadan kopan yükselişi ölçer.", "Measures a rise detached from the market."] },
    { keys: ["up_while_market_down_20"],
      what: ["Hisse 1 ayda %20'den fazla yükselirken endeks düşmüş mü.", "Whether the stock rose more than 20% in a month while the index fell."],
      why: ["Piyasaya rağmen gelen sert yükseliş, hisseye özgü bir gücün işaretidir.", "A sharp rise against the market signals a stock-specific force."] },
  ] },
  { title: ["İşlem hacmi", "Trading volume"], items: [
    { keys: ["value_ratio_20", "value_ratio_60"],
      what: ["Günlük TL işlem hacmi ÷ önceki 1 ve 3 ayın medyan hacmi.", "Daily trading value (TL) ÷ median value of the previous 1 and 3 months."],
      why: ["Bir günlük hacim patlamasını hissenin kendi normaline göre ölçer.", "Measures a one-day volume burst against the stock's own normal."] },
    { keys: ["value_ratio_5d_60"],
      what: ["Son 5 günün ortalama hacmi ÷ önceki 3 ayın medyan hacmi.", "Average value of the last 5 days ÷ median value of the previous 3 months."],
      why: ["Tek günlük sıçrama yerine birkaç gün süren hacim artışını yakalar.", "Catches a volume rise lasting several days rather than a one-day spike."] },
    { keys: ["value_up_streak"],
      what: ["İşlem hacminin üst üste kaç gün arttığı.", "How many days in a row trading value has increased."],
      why: ["Yavaş yavaş büyüyen ilgiyi yakalar.", "Catches gradually building interest."] },
  ] },
  { title: ["Halka açık payların devir hızı", "Free-float turnover"], items: [
    { keys: ["float_turnover", "float_turnover_5"],
      what: ["Günlük ve haftalık işlem hacmi ÷ halka açık payların piyasa değeri: halka açık kısmın ne kadarının el değiştirdiği.", "Daily and weekly trading value ÷ market value of the free float: how much of the free float changed hands."],
      why: ["Halka açık kısmı küçük hisselerde az hacim bile fiyatı çok etkiler. Haftalık devir, öğrenen modelin en çok baktığı gösterge.", "In stocks with a small free float even little volume moves the price. Weekly turnover is the learning model's most important input."] },
    { keys: ["float_turnover_ratio_60"],
      what: ["Bugünkü devir hızı ÷ önceki 3 ayın normali.", "Today's turnover ÷ its normal over the previous 3 months."],
      why: ["Devir hızının hissenin kendi normaline göre ne kadar olağan dışı olduğunu gösterir.", "Shows how unusual turnover is relative to the stock's own normal."] },
  ] },
  { title: ["Kapanış davranışı", "Closing behaviour"], items: [
    { keys: ["close_loc", "close_loc_5"],
      what: ["Kapanışın günün en düşük–en yüksek aralığında nerede olduğu (0 = dipte, 1 = tepede); günlük ve 5 gün ortalaması.", "Where the close sits in the day's low–high range (0 = at the low, 1 = at the high); daily and 5-day average."],
      why: ["Fiyatın gün sonunda sürekli tepeye taşınması alım baskısının izidir.", "A price carried to the top at every close is a trace of buying pressure."] },
    { keys: ["close_vs_vwap", "close_vs_vwap_5", "close_vs_vwap_5_z", "close_above_vwap_10"],
      what: ["Kapanış fiyatının günün işlem hacmiyle ağırlıklı ortalama fiyatına göre konumu; 5 gün ortalaması, bunun olağan dışılığı ve son 10 günde kapanışın kaç kez belirgin biçimde ortalamanın üstünde kaldığı.", "The close relative to the day's volume-weighted average price; its 5-day average, how unusual that is, and how often in 10 days the close sat clearly above the average."],
      why: ["\"Kapanış oyunu\"nu arar: gün boyu ortalama fiyattan işlem görürken kapanışta fiyatı yukarı çekmek.", "Looks for \"marking the close\": trading around the average all day, then pushing the price up at the close."] },
  ] },
  { title: ["Tavan", "Limit-up"], items: [
    { keys: ["limit_up", "limit_up_streak", "limit_up_10"],
      what: ["Bugün tavan olup olmadığı, art arda kaç tavan yapıldığı ve son 10 günde kaç tavan olduğu.", "Whether today is a limit-up day, how many limit-ups came in a row and how many in the last 10 days."],
      why: ["BIST'e özgü: günlük fiyat sınırına art arda dayanmak pompalamanın tipik görüntüsüdür.", "Specific to BIST: hitting the daily price limit repeatedly is the typical look of a pump."] },
  ] },
  { title: ["Diğer", "Other"], items: [
    { keys: ["trading_gap_60"],
      what: ["Son 3 ayda 5 günden uzun işlem arası sayısı.", "Number of trading gaps longer than 5 days in the last 3 months."],
      why: ["İşlem durdurma ya da uzun süre işlem görmeme, hissenin olağan dışı bir dönemden geçtiğini gösterebilir.", "A trading halt or long inactivity can mean the stock is going through an unusual period."] },
  ] },
];

const sub = { fontSize: 13, lineHeight: 1.55 } as const;

export function ModelInputs() {
  const f = useT();
  const n = GROUPS.reduce((s, g) => s + g.items.reduce((t, it) => t + it.keys.length, 0), 0);
  return (
    <>
      <section id="kurallar" className="card" aria-labelledby="rules-h" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <h2 id="rules-h" style={{ fontSize: 18, fontWeight: 600 }}>{f.L("Kural modeli: 6 kural", "Rule model: 6 rules")}</h2>
          <p style={{ fontSize: 14, lineHeight: 1.55 }} className="muted">
            {f.L("Her gün, her hisse için aşağıdaki kuralların kaçının sağlandığı sayılır (0–6); skor bu sayıdır. Eşitlikler 1 aylık getirinin olağan dışılığıyla bozulur. Eşikler borsa gözetiminin uyarı mantığına benzetilerek sabit belirlendi; bu model veriden bir şey öğrenmez.",
                 "Each day, for each stock, the system counts how many of the rules below hold (0–6); that count is the score. Ties are broken by how unusual the 1-month return is. Thresholds are fixed, mirroring the logic of exchange surveillance alerts; this model learns nothing from the data.")}
          </p>
        </div>
        <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column" }}>
          {RULES.map((r, i) => (
            <li key={r.k} style={{ display: "grid", gridTemplateColumns: "28px 1fr", gap: 10, padding: "12px 0", borderTop: "1px solid var(--line)" }}>
              <span style={{ fontWeight: 600, color: "var(--teal-ink)" }}>{i + 1}</span>
              <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
                <strong style={{ fontSize: 15 }}>{f.L(...RULE_TEXT[r.k].label)}</strong>
                <span style={sub}>{f.L(...r.cond)}</span>
                <span style={sub} className="muted">{f.L(...r.why)}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="gostergeler" className="card" aria-labelledby="feat-h" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <h2 id="feat-h" style={{ fontSize: 18, fontWeight: 600 }}>{f.L(`Öğrenen model (PU): ${n} gösterge`, `Learning model (PU): ${n} inputs`)}</h2>
          <p style={{ fontSize: 14, lineHeight: 1.55 }} className="muted">
            {f.L("Bu göstergeler her hisse için günlük hesaplanır; her biri yalnızca o güne kadarki veriyi kullanır ve \"normal\" seviye ölçülürken o gün dışarıda bırakılır. Kurallardan farklı olarak eşik yoktur: model, SPK vakalarından hangi birleşimlerin şüpheli olduğunu kendisi öğrenir. Ana skor, kural ve öğrenen model sıralarının eşit ağırlıklı ortalamasıdır.",
                 "These inputs are computed daily for each stock; each uses only data up to that day, and the day itself is left out when measuring the \"normal\" level. Unlike the rules there are no thresholds: the model learns from SPK cases which combinations are suspicious. The main score is the equal-weight average of the rule and learning-model ranks.")}
          </p>
        </div>
        {GROUPS.map((g) => (
          <div key={g.title[0]} style={{ display: "flex", flexDirection: "column" }}>
            <h3 className="eyebrow" style={{ padding: "8px 0" }}>{f.L(...g.title)}</h3>
            {g.items.map((it) => (
              <div key={it.keys[0]} style={{ display: "flex", flexDirection: "column", gap: 4, padding: "10px 0", borderTop: "1px solid var(--line)" }}>
                <strong style={{ fontSize: 14 }}>{it.keys.map((k) => f.L(...FEATURE_TEXT[k].label)).join(" · ")}</strong>
                <span style={sub}>{f.L(...it.what)}</span>
                <span style={sub} className="muted">{f.L(...it.why)}</span>
              </div>
            ))}
          </div>
        ))}
        <p style={{ fontSize: 13, lineHeight: 1.55, paddingTop: 12, borderTop: "1px solid var(--line)" }} className="muted">
          <strong style={{ color: "var(--text)" }}>{f.L("Bilerek dışarıda bırakılanlar: ", "Deliberately left out: ")}</strong>
          {f.L("halka açıklık oranı, piyasa değeri ve sığlık (model bunlarla şirket tipini ezberledi, sonuç kötüleşti); KAP haber sayıları (katkı vermedi); TL cinsinden fiyat ve hacim seviyeleri (enflasyon yüzünden yıllar arasında karşılaştırılamaz). Denenip eklenmeyen diğer göstergeler Denemeler sayfasında.",
               "free-float ratio, market value and illiquidity (the model memorised company types and got worse); KAP news counts (no gain); price and value levels in TL (not comparable across years because of inflation). Other indicators that were tried and not added are on the Experiments page.")}
        </p>
      </section>
    </>
  );
}
