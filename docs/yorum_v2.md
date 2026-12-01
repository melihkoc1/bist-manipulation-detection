# Değerlendirme v2 — yorum

Sayılar `docs/sonuclar_v2.md` içinde (`scripts/evaluate_v2.py` ve `scripts/compare_v2.py` üretir,
her çalıştırmada yeniden yazılır). Bu dosya elle tutulan yorumdur; scriptler dokunmaz.

## Deneme (01.12.2026): Klasik indikatör ailelerinden 8 yeni gösterge — kazanç yok (Linear MEL-20 B)

**Soru.** Kullanıcının indikatör listesinde modelde karşılığı olmayan dört aile yeni bilgi taşıyor mu?
(1) trend düzgünlüğü (KAMA, ADX), (2) sıkışma (Bollinger / Keltner genişliği, ATR), (3) işaretli hacim ve
uyumsuzluk (OBV, MFI, RSI uyumsuzluğu), (4) "indikatör takipçisini çekme": manipülatör bireysel yatırımcıyı
çekmek için MA200 kırılması gibi teknik sinyal üretiyor olabilir.

**Tasarım (sonuçtan önce MEL-20'de).** PU'ya 8 gösterge eklendi, kural modeli değişmedi: `er_20` (KAMA verim
oranı), `adx_14`, `bbw_ratio_120` (Bollinger genişliği / önceki 120 günün en darı), `atr_range_ratio` (gün içi
aralık / kapanıştan kapanışa oynaklık), `down_vol_share_10` (düşen günlerin hacim payı), `obv_div_20` (OBV
eğimi − işaretli verim oranı), `rsi_bear_div` (fiyat 60 günlük zirvede, RSI kendi zirvesinin altında),
`days_since_ma200_break` (MA200 üstüne çıkıştan beri gün, ≤ 60). Hepsi yalnız geçmiş veriyle; kesme testiyle
sızıntısız doğrulandı. Aynı dürüst yıllık eğitim, `exp_compare.py` ile eşli bootstrap. Benimseme: Kural + PU'da
anlamlı artış.

**Sonuç (2017–2026, 123 vaka eşli).**

| Model | AUC ana → deney | Fark [%95 GA] | Yakalama@20 ana → deney | Fark [%95 GA] |
|---|---|---|---|---|
| PU | 0,833 → 0,829 | −0,004 [−0,014, +0,006] anlamsız | 0,624 → 0,600 | −0,008 [−0,057, +0,041] anlamsız |
| Kural + PU | 0,849 → 0,848 | −0,001 [−0,007, +0,004] anlamsız | 0,672 → 0,672 | +0,000 [−0,049, +0,041] anlamsız |

2012–2026'da Kural + PU yakalama 0,712 → 0,723, AUC 0,806 → 0,808 (eşli test yapılmadı, 2017–2026 ana).

**Tek başına göstergeler (betimleme, tasarımda test edilmedi; haftalık AUC, 2017–2026).**
- Trend düzgünlüğü ve sıkışma tek başına bilgili: verim oranı 0,728, bant genişliği oranı 0,717, ADX 0,701.
  Modele katkı vermemeleri, bu bilginin mevcut getiri / oynaklık göstergelerinde zaten olduğunu gösteriyor.
- Hacim yönü beklenenin tersi: vaka haftalarında düşen günlerin hacim payı daha düşük (medyan 0,34 / 0,52,
  AUC 0,31). Yani yükseliş sırasında bir "dağıtım" izi değil, alım baskısı görülüyor; OBV uyumsuzluğu da
  zayıf ve ters yönde (AUC 0,45).
- RSI ayı uyumsuzluğu vaka haftalarında daha sık (%40 / %15, AUC 0,58): fiyat zirvede ama momentum zayıflıyor.
- "Takipçiyi çekme" hipotezi desteklenmedi: son 60 günde MA200 kırılması vaka haftalarının %43'ünde, diğerlerinin
  %30'unda; ama sıralama gücü anlamsız (AUC 0,519 [0,460–0,579]).

**Karar.** Eklenmedi; kod geri alındı (yama saklandı). A tabanıyla birlikte yorum: kullanıcının indikatör
listesindeki bilginin büyük kısmı modelde zaten var. Günlük fiyat ve hacimden yeni bilgi çıkarma alanı büyük
ölçüde tükendi; literatürde kalan farklı boyut likidite / işlem kalitesi (yüksek–düşükten alış-satış farkı
tahmini, fiyat–hacim ilişkisi) ve gün içi / AKD verisi.

## Taban (01.12.2026): "Teknik analizci taraması" modele karşı — klasik indikatörler (Linear MEL-20 A)

**Soru.** Haftalık ilk 20 listesini kullanıcının grafik ekranındaki klasik bir indikatörle yapan biri SPK
vakalarını Kural + PU kadar yakalar mıydı? Jüri sorusu: "Bunu bir trader ekranıyla da bulamaz mıydınız?"
Model değişmedi; yalnız değerlendirme.

**Tasarım (sonuçtan önce MEL-20'de).** Fiyat tablosundan, yalnız t gününe kadarki veriyle standart
parametreler: RSI (14), MFI (14; para akışı = TL hacim), Bollinger %B (20, 2), ADX (14; +DI < −DI ise
eksi, yani yükseliş trendinin gücü), OBV 20 gün eğimi (20 günlük OBV değişimi / 20 günlük hacim) ve
basit tarama "RSI > 70 ve hacim > 20 günlük medyanın 2 katı" (işaretliler RSI'ye göre üstte, kalanlar
rastgele). Haftalık skor = haftadaki en yüksek günlük değer; evren = Kural + PU'nun aynı hafta skorladığı
hisseler. Ölçüm `evaluate_v2` ve `compare_v2` ile aynı (2017–2026, 125 vaka, eşli vaka bootstrap'i 4.000).
Betik: `scripts/indicator_screens.py`.

**Sonuç (2017–2026).**

| Sıralama | AUC [%95 GA] | Yakalama@20 (rastgele 0,232) | İlk 10 isabeti | Kural + PU'ya göre AUC farkı | Yakalama farkı |
|---|---|---|---|---|---|
| Kural + PU (ana model) | 0,849 [0,820–0,878] | 0,672 | 0,100 | — | — |
| Kural | 0,812 | 0,648 | 0,071 | | |
| RSI (14) | 0,797 [0,762–0,828] | 0,576 | 0,093 | −0,053 [−0,073, −0,031] anlamlı | −0,081 [−0,146, −0,016] anlamlı |
| MFI (14) | 0,763 | 0,576 | 0,072 | −0,087 anlamlı | −0,081 [−0,154, −0,008] anlamlı |
| OBV 20 gün eğimi | 0,771 | 0,608 | 0,085 | −0,079 anlamlı | −0,065 [−0,138, +0,008] anlamsız |
| Tarama RSI>70 ve hacim 2× | 0,659 | 0,600 | 0,080 | −0,192 anlamlı | −0,057 [−0,114, +0,000] sınırda |
| Bollinger %B | 0,702 | 0,568 | 0,037 | −0,146 anlamlı | −0,106 [−0,203, +0,000] sınırda |
| ADX (14), yükseliş yönlü | 0,738 | 0,400 | 0,078 | −0,112 anlamlı | −0,260 anlamlı |
| Rastgele | 0,494 | 0,216 | 0,029 | | |

- Her indikatör rastgeleden çok iyi (yakalama +0,19 ile +0,39, hepsi anlamlı): SPK vakalarının büyük kısmı
  "güçlü yükselen hisse" olduğu için herhangi bir momentum göstergesi onları öne çıkarıyor.
- Kural + PU her indikatörden AUC'de anlamlı üstün (+0,05 ile +0,19). İlk 20 yakalamasında RSI, MFI ve
  ADX'e üstünlüğü anlamlı; OBV, Bollinger ve taramaya karşı fark aynı yönde (+6 ile +11 puan) ama anlamlı
  değil ya da sınırda.
- Fark son yıllarda büyüyor: 2017–2021'de RSI 0,678 / model 0,733; 2022–2026'da RSI 0,314 / model 0,514
  (OBV 0,429, Bollinger 0,486). 2022 sonrası yükselişlerin çoğu genel piyasa yükselişi; tek indikatör bunu
  ayıramıyor, modeldeki endeksten ayrışma ve hacim göstergeleri ayırıyor.
- Listenin en üstünde RSI modele yakın: ilk 10 isabeti 0,093 / 0,100 (betimleme; anlamlılık testi
  tasarımda yoktu).

**Yorum.** Dürüst ifade: sinyalin büyük kısmı basit momentumda; bir trader RSI ile sıralasa vakaların
%58'ini yakalardı (rastgele %23). Modelin katkısı orta düzeyde ama tutarlı: AUC'de her taramadan anlamlı
iyi, yakalamada 6–26 puan önde ve 2022 sonrası rejimde çok daha dayanıklı. Bu karşılaştırma tezde
rastgele tabanın yanına ikinci taban olarak konulacak. MEL-20 B (indikatör ailelerinden 8 yeni gösterge
modele eklenmesi) ayrıca kullanıcı onayına bağlı.

## Analiz (27.11.2026): KAP haberlerinin alarmlara göre zamanlaması — isabeti boş alarmdan ayırmıyor (Linear MEL-94)

**Soru.** Haber sisteminin ilk adımı. Bir alarmda şirkete ait KAP haberi yükselişten önce mi, yükseliş
sırasında mı geliyor, hiç yok mu? Bu, SPK vakası olan alarmlarda (isabet) boş alarmlardan farklı mı?
Model değişmedi; KAP gösterge olarak değil, bağlam olarak incelendi (KAP sayıları 19.10.2026'da gösterge
olarak denenmiş, katkı vermemişti).

**Tasarım (sonuçtan önce MEL-94'te).** Kural + PU dürüst skorları, 2017–2026 haftalık ilk 20 (9.713 alarm:
806 isabet, 8.907 boş; belirsizler dışarıda). Rastgele taban: ilk 20 dışından 51.100 hisse-hafta.
Yükselişin başladığı gün t0 = hafta sonundan geriye 20 işlem günündeki en düşük kapanış. Haber günü
= etkili gün (18:00 sonrası yayın ertesi işlem günü). Güçlü haber = iş, kurumsal işlem, sermaye, kazanç
bilgisi; fiyatın sonucu olan bildirimler (olağan dışı hareket, net aktif değer, devre kesici) haber
sayılmadı. Sınıflar: **A** [t0−10, t0] içinde güçlü haber; **B** A değil, yükseliş sırasında haber;
**C** hiç güçlü haber yok. Fark testi: hisse düzeyinde küme bootstrap (2.000).

**Sonuç (ana, önce 10 işlem günü).**

| Sınıf | İsabet | Boş alarm | Rastgele | Fark (isabet − boş) [%95 GA] | Sınıf içi isabet |
|---|---|---|---|---|---|
| A haberle başlayan | 0,298 | 0,337 | 0,328 | −0,040 [−0,096, +0,017] anlamsız | 0,074 |
| B yükseliş sırasında haber | 0,236 | 0,244 | 0,157 | −0,008 [−0,053, +0,037] anlamsız | 0,080 |
| C habersiz | 0,467 | 0,419 | 0,515 | +0,048 [−0,019, +0,120] anlamsız | 0,092 |

- Yön beklenen gibi (isabetler biraz daha "habersiz", biraz daha az "haberle başlayan") ama hiçbir fark
  anlamlı değil. Hipotezlerin üçü de (H1–H3) desteklenmedi.
- Hem isabet hem boş alarmda yükseliş medyanı ~%41 ve t0 hafta sonundan ~18 gün önce: alarmlar zaten
  büyük yükselişler; haber sırası ikisinde de benzer.
- Sonraki 10 gün güçlü haber: isabet 0,295, boş 0,339, rastgele 0,309 (fark −0,044 [−0,098, +0,013]).
- Alarmlar rastgeleye göre daha az habersiz (0,42–0,47 / 0,52) ve daha sık "yükseliş sırasında haberli"
  (0,24 / 0,16).
- Ek (tasarımda test edilmedi, yalnız betimleme): zayıf haber (yönetim değişikliği, finansman, dava…)
  isabetlerde daha seyrek (0,134 / 0,221); olağan dışı hareket bildirimi isabetlerde biraz daha sık
  (0,421 / 0,365; rastgele 0,050); söylenti açıklaması çok seyrek (%1–2).

**Dönem ve duyarlılık.** 2017–2021 ve 2022–2026 ayrı; önce penceresi 5 ve 20 gün; güçlü + zayıf haber;
sonra penceresi 5 ve 20 gün: hepsinde aynı yön, hiçbiri anlamlı değil (en yakın: güçlü + zayıf haber ile
C farkı +0,064 [−0,004, +0,133]).

**İkincil (sıralama).** İlk 20 içinde A sınıfını sona itmek ilk 10 isabetini 0,0949 → 0,0877 düşürdü
(fark −0,0072 [−0,0127, −0,0016], anlamlı, zararlı). Eklenmedi.

**Karar.** KAP haberinin zamanlaması isabeti boş alarmdan ayırmıyor; modele ya da sıralamaya eklenmedi.
Tez açısından bulgu: SPK'nın cezalandırdığı yükselişler KAP haber akışı bakımından diğer büyük
yükselişlerden farklı görünmüyor; yani "haberli yükseliş = masum" denemez. Kullanıcı kararıyla haber bağlamı sitede
bilgi amaçlı gösteriliyor: Zaman Makinesi önizlemesinde son 30 günün KAP bildirimleri (yalnız o haftaya
kadar yayımlananlar) ve yerel canlı listelerin altında aynı not (`scripts/live_kap.py`). Kod: `scripts/news_timing.py` (analiz, depoda).
Sınırlılık: yalnız KAP; KAP dışı haber ve sosyal medya yok, sektör verisi yok.

## Analiz (27.11.2026): yeni halka arzların ilk 60 günü — PU modeli onları fazla öne çıkarıyor, birleşimde etki küçük (Linear MEL-92)

**Soru.** Yeni halka arz olmuş bir hisse için model ne diyor? İlk günlerde fiyat ve hacim doğal olarak
oynak; geçmiş pencereler (60 gün) de henüz dolmamış.

**Tanım.** Halka arz = ilk işlem günü veri başlangıcından (01.04.2010) 30 günden sonra olan hisse
(389 hisse; 2021'de 53, 2023'te 56). "İlk 60 gün" = ilk 60 işlem günü. Model değişmedi; yalnız mevcut
dürüst skorlar incelendi.

**SPK vakaları.** Dönemi bilinen ana set vakalarından yalnız 15'i (2017 sonrası başlayan 132 vakadan 2'si)
halka arzın ilk 60 gününde başlıyor. Manipülasyon vakaları genelde hisse bir süre işlem gördükten sonra.

**İlk 60 gün hisse-haftalarının listelerdeki payı** (2017–2026; tüm hisse-haftalarda %1,4):

| | İlk 20 listesindeki payı | Tüm haftalara göre | İlk 10 isabeti (yeni / diğer) |
|---|---|---|---|
| Kural | %1,2 | 0,8 kat | 0,027 / 0,072 |
| PU | %7,0 (2021'de %26) | 4,9 kat | 0,016 / 0,109 |
| Kural + PU (ana model) | %2,7 (2021'de %9) | 1,9 kat | 0,044 / 0,101 |

- PU modeli yeni halka arzları belirgin biçimde öne çıkarıyor; bunlar çoğunlukla boş alarm. Yeni
  hissede "olağan" seviye henüz oluşmadığı için göstergeler aşırı görünüyor.
- Kurallar bu hisseleri öne çıkarmıyor; birleşim etkiyi yarıya indiriyor.

**İlk 60 gün dışarıda bırakılınca** (yalnız değerlendirme, haftalık sıra yeniden hesaplandı):
aynı 123 vakada AUC 0,849 → 0,850 (+0,001, anlamlı ama önemsiz), yakalama@20 0,672 → 0,672,
ilk 10 isabeti 0,100 → 0,100. (Vaka sayısı değişince ham yakalama 0,683 görünüyor; bu 2 vakanın
düşmesinden, eşli karşılaştırmada fark yok.)

**Sonuç.**
- Ana modelin metrikleri halka arzlardan etkilenmiyor; dışlama kuralı gerekmiyor.
- Ama canlı listede yeni halka arz görülürse, bu durum boş alarm olasılığını artırıyor. Listede
  "yeni halka arz (ilk 60 gün)" bilgisinin gösterilmesi yararlı olur; kararı kullanıcıya bırakıldı.
- Tez için: "PU modeli kısa geçmişli hisselerde aşırı tepki veriyor; kurallarla birleşim bunu yumuşatıyor."

## Deneme (27.11.2026): olasılık kalibrasyonu ve konformal eşik — kalibrasyon kısmen kullanılabilir, "garanti" tutmuyor (Linear MEL-90)

**Fikir.** Sıra yerine "bu hisse-haftanın SPK vaka penceresinde olma olasılığı ~%X" demek ve
"yeni vakaların en az %80'i bu eşiği geçer" türünden bir güvence vermek. Model değişmedi; yalnız
Kural + PU haftalık yüzdeliğinin anlamı ölçüldü (`scripts/calibration.py`).

**Tasarım** (sonuçtan önce Linear'a yazıldı):
- Etiket: hisse-hafta ana set vaka penceresindeyse 1, hiçbir pencereye değmiyorsa 0.
- Dürüst: Y yılının kalibratörü ve eşiği yalnız Y−1 sonuna kadarki haftalar ve o tarihe kadar SPK'nın
  açıkladığı vakalarla kuruldu.
- Kalibrasyon: izotonik regresyon (birincil), Platt (ikincil), sabit geçmiş taban oranı (karşılaştırma).
- Konformal eşik: geçmişte açıklanmış vakaların pencere içindeki en yüksek haftalık yüzdeliklerinin
  %20'lik dilimi; hedef, yeni vakaların ≥ %80'inin eşiği geçmesi.

**Kalibrasyon** (2017–2026, 227.395 hisse-hafta, gerçek oran %2,91):

| | Ort. tahmin | Brier | Log kaybı | ECE |
|---|---|---|---|---|
| Sabit taban oranı | %1,83 | 0,02839 | 0,1359 | 0,0125 |
| İzotonik | %1,83 | 0,02821 | 0,1344 | 0,0108 |
| Platt | %1,82 | 0,02828 | 0,1340 | 0,0109 |

- Önceden yazılan kuralı geçiyor: Brier ve log kaybı taban orandan iyi, ECE (0,011) taban oranın
  yarısından (0,015) küçük. 2017–2021 ve 2022–2026 ayrı ayrı da aynı.
- Ama iyileşme küçük ve olasılıklar **sistematik olarak düşük**: tahmin ortalaması %1,8, gerçek %2,9.
  Nedeni etiket gecikmesi: SPK kararları yıllar sonra geldiği için kalibratör geçmişte henüz
  açıklanmamış vakaları 0 sayıyor. Bu yüzden olasılıklar **alt sınır** olarak okunmalı.
- Ayrıştırma gücü sınırlı: en üst %1'lik yüzdelikte tahmin %9,3, gerçek %11,3; en üst %5'te %6,2 / %7,7;
  alt dilimlerin gerçek oranı (%2–3) birbirine yakın. Model tek tek hisse-haftalar için yüksek
  olasılık üretmiyor; değeri listenin en üstünde.

**Konformal eşik** (hedef kapsama %80):

| | Gerçekleşen vaka kapsaması | Eşiği geçen hisse-hafta oranı |
|---|---|---|
| 2017–2021 (88 vaka) | %76,1 | %6,9 |
| 2022–2026 (35 vaka) | %62,9 | %10,3 |
| 2017–2026 (123 vaka) | %72,4 | %8,6 |

- Yıl bazında kapsama %46 ile %100 arasında oynuyor (2020: %48, 2022: %46). Konformal güvence,
  geçmiş ve gelecek vakaların "değiştirilebilir" olmasını varsayıyor; piyasa rejimi değişince
  (2020 pandemi yükselişi, 2022 enflasyon yükselişi) bu varsayım bozuluyor.
- 2022–2026'da hedefin 10 puandan fazla altında kaldı; kural gereği tezde "garanti" diye sunulmayacak.
- Hafta düzeyindeki eşik (vaka haftalarının %80'i) kapsamayı tutturuyor (%75), ama hisse-haftaların
  %65'i eşiği geçiyor; pratikte anlamsız.

**Karar.**
- Kalibre edilmiş olasılık tezde yöntem olarak anlatılabilir: "Üst %1'lik dilimdeki bir hisse-haftanın
  vaka penceresinde olma olasılığı en az ~%9–11, taban oranın ~4 katı."
- Konformal eşik yalnız belgelendi; güvence olarak sunulmayacak.
- Canlı ekranda olasılık gösterimi kullanıcı onayına bağlı; şimdilik yapılmadı.
- `scripts/calibration.py` analiz aracı olarak depoda kaldı.

## Deneme (25.11.2026): büyüklük akranlarına göre göstergeler — kazanç yok (Linear MEL-89)

**Fikir.** Göstergeleri tüm piyasa yerine benzer büyüklükteki hisselere göre ölçmek. Küçük bir
hissenin %30 yükselmesi küçükler arasında sıradan, büyükler arasında olağanüstü olabilir. Ayrıca
2022 gibi her şeyin yükseldiği yıllarda göreli ölçünün yardımcı olması bekleniyordu.

**Tasarım** (sonuçtan önce Linear'a yazıldı):
- Grup: her işlem günü, o günün USD piyasa değerine göre 5 büyüklük dilimi. Büyüklük yalnız grup
  tanımında; yeni seviye özelliği eklenmedi (ezber riski).
- Sektör: yerel veritabanında sektör bilgisi yok; bu denemenin dışında kaldı.
- 12 göstergenin (getiri 5/20 gün, z-getiri, endeks üstü getiri, hacim oranları, devir hızı, dipten
  uzaklık, oynaklık oranı, tavan sayısı, kapanış/VWAP) aynı gün, aynı dilim içindeki yüzdelik sırası
  `peer_` önekiyle mevcut göstergelere eklendi. Dürüst yıllık protokol, PU yeniden eğitildi.

| 2017–2026, 123 vaka | Ana | Akran göstergeli | Fark (eşli bootstrap) |
|---|---|---|---|
| PU AUC | 0,833 | 0,830 | −0,003 [−0,019, +0,011] anlamsız |
| PU yakalama@20 | 0,624 | 0,600 | −0,024 [−0,081, +0,033] anlamsız |
| Kural + PU AUC | 0,849 | 0,849 | −0,000 [−0,008, +0,008] anlamsız |
| Kural + PU yakalama@20 | 0,672 | 0,664 | −0,008 [−0,049, +0,033] anlamsız |
| Kural + PU ilk 10 isabeti | 0,100 | 0,094 | |

**2022 ek raporu** (karar için değil, 24 vaka): Kural + PU AUC 0,793 → 0,790, yakalama 0,375 → 0,333
(rastgele 0,234). Genel yükseliş yılındaki zayıflık akran ölçüsüyle düzelmedi.

**Yorum.** Mevcut göstergelerin çoğu zaten hissenin kendi geçmişine göre ölçülüyor (z-getiri, hacim /
60 günlük medyan, devir oranı) ve modelde büyüklük de var; ağaç modeli "küçük hisse + yüksek getiri"
etkileşimini kendisi kurabiliyor. Akran sırası yeni bilgi getirmedi. 2022'deki zayıflık büyüklük
grubuyla değil, o yıl pek çok hissenin vakalara benzer davranmasıyla ilgili görünüyor.

**Karar: eklenmedi.** Kod depoya alınmadı.

## Deneme (25.11.2026): birlikte sıçrayan hisseler ağı — kazanç yok (Linear MEL-88)

**Fikir.** ~100 çok hisseli SPK kararı var; aynı grup birkaç hisseyi birlikte pompalıyorsa bu hisseler
aynı günlerde birlikte sıçramalı.

**Tasarım** (sonuçlara bakılmadan sabitlendi, Linear'a yazıldı):
- Sıçrama günü: günlük getiri ≥ %5 ve hacim 20 gün medyanının ≥ 2 katı.
- Her gün için son 60 işlem gününde hisse çiftlerinin birlikte sıçrama sayısı. Piyasa geneli
  günlerin etkisini azaltmak için günler, o gün sıçrayan hisse sayısıyla ters ağırlıklandırıldı.
- Göstergeler: en güçlü ortakla ağırlıklı birlikte sıçrama (`co_max_60`), ≥ 3 kez birlikte
  sıçradığı hisse sayısı (`co_n_60`), en güçlü ortağın bugün de sıçraması (`co_partner_now`).
- PU bu 3 ek göstergeyle yeniden eğitildi.

**Betimsel kontrol** (2012+). Getirisi en yüksek %5'lik günler kendi içinde:

| | ≥ 3 kez birlikte sıçradığı ortak var | Ortalama ortak sayısı |
|---|---|---|
| SPK vaka günleri | %61 | 6,2 |
| Vaka olmayan günler | %78 | 10,8 |

Beklentinin tersi: SPK vakaları, benzer yükselişteki diğer hisselere göre daha *yalnız* hareket ediyor.
Birlikte sıçrama daha çok piyasa / sektör coşkusunu yansıtıyor.

**Sonuç** (2017–2026, 123 vaka, deney − ana):

| | AUC | yakalama@20 | İlk 10 isabeti |
|---|---|---|---|
| PU + ağ / PU | 0,815 / 0,833 (**−0,019** [−0,033, −0,006]) | 0,624 / 0,624 (+0,000) | 0,098 / 0,102 |
| Kural + PU + ağ / ana model | 0,844 / 0,849 (−0,006, anlamsız) | 0,672 / 0,672 (+0,000) | 0,096 / 0,100 |

**Karar: eklenmedi.** Kod depoya alınmadı.

**Not:** çok hisseli SPK kararları çoğunlukla aynı kişilerin farklı zamanlarda farklı hisselerde
işlem yapmasını anlatıyor olabilir. Eş zamanlı sıçrama bunu yakalamıyor; bunun için aracı kurum
düzeyinde veri (AKD, MEL-19) gerekir.

## Deneme (25.11.2026): kendi pompala-boşalt örüntü etiketlerimiz (zayıf pozitif) — kazanç yok (Linear MEL-32)

**Fikir.** SPK'nın ~125 vakası azdı. MEL-87'de fiyattan tanımlanan çöküş riskinin SPK vakalarıyla örtüştüğü
görülünce, fiyat verisinden kendi "pompala-boşalt örüntüsü" etiketlerimizi üretip eğitime eklemeyi denedik.
Bu etiketler "manipülasyon" iddiası değildir; yalnız modelin iç eğitiminde kullanıldı.

**Tanım** (kullanıcıyla birlikte belirlendi):
- **Pompa:** 60 işlem gününde dipten yükseliş; zirve ±20 günün en yükseği.
- **Boşaltma:** zirveden sonraki 60 işlem gününde düşüş.
- **Hacim:** yükseliş dönemi hacmi, önceki 60 gün medyanının ≥ 3 katı.
- **Piyasadan bağımsızlık:** yükseliş − XU100 yükselişi ≥ 50 puan.
- **Dışarıda kalanlar:** pompada tek günde > %25 sıçrama; önceki 60 günde sermaye artırımı / azaltımı bildirimi; halka arzın ilk 60 günü.
- **Haberli dönemler** ayrı işaretlendi.
- **Bilinme tarihi:** zirve + 60 işlem günü.

**Sayım** (rastgele = aynı hissede rastgele zaman kaydırma):

| Tanım | Dönem | Hisse | SPK penceresiyle örtüşen | Rastgele |
|---|---|---|---|---|
| A: ≥%100 / ≥%50, geniş sermaye filtresi | 115 | 97 | %16,5 | %5,0 |
| B: ≥%100 / ≥%50, yalnız sermaye artırımı filtresi | 214 | 163 | %16,4 | %5,4 |
| C: ≥%50 / ≥%40, yalnız sermaye artırımı filtresi | 612 | 324 | %12,1 | %4,9 |

- Etiketler SPK vakalarıyla rastgelenin 2,5–3 katı örtüşüyor.
- Ama %84–88'i SPK'nın hiç işlem yapmadığı dönemler; 2020'de yığılma var (pandemi sonrası balon).
- İlk denemedeki geniş sermaye filtresi, kâr payı gibi rutin bildirimleri de saydığı için adayların üçte ikisini atıyordu; daraltıldı.

**Deney** (tasarım sonuçtan önce Linear'a yazıldı; kullanıcı kararı: C birincil, B ikincil):
- Y yılı modeli için Y−1 sonuna kadar bilinen örüntülerin pompa günleri zayıf pozitif (örnek ağırlığı 0,5).
- PU bagging aynı; değerlendirme yalnız SPK vakalarıyla.

| 2017–2026, 123 vaka | AUC | yakalama@20 | İlk 10 isabeti |
|---|---|---|---|
| PU + C / PU | 0,842 / 0,833 (+0,009 [−0,001, +0,020]) | 0,600 / 0,624 (−0,024) | 0,095 / 0,102 |
| **Kural + PU(C) / ana model (birincil)** | 0,847 / 0,849 (−0,003, anlamsız) | 0,648 / 0,672 (−0,024, anlamsız) | 0,090 / 0,100 |
| PU + B / PU | 0,840 / 0,833 (+0,007) | 0,616 / 0,624 | 0,102 / 0,102 |
| Kural + PU(B) / ana model | 0,849 / 0,849 (+0,000) | 0,656 / 0,672 (−0,016) | 0,092 / 0,100 |

**Yorum.**
- Fiyat temelli etiketler PU'nun genel sıralamasını hafifçe iyileştiriyor (anlamsız). Kurallarla
  birleşince hiçbir şey değişmiyor, listenin üstü hafif kötüleşiyor.
- Olası neden: kendi etiketlerimiz, modelin zaten iyi bildiği "sert yükseliş + yüksek hacim"
  örüntüsünü tekrar ediyor; yeni bir bilgi eklemiyor. SPK vakalarını sıradan balonlardan ayıran
  ince farklar bu etiketlerde yok.
- MEL-10 (ana set dışı vakalar) ile aynı tablo: daha çok etiket genel sıralamaya küçük katkı veriyor,
  inceleme listesinin üstünü değiştirmiyor.
- **Karar: ana model değişmedi.** Etiket ve eğitim kodu depoya alınmadı.

## Deneme (25.11.2026): "ne zaman çöker?" — SPK etiketi görmeden vakaları buluyor, ama birleşime katkı anlamsız (Linear MEL-87)

**Fikir.** Sistemin zayıf yanı düşüş ("boşalt") aşamasını görmemesi. Bu kez model SPK kararlarını
değil, yalnız fiyattan tanımlanan bir olayı öğrendi: `crash_60` = sonraki 60 işlem gününde en
düşük kapanışın bugünkünün %60'ı ya da altına inmesi (≥ %40 düşüş). Tüm satırların %3,3'ü.

**Tasarım** (sonuçlara bakılmadan sabitlendi, Linear'a yazıldı):
- Model: LightGBM, aynı 32 gösterge, ayar yok.
- Dürüstlük: Y yılı modeli yalnız etiketi Y−1 sonunda belli olan satırlarla eğitildi (tarih + 60
  işlem günü ≤ Y−1 sonu).
- Birincil karşılaştırma: Kural + PU + Çöküş ↔ ana model.

**Sonuç.**
- Çöküş tahmini olarak: 2017–2026 yıllık AUC ortalaması 0,768 (0,57 ile 0,84 arası; en zayıf yıl
  2020, pandemi çöküşü).
- SPK tespiti (2017–2026, 123 vaka):

| | AUC | yakalama@20 | İlk 10 isabeti |
|---|---|---|---|
| Çöküş skoru tek başına / PU | 0,808 / 0,833 (−0,024, anlamsız) | 0,520 / 0,624 (**−0,106**) | 0,092 / 0,102 |
| **Kural + PU + Çöküş / ana model (birincil)** | 0,859 / 0,849 (+0,009 [−0,001, +0,020], anlamsız) | 0,664 / 0,672 (−0,008) | 0,104 / 0,100 |

(2012–2026'da üçlü birleşim AUC 0,834 / 0,806.)

**Yorum.**
- **Dikkat çekici bulgu:** SPK etiketini hiç görmeyen, yalnız "büyük düşüş gelecek mi?" sorusunu
  öğrenen model, SPK vakalarını sıralamada PU'ya çok yakın buluyor (AUC 0,808 / 0,833). Fiyattan
  tanımlanan çöküş riski ile SPK vakaları büyük ölçüde örtüşüyor.
- Bu, kendi kriterlerimizle pompala-boşalt etiketi üretme fikrini (MEL-32) destekliyor: fiyat
  temelli etiket, SPK etiketiyle aynı yöne bakıyor.
- Ama listenin üstünde PU daha iyi, birleşime katkı da anlamlı değil.
- **Karar: eklenmedi.** Kod depoya alınmadı.

## Deneme (25.11.2026): otomatik kodlayıcı ile anomali — Isolation Forest'tan zayıf, birleşime katkı yok (Linear MEL-86)

**Tasarım** (sonuçlara bakılmadan sabitlendi, Linear'a yazıldı):
- Girdi: aynı 32 gösterge; ön işleme lojistik tabanla aynı.
- Model: otomatik kodlayıcı, 32 → 16 → 4 → 16 → 32, ReLU, torch.
- Eğitim: her yıl ≤ Y−1 verisinden en fazla 500 bin satır; bilinen vaka günleri çıkarıldı, yani
  "normal" davranış öğrenildi. MSE, 3 tur, 3 tohum.
- Skor: yeniden kurma hatası. Ayar araması yok.

**Sonuç** (2017–2026, 123 vaka, eşli bootstrap):

| | AUC | yakalama@20 | İlk 10 isabeti |
|---|---|---|---|
| Otomatik kodlayıcı / Isolation Forest | 0,778 / 0,820 (**−0,042** [−0,062, −0,022]) | 0,504 / 0,553 (−0,049, anlamsız) | — |
| Otomatik kodlayıcı / PU | 0,778 / 0,833 (**−0,053**) | 0,512 / 0,624 (**−0,114**) | 0,050 / 0,102 |
| **Kural + PU + AE / ana model (birincil)** | 0,850 / 0,849 (+0,001, anlamsız) | 0,672 / 0,672 (+0,000) | 0,088 / 0,100 |

Kalın: anlamlı.

**Yorum.**
- Etiketsiz anomali yöntemleri arasında basit Isolation Forest, sinir ağı tabanlı otomatik
  kodlayıcıdan anlamlı daha iyi.
- İkisi de etiket kullanan PU'nun gerisinde: "olağan dışı" ile "manipülasyon" aynı şey değil.
  Normalden sapan hisse-günlerin çoğu haber, bilanço ya da genel piyasa hareketi.
- Birleşime katkı yok.
- **Karar: eklenmedi.** Kod depoya alınmadı.

## Deneme (25.11.2026): derin öğrenme (1B CNN, ham 60 günlük seri) — tek başına zayıf, birleşime katkı yok (Linear MEL-85)

**Fikir.** Göstergeleri elle tasarlamak yerine, modelin ham seriden kendisinin öğrenmesi.

**Tasarım** (sonuçlara bakılmadan sabitlendi, Linear'a yazıldı):
- Girdi: her haftanın son işlem gününde son 60 işlem günü, 4 kanal: günlük getiri, hacim / pencere
  medyanı, kapanışın gün aralığındaki yeri, XU100'e göre fazla getiri.
- Model: küçük 1B evrişimli ağ (~6 bin parametre).
- Eğitim: her yıl Y için yalnız ≤ Y−1 haftaları; pozitif = Y−1 sonuna kadar açıklanmış vaka
  haftaları. Ağırlıklı BCE, 5 tur, 3 tohumun ortalaması. Ayar araması yok.
- Ortama torch 2.15 (CPU) kuruldu.

**Sonuç** (2017–2026, deney − ana, eşli bootstrap):

| | AUC | yakalama@20 | İlk 10 isabeti |
|---|---|---|---|
| CNN tek başına / PU | 0,771 / 0,833 (**−0,062**) | 0,488 / 0,624 (**−0,116**) | 0,087 / 0,102 |
| Kural + CNN / ana model | 0,835 / 0,849 (−0,015) | 0,610 / 0,672 (**−0,074**) | 0,093 / 0,100 |
| **Kural + PU + CNN / ana model (birincil)** | 0,858 / 0,849 (+0,008 [−0,005, +0,021]) | 0,650 / 0,672 (−0,033) | 0,104 / 0,100 |

Kalın: anlamlı.

**Yorum.**
- Ham seriden öğrenen ağ rastgelenin belirgin üstünde (yakalama 0,488; rastgele 0,236) ama elle
  tasarlanmış göstergelerle çalışan PU modelinin anlamlı gerisinde.
- Üçlü birleşimde AUC hafif artıyor ama anlamlı değil, listenin üstü iyileşmiyor.
- ~125 vakayla derin bir modelin göstergeleri kendisi keşfetmesi zor; alan bilgisiyle yazılmış
  göstergeler daha verimli.
- **Karar: eklenmedi.** Kod depoya alınmadı.

## Deneme (25.11.2026): SPK vakalarına şekil benzerliği (DTW, en yakın komşu) — tek başına sinyal var, birleşime katkı yok (Linear MEL-84)

**Fikir.** Her hissenin son 60 günlük fiyat ve hacim grafiğini, o tarihte bilinen SPK vakalarının
grafikleriyle karşılaştırmak. Model şirketi değil şekli öğrendiği için ezbere daha az açık olabilirdi;
çıktısı da anlaşılır olurdu ("X vakasına benziyor").

**Şekil.** Her haftanın son işlem gününde son 60 işlem günü, 3'er günlük ortalamalarla 20 noktaya
indirildi. İki kanal: log(kapanış / pencerenin ilk kapanışı) ve log(hacim / pencere medyanı).

**Şablonlar.** Y yılı için yalnız Y−1 sonuna kadar açıklanmış ana set vakalarının pencere haftaları
(2017'de 1.130, 2026'da 6.947 şablon).

**Benzerlik.** Öklid ile aday seçimi, ardından DTW (dinamik zaman bükme, Sakoe–Chiba bandı 2).
Ortamda DTW kütüphanesi olmadığı için numpy ile yazıldı ve yapay seriyle doğrulandı.

**Tasarım 1** (önceden kayıtlı): skor = −(en yakın 5 vaka şablonuna DTW mesafesi). **Başarısız, ters çalıştı.**
- Tek başına AUC 0,276; yakalama@20 0,033 (rastgele 0,236).
- Kural + PU + DTW: AUC 0,762, yakalama 0,293 (anlamlı kötü).
- Teşhis: skor ile şeklin büyüklüğü arasında Spearman −0,83. En yakın komşu mesafesi yoğunluk
  etkisine yakalanıyor: sakin hisseler her şeye yakın, oynak hisseler her şeye uzak. Skor pratikte
  "sakinliği" ölçtü.
- Bu bilinen bir tuzak; tasarımda öngörülmeliydi.

**Tasarım 2** (tasarım 1'in sonucundan sonra, ama çalıştırmadan önce Linear'a yazıldı). k-NN sınıf
oranı, yoğunluk etkisini iptal eder:
- Başvuru kümesi: vaka şablonları + Y−1 sonuna kadarki etiketsiz haftalardan 20 kat örneklem.
- Skor: DTW ile en yakın 20 komşudaki vaka oranı.

| 2017–2026 | AUC | yakalama@20 | İlk 10 isabeti |
|---|---|---|---|
| DTW-kNN tek başına | 0,683 | 0,463 (rastgele 0,236) | 0,059 |
| PU (karşılaştırma) | 0,833 | 0,624 | 0,102 |
| Kural + PU + DTW-kNN / ana model | 0,839 / 0,849 (−0,011, anlamsız) | 0,634 / 0,672 (−0,050, anlamsız) | 0,091 / 0,100 |

**Yorum.**
- Grafik şekli tek başına gerçek bir sinyal taşıyor: rastgele listenin iki katı vaka yakalıyor.
- Ama PU modelinin gerisinde ve birleşime katkı yapmıyor, hatta hafif bozuyor. PU modelinin
  göstergeleri (getiri, devir, dipten yükseliş) şeklin bilgisini zaten içeriyor.
- **Karar: eklenmedi.** Kod depoya alınmadı. Sitede "benzer vaka" gösterimi de bu zayıf sinyal
  nedeniyle şimdilik yapılmadı.

## Deneme (25.11.2026): PU içinde Random Forest / Extra Trees — PU'nun AUC'si arttı, ana model değişmedi (Linear MEL-83)

**Tasarım** (sonuçlara bakılmadan sabitlendi, Linear'a yazıldı): PU bagging kurgusu aynı (15 torba,
20 kat etiketsiz); taban öğrenici LightGBM yerine
- `3f_pu_rf`: Random Forest, torba başına 10 ağaç, min_samples_leaf 50, max_features sqrt, her ağaç torbanın %30'u;
- `3g_pu_et`: Extra Trees, torba başına 10 ağaç, min_samples_leaf 50, max_features sqrt.

Eksikler eğitim medyanıyla doldurulur. Ayarlar süre nedeniyle küçük tutuldu, ayar araması yapılmadı.

**Sonuç** (2017–2026, 123 vaka, deney − ana, eşli bootstrap):

| Model | AUC | yakalama@20 | İlk 10 isabeti |
|---|---|---|---|
| PU-RF / PU-LightGBM | 0,850 / 0,833 (**+0,017** [+0,005, +0,030]) | 0,624 / 0,624 (+0,000) | 0,109 / 0,102 |
| PU-ET / PU-LightGBM | 0,855 / 0,833 (**+0,022** [+0,008, +0,038]) | 0,632 / 0,624 (+0,008) | 0,106 / 0,102 |
| Kural + PU-RF / ana model | 0,852 / 0,849 (+0,003 [−0,003, +0,010]) | 0,664 / 0,672 (−0,008) | 0,097 / 0,100 |
| Kural + PU-ET / ana model | 0,848 / 0,849 (−0,001) | 0,648 / 0,672 (−0,024) | 0,091 / 0,100 |

(2012–2026'da Kural + PU-RF AUC 0,820 / 0,806, yakalama 0,728 / 0,712; birincil dönem 2017–2026.)

**Yorum.**
- Ormanlar PU modelinin tek başına sıralamasını anlamlı iyileştirdi (AUC +0,02). Rastgele ağaçlar
  skorları daha yumuşak dağıtıyor; vakaların genel sırası iyileşiyor.
- Listenin üstü (ilk 20, ilk 10) değişmedi. Kurallarla birleşince fark kayboluyor: kurallar zaten
  listenin üstünü güçlü biçimde belirliyor ve PU'nun genel sıralamadaki kazancı birleşime yansımıyor.
- Karar (önceden yazılan kurala göre): ana model değişmedi. RF ve ET PU modelleri karşılaştırma için
  depoda kaldı (`3f_pu_rf`, `3g_pu_et`).

**Takip: üçlü birleşim** (kullanıcı onayıyla, tasarım sonuçtan önce Linear'a yazıldı): Kural + PU-LightGBM
+ PU-RF, ana modeldeki gibi eşit ağırlıklı haftalık yüzdelik ortalaması; yeni eğitim yok. RF, ET yerine
yukarıdaki sonuçlara bakılarak seçildi (birleşimde daha iyi göründüğü için); bu seçim bir serbestlik
derecesi olarak not edilmeli.

| 2017–2026, 123 vaka | Ana model | Üçlü birleşim |
|---|---|---|
| AUC | 0,849 | **0,856** (+0,006 [+0,002, +0,011]) |
| yakalama@20 | 0,672 | 0,656 (−0,016 [−0,041, +0,000]) |
| İlk 10 isabeti | 0,100 | 0,104 |
| 2012–2026 AUC | 0,806 | 0,827 |

**Karar: ana model değişmedi** (kullanıcıyla birlikte, 25.11.2026). MEL-10'daki kararla aynı gerekçe:
- AUC artışı anlamlı ama küçük.
- Listenin üstü iyileşmedi: yakalama hafif düştü, ilk 10 isabeti hafif arttı, ikisi de anlamsız.
- RF seçimi sonuçlara bakılarak yapıldı.
- Canlı test Kural + PU ile donduruldu.

Tez için: "Birden çok PU modelini birleştirmek genel sıralamayı iyileştiriyor, ama inceleme listesinin
üstünü değiştirmiyor."

## Deneme (25.11.2026): farklı PU yöntemleri — Elkan–Noto eşdeğer, nnPU daha kötü (Linear MEL-82)

**Soru.** Ana modeldeki PU bagging (Mordelet & Vert 2014) yerine başka bir PU yöntemi daha iyi olur mu?

**1) Elkan–Noto ağırlıklı yeniden eğitim** (`3a_pu_agirlikli`, projede baştan beri vardı; skorlar eşli
olarak yeniden karşılaştırıldı). 2017–2026, 123 vaka:

| | AUC | yakalama@20 | İlk 10 isabeti |
|---|---|---|---|
| PU: Elkan–Noto / bagging | 0,833 / 0,833 (+0,000 [−0,004, +0,005]) | 0,592 / 0,624 (−0,016, anlamsız) | 0,097 / 0,102 |
| Kural + PU: Elkan–Noto / bagging | 0,848 / 0,849 (−0,001) | 0,672 / 0,672 | 0,096 / 0,100 |

İki yöntem eşdeğer: PU'nun hangi türü seçildiği sonucu değiştirmiyor.

**2) nnPU** (Kiryo ve ark. 2017; negatif olmayan PU riski). Tasarım sonuçlara bakılmadan Linear'a yazıldı.
Ortamda derin öğrenme kütüphanesi olmadığı için doğrusal sürüm numpy ile yazıldı (sigmoid kayıp, Adam,
20 tur); ön işleme lojistik tabanla aynı. Sınıf oranı π her yıl Elkan–Noto ile tahmin edildi. Adil
karşılaştırma aynı doğrusal öğreniciyle (PU-lojistik, MEL-81).

| | AUC | yakalama@20 | İlk 10 isabeti |
|---|---|---|---|
| nnPU / PU-lojistik (doğrusal, eşit şartlar) | 0,807 / 0,816 (−0,009 [−0,030, +0,015]) | 0,585 / 0,553 (+0,032, anlamsız) | — |
| Kural + nnPU / ana model | 0,833 / 0,849 (**−0,015** [−0,028, −0,003]) | 0,632 / 0,672 (−0,041, anlamsız) | 0,078 / 0,100 |

**π tahmini başarısız oldu.** Tahmin her yıl üst sınıra (0,3) dayandı: c (pozitifin etiketlenme
olasılığı) 0,009–0,017 çıktı. Elkan–Noto'nun "pozitifler etiketsizlerden ayrışabilir ve model kalibre"
varsayımı bu veride tutmuyor. Sonuçları gördükten sonra yapılan duyarlılık analizi (karar için
kullanılmadı): π = 0,05 sabitlenince Kural + nnPU AUC 0,833 (−0,016, anlamlı), yakalama 0,592
(−0,081, anlamlı). Yani nnPU'nun zayıflığı yalnız π'den kaynaklanmıyor.

**Karar: ana model değişmedi.** nnPU kodu depoya alınmadı. Tez için çıkarım: PU yaklaşımı önemli
(gözetimli öğrenmeye göre anlamlı iyi), ama PU'nun türü ikincil; en basit ve π gerektirmeyen bagging
yeterli. nnPU gibi π'ye dayanan yöntemler, gerçek manipülasyon oranı bilinmediği için bu problemde
dezavantajlı.

## Deneme (24.11.2026): lojistik regresyon — basit model yolun çoğunu yürüyor, ağaçlar listenin üstünde önde (Linear MEL-81)

**Amaç.** Jüri için sade ve açıklanabilir bir taban: aynı 32 göstergeyle doğrusal model.

**Tasarım** (sonuçlara bakılmadan sabitlendi, Linear'a yazıldı): her yıl yalnız eğitim verisinden
öğrenilen ön işleme (eksikler medyanla, %1–%99 kırpma, standartlaştırma); L2 lojistik regresyon,
C = 1, ayar yok. İki model:
- `2b_lojistik`: etiketsiz günler negatif (LightGBM'in karşılığı).
- `3c_pu_lojistik`: PU bagging kurgusu (15 torba, 20 kat etiketsiz), taban öğrenici lojistik regresyon.

**Sonuç** (2017–2026, 123 vaka, deney − karşılığı, eşli bootstrap; rastgele yakalama 0,232):

| Model | Karşılığı | AUC | yakalama@20 | İlk 10 isabeti |
|---|---|---|---|---|
| Lojistik (etiketsiz = negatif) | LightGBM | 0,813 / 0,806 (+0,009, anlamsız) | 0,536 / 0,592 (−0,073, anlamsız) | 0,092 / 0,098 |
| PU-lojistik | PU-LightGBM | 0,817 / 0,833 (−0,016, anlamsız) | 0,560 / 0,624 (−0,065, anlamsız) | 0,099 / 0,102 |
| Kural + PU-lojistik | Ana model | 0,841 / 0,849 (−0,009, anlamsız) | 0,640 / 0,672 (−0,033, anlamsız) | 0,093 / 0,100 |

**Yorum.**
- Doğrusal model, ağaç modellerinin AUC'sine çok yakın; sinyalin büyük kısmı basit, doğrusal
  bir ilişkiyle yakalanabiliyor.
- Ağaç modelleri listenin üstünde (ilk 20) tutarlı biçimde 3–7 puan önde. Fark tek tek anlamlı
  değil, ama her üç karşılaştırmada aynı yönde. Göstergeler arasındaki etkileşimler (ör. "sert
  yükseliş VE yüksek devir") en şüpheli birkaç hisseyi ayırmada işe yarıyor.
- Karar: ana model değişmedi. Lojistik modeller karşılaştırma tabanı olarak depoda kaldı (`2b_lojistik`, `3c_pu_lojistik`).

**Katsayılar** (2026 modeli, ≤2025 verisi, standartlaştırılmış; 15 torbanın ortalaması). Şüpheyi en
çok artıranlar: son 10 günde yükselen gün sayısı (+0,22), kapanışın ağırlıklı ortalama fiyata göre
yüksekliği (+0,18), 3 aylık dipten yükseliş (+0,17), halka açık devir (+0,13), 20 günlük getiri
z-skoru (+0,13). Azaltanlar: 60 günlük zirveden uzaklık (−0,17; zirveye yakın hisse daha şüpheli),
kapanışın gün aralığındaki yeri (−0,16), tavan sayısı (−0,11).

Dikkat: katsayılar diğer göstergeler sabitken okunur. Tavan sayısının eksi çıkması "tavan iyi" demek
değil: tavan bilgisi zaten yükselen gün sayısı ve getiri göstergelerinde var; aynı yükseliş içinde
tavanla gelen hareket biraz daha az şüpheli sayılıyor; nedeni (ör. haberle gelen ani sıçramalar)
ayrıca incelenmedi.

## Deneme (19.11.2026): fiyat ile temel değerin kopması (PD/DD, kâr verimi) — zararlı (Linear MEL-18)

**Veri.** İş Yatırım mali tablo servisinden çeyreklik özkaynak ve dönem kârı, 2009 → 2026. Sanayi
şirketleri için XI_29 tablosu (ana ortaklığa ait özkaynak, dönem kârı), bankalar için UFRS tablosu.
Fiyat verisindeki 863 hissenin 631'inde tablo bulundu; kalanların çoğu fiyat geçmişi boş ya da
yatırım ortaklığı / aracı kurum gibi tablosu farklı şirketler. Vakaların %94'ünde (411 vakanın 385'i) tablo var.

**Tasarım** (sonuçlara bakılmadan sabitlendi, Linear'a yazıldı):
- Bilinme tarihi sabit ve ihtiyatlı (yasal sürelerin üzerinde): 1. ve 3. çeyrek dönem sonu +60 gün,
  6 ay +75, yıllık +100. KAP yayın tarihi eşleştirmesi bilerek kullanılmadı (yanlış eşleşme sızıntı yaratabilir).
- Birincil set A: `log_pb` (log piyasa değeri / özkaynak), `neg_equity`, `pb_dev_250` (log_pb'nin
  hissenin son 250 işlem günü medyanından sapması: asıl "temelden kopma" göstergesi), `ey_ttm`
  (son 12 ay net kâr / piyasa değeri).
- Sağlamlık seti B: A'dan `log_pb` çıkarılır (hisseye özgü kalıcı seviye, ezber riski).
- Karar kuralı aynı: Kural + PU'da AUC veya yakalama@20'de anlamlı artış.

**Betimsel kontrol** (2012+, 411 vaka). Getirisi en yüksek %5'lik günler kendi içinde:

| | PD/DD medyanı | `pb_dev_250` > 0,5 | Zararda (son 12 ay) |
|---|---|---|---|
| SPK vaka günleri | 6,5 | %65 | %29 |
| Vaka olmayan günler | 4,8 | %57 | %28 |

Vaka günleri, benzer yükselişteki diğer günlerden daha pahalı ve temelden daha kopuk görünüyordu;
bu umut verici bir işaretti.

**Sonuç** (2017–2026, deney − ana, eşli bootstrap):

| Set | Model | AUC | yakalama@20 |
|---|---|---|---|
| A | PU | **−0,030** [−0,055, −0,004] | **−0,106** [−0,187, −0,016] |
| A | Kural + PU | −0,013 [−0,027, +0,000] | **−0,057** [−0,114, −0,008] |
| B | PU | **−0,024** [−0,045, −0,002] | **−0,114** [−0,195, −0,041] |
| B | Kural + PU | −0,010 [−0,022, +0,000] | −0,024 [−0,081, +0,033] |

Kalın: anlamlı. İlk 10 isabeti A'da 0,100 → 0,097, B'de 0,100 → 0,096.

**Karar: eklenmedi.** Betimsel fark gerçek ama model bunu genelleyemiyor. Yorum: PD/DD ve kâr verimi
yavaş değişen, hisseye özgü özellikler. Model, geçmiş vakaların "ne tür şirket" olduğunu (küçük,
pahalı, zararlı) öğreniyor; yeni yıllarda bu şirketler değişince işe yaramıyor. Şirket profili ve SPK
geçmişi denemelerindeki ezber sorununun aynısı; seviye göstergesi (`log_pb`) çıkarılınca da sürüyor,
çünkü `ey_ttm` ve `neg_equity` de hisseye özgü. Kod depoya alınmadı.

## Deneme (19.11.2026): Borsa İstanbul VBTS tedbirleri gösterge olarak — kazanç yok (Linear MEL-11)

**Veri.** KAP'ta düzenleyici kurum (DDK) bildirimleri 2010-01 → 2026-11 indirildi (217.411 bildirim).
Volatilite Bazlı Tedbir Sistemi (VBTS) duyurularının 2.633'ünün metni tek tek indirildi; hisse kodu ve
tarihler yalnız metinde. 2.624'ü ayrıştırıldı: 563 hissede 4.347 tedbir aralığı (2017-10 → 2026-11).
Seviye: 1 açığa satış / kredili işlem yasağı (2.437), 2 brüt takas (1.067), 3 emir paketi veya tek
fiyat (843).

**Tasarım** (sonuçlara bakılmadan sabitlendi, Linear'a yazıldı):
- Yalnız gösterge olarak üç değişken: `vbts_level` (o gün yürürlükteki en ağır tedbir), `vbts_active`,
  `vbts_new_20` (son 20 işlem gününde başlayan tedbir sayısı).
- Tedbir, duyurunun bilinme gününden (18:00 sonrası yayın → ertesi işlem günü) önce kullanılmadı.
- Hissenin uzun dönem tedbir geçmişi bilerek kullanılmadı (SPK geçmişi denemesindeki ezber sorunu).
- SPK tedbir kararları kullanılmadı (vakaların kendisi, sızıntı); yakın izleme ve şirket uyarıları
  finansal durumla ilgili olduğu için dışarıda bırakıldı.
- Karar kuralı aynı: Kural + PU'da AUC veya yakalama@20'de anlamlı artış.

**Betimsel kontrol** (2018+, 320 vaka, 27.764 vaka günü):

| | Aktif tedbir | Seviye ≥ 2 | Seviye 3 |
|---|---|---|---|
| SPK vaka günleri | %9,6 | %5,1 | %3,3 |
| Diğer günler | %5,7 | %2,4 | %1,2 |

Vakaların %35'inin penceresinde en az bir gün tedbir var. Ancak 60 günlük getirisi en yüksek %5'lik
günler kendi içinde karşılaştırılınca fark kayboluyor: aktif tedbir vaka günlerinde %26,5, vaka
olmayanlarda %28,3. Tedbir, sert fiyat hareketinin bir yansıması; model bu hareketi zaten görüyor.

**Sonuç** (deney − ana, eşli bootstrap):

| Model | Dönem | AUC | yakalama@20 |
|---|---|---|---|
| PU | 2017–2026 | −0,001 [−0,002, +0,001] | −0,016 [−0,049, +0,016] |
| Kural + PU | 2017–2026 | −0,001 [−0,002, +0,000] | +0,000 |
| Kural + PU | 2018–2026 (115 vaka) | −0,001 [−0,002, +0,000] | +0,000 |

Kural + PU AUC'si 0,849 (değişmedi), ilk 10 isabeti 0,100 → 0,099.

**Karar: eklenmedi.** Borsa'nın tedbiri, modelin fiyat ve devir göstergelerinden zaten çıkardığı
oynaklığı özetliyor; yeni bilgi taşımıyor. Kod depoya alınmadı. Yeniden üretmek için: KAP
`byCriteria` sorgusunda `memberType: "DDK"`, bildirim sayfalarından "İlgili Şirketler" ve Türkçe
tedbir cümlesi ("... payları gg/aa/yyyy tarihli işlemlerden ... gg/aa/yyyy tarihli işlemlere kadar ...").

## Deneme (18.11.2026): ana set dışı vakalar zayıf etiket olarak — küçük AUC artışı, ana model değişmedi (Linear MEL-10)

**Veri.** Fiyatı olan 513 vakanın 111'i ana set dışında: 100 çok hisseli karar (61'i 2025, 8'i 2026'da
açıklandı) ve 11 "3. seviye" pazar tedbiri (2014–2019). Bu vakaların günleri şimdiye kadar eğitimde ve
değerlendirmede dışarıda bırakılıyordu.

**Tasarım** (sonuçlara bakılmadan sabitlendi, Linear'a yazıldı): yalnız eğitimde, Y yılı modeli için
Y−1 sonuna kadar açıklanmış ana set dışı vakaların günleri (bilinen dönem veya 6 aylık pencere)
pozitif sayıldı. 2026 modelinde pozitif gün 34.315 → 45.626. Değerlendirme değişmedi (aynı 123 vaka).
Karar kuralı: Kural + PU'da AUC veya yakalama@20'de anlamlı artış varsa benimse.

**Sonuç** (2017–2026, deney − ana, eşli bootstrap):

| Model | AUC | yakalama@20 | İlk 10 isabeti |
|---|---|---|---|
| PU | **+0,007** [+0,002, +0,013] | −0,016 [−0,057, +0,024] | 0,102 → 0,105 |
| Kural + PU | **+0,003** [+0,0002, +0,007] | −0,008 [−0,024, +0,000] | 0,100 → 0,097 |

Kural + PU AUC'si 0,849 → 0,853. 123 vakanın 72'sinde vaka içi AUC arttı, 51'inde azaldı.

**Karar: ana model değişmedi** (kullanıcıyla birlikte, 18.11.2026). Önceden yazılan kurala göre AUC
artışı "anlamlı" sayılıyor; bu sapma bilerek yapıldı ve gerekçesi:
- Artış çok küçük ve güven aralığının alt sınırı sıfıra çok yakın (+0,0002).
- Uygulamada önemli olan ölçüler (ilk 20'de yakalama, ilk 10 isabeti) artmadı, hafifçe düştü.
- Canlı test için model 17.11.2026'da donduruldu; ana modeli değiştirmek geriye dönük sonuçlarla
  canlı testi birbirinden koparırdı.

**Yorum.** Daha çok etiket yönü doğru: PU'nun sıralama başarısı anlamlı arttı. Ama bu vakalar
çoğunlukla emir bazlı (çok hisseli) işlemler; pompala-boşalt örüntüsüne tam uymadıkları için üst
sıraları iyileştirmiyorlar. Gerçek kazanç, pompala-boşalt türünden yeni etiketlerden gelebilir
(ör. kendi kriterlerimizle tanımlanacak örüntü etiketleri, ileride).

## Deneme (17.11.2026): yükseliş sırasında içeriden satış — kazanç yok (Linear MEL-9)

**Veri durumu.** KAP üst verisinde 18.617 "Pay Alım Satım Bildirimi" var (376 hisse). Yön (alış/satış)
yalnız özetten anlaşılabiliyor: yalnız satış 1.726, yalnız alım 6.795 (1.924'ü şirketin kendi
paylarını geri alımı), belirsiz 10.096. Bildirimlerin çoğu aracı kurum ve yatırım ortaklıklarının
rutin işlem bildirimleri. Tutar ve kişi bilgisi bildirim gövdesinde; o veri indirilmedi.

**Tanım** (sonuçlara bakılmadan sabitlendi, Linear'a yazıldı): son 60 işlem gününde etkili olan
satış ve alım bildirimi sayısı; "yükselişte satış" = satış bildirimi var ve 3 aylık getiri > %30.

**Betimsel kontrol** (2012–2026, hisse-gün):

| Grup | Son 60 günde satış bildirimi | Satış + yükseliş |
|---|---|---|
| SPK vaka günleri | %1,1 | %0,2 |
| Rastgele günler | %1,7 | %0,4 |
| 3 ayda +%50 yükselmiş, vaka dışı | %2,8 | %2,8 |

SPK vakalarında satış bildirimi rastgele günlerden bile **az**. Vaka-yıl bazında 200 vakanın
yalnız %2'sinde bildirilmiş bir satış var.

**Model** (PU aynı ayarlarla + 3 gösterge, dürüst yıllık eğitim, 2017–2026, 123 vaka, deney − ana):

| Model | AUC | yakalama@20 |
|---|---|---|
| PU | −0,002 [−0,012, +0,005] | −0,041 [−0,089, +0,000] |
| Kural + PU | −0,000 [−0,006, +0,003] | −0,008 [−0,024, +0,000] |

Hiçbiri anlamlı değil; kazanç yok. Deney kodu depoya alınmadı.

**Yorum.**
- SPK'nın ceza verdiği pompala-boşalt vakalarında satan taraf çoğunlukla bildirim yükümlülüğü
  olmayan kişiler (yönetici veya büyük ortak değil). Bu yüzden KAP'ta "içeriden satış" izi bırakmıyor.
- Bildirim gövdelerini indirip tutar ve kişiyi ayrıştırmak (aşama 2) şu an önerilmiyor: daha temiz
  bir yön bilgisi, vakaların %2'sinde var olan bir olayı büyütmez. Kişi bazında işlem verisi ancak
  aracı kurum dağılımıyla (AKD, MEL-19) gelir.

## Deneme (17.11.2026): yükselişi bütün olarak izleyen göstergeler — kazanç yok (Linear MEL-13)

Tanım sonuçlara bakılmadan sabitlendi ve Linear'a yazıldı. Yükselişin başı = son 60 işlem günündeki en
düşük kapanış günü. Beş yeni gösterge eklendi: dipten beri geçen gün, dipten beri toplam halka açık
devir, dipten beri günlük ortalama log getiri, dipten beri yükselen gün oranı, dipten beri tavan sayısı.
Göstergeler yalnızca o güne kadarki veriyi kullanıyor (100 rastgele noktada veriyi keserek yeniden
hesaplama: uyumsuzluk 0). Yalnız PU bagging bu göstergelerle aynı ayarlarla, dürüst yıllık eğitimle
yeniden skorlandı; Kural + PU yeniden kuruldu (`scripts/exp_compare.py`). Deney kodu depoya alınmadı.

Sonuçlar (2017–2026, 123 vaka, deney − ana, eşli bootstrap %95 GA):

| Model | AUC | yakalama@20 | Karar |
|---|---|---|---|
| PU | −0,013 [−0,028, +0,000] | **−0,073** [−0,130, −0,016] | ✗ anlamlı kötüleşme |
| Kural + PU | −0,005 [−0,013, +0,001] | −0,024 [−0,065, +0,016] | ✗ kazanç yok |

Ana model 2017–2026: Kural + PU AUC 0,849 → 0,844, yakalama@20 0,67 → 0,63 (rastgele 0,23),
isabet@10 0,100 → 0,091.

**Yorum.**
- Yükselişin boyu ve hızı zaten mevcut göstergelerde var: "3 aylık dipten yükseliş" (SHAP'ta 2. sıra)
  ile yeni gösterge birleşimi neredeyse aynı bilgi (korelasyon 0,995). Haftalık devir hızı da yükseliş
  boyunca devri büyük ölçüde yansıtıyor.
- Yeni göstergeler aynı bilgiyi gürültülü biçimde tekrar ettiği için az etiketli PU modeli onlara
  bölünüp daha kötü ayırıyor (MEL-12'deki "sade model daha iyi" bulgusuyla tutarlı).
- Sonuç: yükseliş dönemini fiyat/hacimden yeniden tanımlamak yeni bilgi getirmiyor; kalan kazanç büyük
  olasılıkla dışarıdan yeni bilgiden (içeriden satış, Borsa tedbirleri) veya daha çok etiketten gelecek.

## Deneme (17.11.2026): model paketi — yakın tarih ağırlığı, lambdarank, zamana dürüst ayar — kazanç yok (Linear MEL-12)

Üç fikir PU bagging üzerinde denendi; ayarlar sonuçlara bakılmadan önce sabitlendi ve Linear'a
yazıldı. Her biri dürüst yıllık eğitimle 2012–2026 skorlandı, Kural + PU birleşimi yeniden kuruldu
ve ana skorlarla aynı vakalarda eşli bootstrap ile karşılaştırıldı (`scripts/exp_compare.py`).
Deney kodu depoya alınmadı.

1. **Yakın tarih ağırlığı:** eğitim satırlarına 0,5^(yaş / 3 yıl) ağırlığı (eski yılların etkisi azalır).
2. **Lambdarank:** PU torbaları, "şüpheli mi?" yerine "o gün hangisi daha şüpheli?" sorusunu doğrudan
   öğrenen sıralama hedefiyle eğitildi (grup = işlem günü).
3. **Zamana dürüst ayar seçimi:** iki ek ayar (sade: num_leaves 15 / min_child 100; karmaşık: 63 / 20)
   baştan sona skorlandı. Her Y yılı için, Y'den önceki haftalarda ve yalnızca Y−1 sonuna kadar
   açıklanmış vakalarla haftalık AUC'si en iyi olan ayar seçildi. (Protokol notu: doğrulama penceresi
   başta "yalnız Y−1" diye yazılmıştı; sonuçlar görülmeden "2012..Y−1" yapıldı, çünkü tek yılda bilinen
   vaka çok az.) Seçim 2014'ten itibaren 13 yılın 12'sinde "sade" ayarı oldu.

Sonuçlar (2017–2026, 123 vaka, deney − ana, eşli bootstrap %95 GA):

| Deneme | PU AUC | Kural + PU AUC | Kural + PU yakalama@20 | Karar |
|---|---|---|---|---|
| Yakın tarih ağırlığı | −0,010 [−0,026, +0,004] | −0,005 [−0,014, +0,002] | −0,016 | ✗ anlamsız kötüleşme |
| Lambdarank | **−0,018** [−0,031, −0,005] | **−0,007** [−0,013, −0,001] | **−0,057** [−0,106, −0,016] | ✗ anlamlı kötüleşme |
| Sade ayar | **+0,006** [+0,002, +0,010] | +0,001 [−0,001, +0,003] | 0,000 | ✗ ana modelde kazanç yok |
| Karmaşık ayar | **−0,007** [−0,011, −0,003] | −0,002 [−0,004, +0,000] | −0,016 | ✗ |
| Zamana dürüst seçim | **+0,005** [+0,002, +0,010] | +0,001 [−0,001, +0,003] | 0,000 | ✗ ana modelde kazanç yok |

**Yorum.**
- Eski yıllar da bilgi taşıyor: SPK vakaları az olduğu için eski vakaların etkisini azaltmak modeli
  zayıflatıyor. Manipülasyon örüntüsü zaman içinde pek değişmiyor (SHAP bulgusuyla tutarlı).
- Lambdarank açıkça kötü: her günün grubunda pozitif çok nadir; sıralama hedefi bu kadar seyrek
  etikette sınıflandırmadan daha az bilgi çıkarıyor.
- Sade ağaçlar PU'yu tek başına biraz iyileştiriyor (AUC +0,006), ama kurallarla birleşince fark
  kayboluyor; ilk 10 isabeti de değişmiyor. Ana model ve önceden belirlenmiş ayarlar korundu.
- Sonuç: model tarafında "ucuz" iyileştirmeler tükendi; kalan kazanç büyük olasılıkla daha çok etiketten
  (MEL-10) veya yeni bilgiden (içeriden satış, Borsa tedbirleri) gelecek.

## "Neden şüpheli?" açıklamaları — SHAP (17.11.2026, Linear MEL-14)

Tablolar: [aciklamalar.md](aciklamalar.md) (`scripts/explain_v2.py`). Dürüst yıllık PU bagging
modelleri aynı tohumla yeniden eğitildi ve LightGBM'in yerleşik TreeSHAP'iyle (ek paket yok) her
göstergenin katkısı hesaplandı. Haftalık ilk 50'ye giren 52.594 hisse-hafta açıklandı.

**Yeniden üretim:** yeniden eğitilen skorlar kayıtlı skorlarla birebir aynı (en büyük fark 0).
Açıklamalar, değerlendirmede kullanılan modellerin kendisine ait.

**Model en çok neye bakıyor?** (rastgele hisse-günlerde ortalama |katkı| payı, 2012–2026)

| Gösterge | Pay |
|---|---|
| Halka açık payların haftalık devir hızı | %20,7 |
| 3 aylık dipten yükseliş | %13,4 |
| 3 aylık getiri | %5,2 |
| Halka açık payların günlük devir hızı | %5,1 |
| Son 10 günde ortalama fiyatın üstünde kapanış | %4,9 |

- İlk iki gösterge tek başına modelin üçte birini açıklıyor ve üç dönemde de (2012–16, 2017–21,
  2022–26) ilk iki sıra aynı. Model zaman içinde başka bir şeye kaymıyor.
- Düz anlatım: PU modeli "halka açık payları çok hızlı el değiştiren ve dibinden sert kalkmış hisse"
  örüntüsünü arıyor. Bu, pompala-boşalt anlatımıyla birebir örtüşüyor.
- Tavan göstergeleri neredeyse hiç kullanılmıyor (%0–2): devir hızı ve dipten yükseliş aynı bilgiyi
  zaten taşıyor.
- Piyasanın aylık getirisi 2022–26'da daha önemli (%3 → %7): model, genel yükseliş dönemlerinde
  hisseyi piyasaya göre değerlendirmeyi öğrenmiş (2022 zayıflığıyla tutarlı, bkz. sağlamlık testleri).

**Kurallar ile PU neden birbirini tamamlıyor?** İlk 50 satırlarında PU'nun en büyük katkılı
göstergesi yalnızca %4,5 oranında altı kural göstergesinden biri; kural göstergeleri PU'nun toplam
katkısının yalnızca %16'sı. Kurallar "normaline göre artış" (oran) ölçerken PU devir hızının ve
yükselişin **düzeyine** bakıyor. İki yöntem farklı bilgi kullandığı için birleşimleri ikisinden de
iyi (AUC 0,85).

**Sitede:** Zaman makinesi ve hisse sayfasındaki "Neden şüpheli?" paneli artık kural göstergelerinin
altında "Öğrenen model (PU) en çok neye baktı?" bölümünü gösteriyor: skoru en çok artıran 5 ve en çok
azaltan 2 gösterge, o günkü değerleriyle. Sınır: katkılar göstergeleri birlikte değerlendirir; tek bir
katkı sezgiye ters görünebilir (ör. yüksek hacim bir hafta skoru azaltabilir, çünkü diğer göstergeler
zaten aynı bilgiyi taşıyor). Kural + PU skorunun yalnızca öğrenen yarısını açıklar.

## Boş alarm incelemesi (17.11.2026, Linear MEL-16)

Tablolar: [bos_alarmlar.md](bos_alarmlar.md) (`scripts/false_alarms.py`). Kural + PU, 2017–2026,
haftalık ilk 10. Aynı hissenin ≤4 hafta arayla gelen alarm haftaları tek "alarm dönemi" sayıldı:
2393 dönem, bunların 2316'sı (%97) ana set SPK vakasına değmiyor. Şirket adları bilerek yazılmadı.

**1. Veri hatası yok.** Boş alarmların hiçbirinde son 20 günde günlük fiyat sınırını aşan (|getiri|
> %25) bir sıçrama yok. Yani liste, düzeltilmemiş bölünme/bedelsiz gibi veri hatalarıyla dolmuyor.

**2. Boş alarmlar da gerçekten olağan dışı hareketler.** Rastgele hisse-haftalarla karşılaştırma:

| | İsabet | Boş alarm | Rastgele hisse-hafta |
|---|---|---|---|
| Önceki 60 günde yükseliş (medyan) | %62 | %60 | %12 |
| Borsa "olağan dışı hareket" açıklaması istedi | %43 | %32 | %5 |
| Sonradan pompa-boşalt şekli (≥%50 çıkış, ≥%40 düşüş) | %40 | %33 | %5 |

Boş alarmlar fiyat davranışı bakımından isabetlere çok benziyor ve rastgeleden çok farklı. Model
"spekülatif hareket" yakalıyor; SPK bunların yalnızca bir kısmını cezalandırıyor ya da henüz
cezalandırmadı. Dolayısıyla ilk 10 isabet oranı (%10) gerçek başarının **alt sınırı**.

**3. Model hisse kimliğini ezberlemiyor.** Boş alarmların %57'si başka bir zamanda SPK vakası olan
hisselerde; rastgele hisse-haftalarda da bu oran %55. Alarm, vakanın öncesine/sonrasına da eşit
dağılıyor (%43 vs %42 "vaka alarmdan sonra"). SPK geçmişi denemesindeki (MEL-8) sorun ana modelde yok.

**4. Elle inceleme: 30 dönemlik rastgele örnek** (SPK kaydı hiç olmayan hisseler, 2017–2024; sabit
tohum). Her dönemin fiyat yolu ve KAP başlıkları tek tek okundu:

| Tür | Dönem |
|---|---|
| Somut bir şirket olayı olmadan sert yükseliş, ardından ≥%35 düşüş (pompa-boşalt örüntüsüne benziyor) | 14 |
| Somut şirket olayıyla açıklanabilir hareket (varlık satışı, geri alım, birleşme, sermaye artırımı, ihale/yeni iş) | 9 |
| Yeni halka arz sonrası fiyat oluşumu | 3 |
| Kalıcı yükseliş (yeniden değerleme / pandemi oynaklığı), çöküş yok | 3 |
| Çok düşük halka açıklıklı büyük şirkette sığ hareket | 1 |
| Veri hatası | 0 |

Yaklaşık yarısı SPK kararı olmasa da manipülasyon vakalarına benzeyen örüntüde; ancak SPK kararı
olmadan bunlara "manipülasyon" denemez. Kalanın büyük kısmı habere dayalı ya da yeni halka arz
hareketi. Sınır: "özel durum açıklaması" başlıklı bildirimlerin içeriği okunmadı; sınıflandırma
başlıklara ve fiyat yoluna dayanıyor.

**Çıkarımlar.**
- Habere dayalı hareketler boş alarmların önemli kısmı, ama KAP içerik göstergeleri modele daha önce
  katkı vermemişti (tez sorusu 3). "Somut şirket olayı" oranı isabetlerde de benzer (%45 vs %42), yani
  bu bilgi isabeti boş alarmdan ayırmıyor. Yeni bir KAP göstergesi denemesi bu yüzden öncelikli değil.
- Yeni halka arzlar ayrı bir boş alarm kaynağı; ileride "halka arzdan beri geçen gün" etkisine bakılabilir.
- SPK kararı olmayan pompa-boşalt benzeri dönemler, ileride kullanıcıyla birlikte yazılacak kendi
  ölçütlerimizle etiketleme fikrini (MEL-10) destekliyor.

## Sağlamlık testleri (17.11.2026, Linear MEL-15)

Tablolar: [saglamlik.md](saglamlik.md) (`scripts/robustness.py`). Dürüst skorlar, 2012–2026, 184 vaka.

**1. Liste uzunluğu (k).** Kural + PU her k'da rastgeleyi anlamlı biçimde geçiyor (GA'ların alt sınırı
hep 1'in üstünde). 2017–2026:

| k | 5 | 10 | 20 | 30 | 50 | 100 |
|---|---|---|---|---|---|---|
| Yakalama (rastgele) | 0,40 (0,07) | 0,58 (0,13) | 0,67 (0,23) | 0,73 (0,32) | 0,80 (0,45) | 0,94 (0,67) |
| Lift | 5,9× | 4,6× | 2,9× | 2,3× | 1,8× | 1,4× |

- Liste kısaldıkça sistemin rastgeleye üstünlüğü artıyor: en tepedeki 5 hisse en isabetli kısım.
- Kural + PU, k ≤ 10'da kurallardan da PU'dan da belirgin iyi (k = 10: 0,58 vs 0,49 / 0,46).
- k = 20 seçimi sonuçları en iyi gösteren nokta değil, orta bir nokta.

**2. Yıllar.** Lift 15 yılın 12'sinde güven aralığıyla rastgelenin üstünde. Zayıf yıllar:
- **2012–2013** (lift 1,2× ve 1,6×, GA 1'i içeriyor): ilk dürüst modeller çok az geçmiş vakayla
  eğitildi; ayrıca bu yılların vakaları uzun süreli (2012'de rastgele bile %72 yakalıyor).
- **2022** (1,6×, GA [0,9–2,4]): Borsa İstanbul'un çok güçlü yükseldiği yıl. Birçok hisse aynı
  anda yükseldiği için manipüle edilen hisseler ayrışmıyor (KONYA vakasıyla tutarlı).
- **2020** (2,0×): pandemi dalgalanması; yine anlamlı ama ortalamanın altında.
- En güçlü yıllar 2017–2018, 2021, 2023, 2025 (3,6–5,6×).

**3. Şirket büyüklüğü** (dönem başındaki piyasa değeri, o yılın medyanına oranla; 3 eşit grup;
179 vaka, 5 vakada piyasa değeri yok). Lift küçük/orta/büyük hisselerde 2,6× / 2,5× / 2,7×.
Sistem yalnızca küçük, sığ hisselerde çalışan bir şey değil. Küçük hisselerde yakalama oranı daha
yüksek (%80) ama rastgele taban da daha yüksek.

**4. Vaka süresi** (en önemli bulgu):

| Süre | Vaka | Yakalama | Rastgele | Lift |
|---|---|---|---|---|
| Kısa (≤45 gün) | 124 | 0,65 | 0,16 | 4,1× |
| Orta (46–120) | 40 | 0,78 | 0,44 | 1,8× |
| Uzun (>120) | 20 | 0,95 | 0,79 | 1,2× |

- Vakaların üçte ikisi kısa ve sistemin asıl değeri orada (4,1×).
- Uzun vakaları rastgele liste de neredeyse her zaman "yakalıyor". Bu, ilk değerlendirmenin
  (v1) neden yanıltıcı olduğunu sayılarla gösteriyor: uzun pencerelerde başarı oranı tek başına
  bir şey söylemez.
- Uzun vakalarda PU bagging rastgeleden ayırt edilemiyor (1,1×, GA [0,8–1,3]).

**Sonuç.** Ana bulgu (rastgeleden ~3 kat iyi) liste uzunluğu, yıl, şirket büyüklüğü ve vaka
süresi kesitlerinde ayakta kalıyor. Zayıf noktalar açıkça belli: piyasa genelinde güçlü yükseliş
yılları (2022) ve uzun süren, yavaş manipülasyonlar.

## Deneme (17.11.2026): birleşim ağırlıklarını geçmişten öğrenmek — kazanç yok (Linear MEL-12)

> Bu deneyin kodu depoya alınmadı. Ana birleşim eşit ağırlıklı kalıyor.

**Soru.** Ana birleşimde (kural + PU) ağırlıklar sonuçlara bakılmadan eşit seçildi. Ağırlıkları
veriden öğrenmek daha iyi olur mu?

**Yöntem (dürüst).**
- Her Y yılı için ağırlıklar yalnızca Y−1 sonuna kadar açıklanmış, dönemi bilinen vakalar ve
  Y'den önceki haftalar üzerinde seçildi; Y yılı bu ağırlıklarla puanlandı.
- Izgara araması (0,1 adım), hedef: haftalık AUC. Geçmişte 10'dan az vaka varsa eşit ağırlık.
- Üç varyant: kural + PU; kural + PU + LightGBM; kural + Isolation Forest + PU.

**Seçilen ağırlıklar.** Kural + PU için 2017'den sonra her yıl yaklaşık 0,3 / 0,7 (PU ağırlıklı).
LightGBM eklenince ona hiç ağırlık verilmedi (0,0). Isolation Forest varyantında yaklaşık
0,2 / 0,4 / 0,4.

**Sonuç** (2017–2026, 123 vaka, eşli bootstrap, fark = öğrenilmiş − eşit ağırlıklı kural + PU):

| Varyant | AUC | recall@20 | AUC farkı [%95 GA] | recall farkı [%95 GA] |
|---|---|---|---|---|
| Eşit ağırlık (ana) | 0,849 | 0,67 | — | — |
| Kural + PU, öğrenilmiş | 0,850 | 0,68 | +0,000 [−0,005, +0,005] | +0,008 [−0,016, +0,041] |
| Kural + PU + LightGBM, öğrenilmiş | 0,850 | 0,68 | +0,000 [−0,005, +0,005] | +0,008 [−0,016, +0,041] |
| Kural + IForest + PU, öğrenilmiş | 0,856 | 0,67 | +0,007 [−0,003, +0,019] | +0,000 [−0,041, +0,049] |

**Yorum.** Hiçbir fark anlamlı değil. Eşit ağırlık, öğrenilen ağırlıklara çok yakın bir sonuç
veriyor; bu, birleşimin sonuçlara göre ayarlanmadan seçilmiş olmasının bir maliyeti olmadığını
gösteriyor. Ana model eşit ağırlıklı kural + PU olarak kalıyor (daha basit ve önceden kayıtlı).

## Deneme (17.11.2026): hissenin SPK geçmişi göstergesi — olumsuz sonuç (Linear MEL-8)

> Bu deneyin kodu depoya alınmadı. Sayılar, deneme sırasında yerelde çalıştırılan kodla elde edildi.

**Soru.** Daha önce SPK vakası olan hisseler yeniden manipüle edilmeye daha mı yatkın? Bu bilgi
modellere eklenince tespit iyileşir mi?

**Göstergeler** (yalnızca o gün bilinen bilgi):
- `spk_prior_cases`: SPK'nın bu hisse için daha önce açıkladığı vaka sayısı.
- `spk_days_since_prior`: son açıklanan vakanın ilk kararından beri geçen gün (üst sınır 10 yıl).
- Bir vaka, ilk kararının ilan gününden **sonraki** günden itibaren sayıldı.
- Günün içinde bulunduğu vakanın kendisi sayılmadı. SPK aynı dönem için kararını zaten
  açıkladıysa, o dönemi "tespit etmek" bir başarı değildir; bu, sonucu yapay olarak şişirirdi.
- Her iki kural birim testleriyle doğrulandı.

**Sinyal var mı?** 2017–2026'da SPK dönemindeki hisse-haftaların %53'ünde hissenin önceki bir
vakası var; diğer haftalarda bu oran %41. Yani zayıf bir sinyal var.

**Eğitim deneyi** (dürüst yıllık eğitim, 2017–2026, 123 vaka, eşleştirilmiş bootstrap; fark = deney − ana):

| Model | AUC (ana → deney) | Fark [%95 GA] | recall@20 (ana → deney) | Fark [%95 GA] |
|---|---|---|---|---|
| LightGBM | 0,806 → 0,767 | −0,040 [−0,084, −0,004] anlamlı | 0,59 → 0,46 | −0,13 [−0,20, −0,07] anlamlı |
| PU bagging | 0,833 → 0,794 | −0,040 [−0,084, −0,006] anlamlı | 0,62 → 0,50 | −0,11 [−0,17, −0,04] anlamlı |
| Kural + PU | 0,849 → 0,837 | −0,013 [−0,035, +0,006] anlamsız | 0,67 → 0,62 | −0,05 [−0,09, −0,02] anlamlı |

- **Kontrol.** Ana LightGBM skorları aynı kodla yeniden üretildi ve birebir aynı çıktı. Fark,
  veri değişikliğinden değil göstergeden geliyor.
- **Ne oldu?** Modellerin haftalık ilk 20'sinde önceki vakası olan hisselerin payı %44'ten %49'a
  çıktı (tüm hisselerde %41). Model, geçmişi olan hisseleri öne çekti. Bu, gerçek manipülasyon
  haftalarını değil, "sicili olan" hisselerin sıradan haftalarını listeye taşıdı.
- **Yorum.** Bu, daha önce çıkarılan şirket profili göstergelerindeki sorunun aynısı: hisse
  kimliğine bağlı bilgi, modelin "nasıl hareket ettiğine" değil "kim olduğuna" bakmasına yol
  açıyor. Sonuç: **hisse kimliği / sicili göstergeleri modele eklenmez**; model yalnızca işlem
  davranışından öğrenir. Bu, etik açıdan da tercih edilen yaklaşım (bir hissenin geçmişi, bugünkü
  hareketinin şüpheli sayılması için gerekçe olmamalı).

## Deneme (25.10.2026): dönemi bilinmeyen vakaların eğitim etiketi — olumsuz sonuç

> Bu deneyin kodu depoya alınmadı. Ana sonuçlar varsayılan yöntemle (karardan önceki 6 ay) üretildi.
> Aşağıdaki sayılar, deneme sırasında yerelde çalıştırılan kodla elde edildi.

**Soru.**
- 402 fiyatlı ana set vakasının 230'unda SPK manipülasyon dönemini yazmıyor.
- Bu vakalarda eğitim etiketi "ilk karardan önceki 6 ay"dı.
- Bu etiket ne kadar doğru, daha iyisi yapılabilir mi?

**Bulgu 1 — SPK'nın ilk kararı dönemden çok sonra gelebiliyor.** Dönemi bilinen 172 vakada:

| İlk SPK kararı | Vaka | Dönem sonu → ilk karar (medyan) | 6 aylık pencere gerçek dönemle örtüşüyor |
|---|---|---|---|
| Tedbir / işlem yasağı | 79 | 36 gün | %61 |
| Ceza / suç duyurusu | 93 | 338 gün | %18 |

- Dönem başlangıcı, ilk karardan medyan 344 gün önce (%75'lik dilim: 704 gün).
- Dönemi bilinmeyen vakaların çoğunda ilk karar ceza. Bu vakalarda 6 aylık pencere büyük olasılıkla gerçek dönemi kaçırıyor.
- Ölçüm: 6 aylık pencerede etiketlenen günlerin yalnızca **%11'i** gerçek dönemin içinde.
- Bu pencereler, dürüst eğitimdeki pozitif günlerin yaklaşık %61'ini oluşturuyor.

**Denenen dönem tahmincisi.**
- **Arama alanı.** İlk karar tedbir ise karardan önceki 6 ay, ceza ise 24 ay.
- **Seçilen aralık.** Alan içinde hissenin endekse göre en sert yükseldiği aralık:
  - puan: endeks üstü log getiri / √gün;
  - uzunluk: 5–120 işlem günü.
- **Ön kayıt.** Kurallar sonuçlara bakılmadan sabitlendi.

**Tahmincinin doğruluğu** (dönemi bilinen vakalarda dönem gizlenerek):

| Yöntem | Gerçek dönemle örtüşme | Etiketlenen günlerin gerçek dönemde olma oranı | Gerçek dönemin kapsanan kısmı |
|---|---|---|---|
| 6 ay (varsayılan) | %38 | %11 | %32 |
| Tahmin | %38 | **%32** | %15 |

- Tahminci, etiket isabetini yaklaşık 3 katına çıkarıyor.
- Ama kısa dönemler seçiyor: medyan 8 gün, gerçekte 48 gün.

**Eğitim deneyi** (dürüst yıllık eğitim, 2017–2026, 123 vaka, eşleştirilmiş bootstrap). Dönemi bilinmeyen vakalar için üç etiket yöntemi denendi:
- **6 ay:** varsayılan yöntem.
- **Çıkar:** arama alanı eğitimden çıkarıldı.
- **Tahmin:** tahmin edilen aralık pozitif, alanın geri kalanı eğitim dışı.

| Model | AUC (6 ay / çıkar / tahmin) | recall@20 (6 ay / çıkar / tahmin) |
|---|---|---|
| LightGBM | 0,806 / 0,801 / 0,813 | 0,59 / 0,55 / 0,58 |
| PU bagging | 0,833 / 0,828 / 0,833 | 0,62 / 0,57 / 0,58 |
| Kural + PU | 0,849 / 0,844 / 0,844 | 0,67 / 0,65 / 0,68 |

- **Varsayılana göre.** Ne "çıkar" ne "tahmin", 6 aylık varsayılandan anlamlı biçimde farklı. Örnek: kural + PU tahmin − 6 ay: AUC −0,005 [−0,011, +0,002].
- **Tahmin, çıkar'dan anlamlı biçimde iyi** (AUC):
  - LightGBM: +0,012 [+0,004, +0,021]
  - PU bagging: +0,005 [+0,001, +0,009]
- **Sonuç.** Tahmin edilen dönemler gerçek bilgi taşıyor, ama kaba 6 aylık pencerelerden daha fazlasını değil.

**Yorum (tez için).**
- **Gürültüye dayanıklılık.** Modeller etiket gürültüsüne dayanıklı: etiket günlerinin ~%90'ı yanlış yerde olsa da 6 aylık pencereler zarar vermiyor. Olası nedenler:
  - Model "bu dönem manipülasyon" kadar "bu tür hisseler şüpheli davranır" bilgisini de öğreniyor. Manipüle edilen hisseler, asıl dönem dışında da sık sık anormal hareket ediyor.
  - PU öğrenme, eksik ve gürültülü pozitif varsayımıyla tasarlanmış.
- **Neyin işe yaradığı.** Bu bulgu, eski bültenlerle elde edilen iyileşmeyle birlikte okunmalı: performansı etiketlerin temizliği değil, **vaka sayısı** belirliyor.

## Güncelleme (23.10.2026): kural + ML birleşik skoru

**Yöntem.**
- Her hafta modellerin sıra yüzdelikleri eşit ağırlıkla ortalanır (`scripts/ensemble_v2.py`).
- Ağırlıklar ve ana birleşim (kural + PU bagging) sonuçlara bakılmadan önceden belirlendi; test verisinde ayar yok.

**Sonuç (dürüst, 2017–2026, 123 vaka).** Kural + PU, en iyi genel model:

| | AUC | recall@20 (rastgele 0,23) | isabet@10 lift |
|---|---|---|---|
| Kural | 0,81 | 0,65 | 2,4× |
| PU bagging | 0,83 | 0,62 | 3,5× |
| **Kural + PU** | **0,85** | **0,67** | **3,4×** |

Eşleştirilmiş testler:
- Kural + PU, kuraldan AUC'de anlamlı biçimde iyi: +0,037 [+0,024, +0,049].
- Kural + PU, PU bagging'den de anlamlı biçimde iyi: +0,016 [+0,003, +0,030].
- Recall farkları (+2,4 ve +4,9 puan) anlamlı değil.
- Pratik anlamı: birleşim, kuralların yakalama oranını ve ML'in liste isabetini aynı anda veriyor.

Diğer birleşimler:
- Kural + Isolation Forest + PU: en yüksek AUC (0,86), ama recall biraz daha düşük (0,64).
- Kural + LightGBM: kural + PU'dan zayıf.

Dönemlere göre:
- 2012–2026 (184 vaka): kural + PU recall 0,71 (kural ile aynı), AUC 0,81 (kural 0,75), isabet 3,5× (kural 2,7×).
- 2022–2026: kural + PU isabeti 3,0× (kural 1,7×, PU 3,9×), recall 0,51 (kural 0,54, PU 0,46). Yani bu dönemde iki ucun arasında kalıyor.

## Güncelleme (23.10.2026): 2009–2015 bültenleri ve kapanış/VWAP özellikleri

**Ne değişti.**
- 2009–2015 SPK bültenleri eklendi (eski biçim: numaralı kararlar, hisse kodu yerine unvan, eski SPKn md. 47/I-A-2).
  - Ana set 335 → 413 vakaya çıktı.
  - Dönemi bilinen ve fiyatı olan vaka sayısı:
    - 2017–2026: 125 (önceki ana küme; dönemlerden hiçbiri değişmedi).
    - 2012–2016: 59 yeni vaka.
- Yeni özellikler:
  - Kapanışın gün içi ağırlıklı ortalamaya (VWAP) göre konumu.
  - Kural modeline bir "kapanış oyunu" kuralı (`0c_kural_vwap`). Eşik, etiketlere bakılmadan dağılımdan seçildi.
- Değerlendirme 2012–2026'ya genişletildi. Ana karşılaştırmalar önceki sürümle aynı vaka kümesi (2017–2026) üzerinde.

**Daha çok etiket ML'i anlamlı biçimde iyileştirdi.** Aynı 123 vaka üzerinde, VWAP'sız modellerle
(yalnızca etiket etkisi):
- LightGBM AUC +0,049 [+0,023, +0,079].
- PU bagging AUC +0,024 [+0,005, +0,046].
- İkisi de anlamlı. Recall@20 artışları (+5,7 ve +1,6 puan) anlamlı değil.

Önceki bulgu ("ML'in darboğazı etiket sayısı") doğrudan teyit edildi. Hindsight ile dürüst LightGBM
arasındaki AUC farkı da +0,067'den +0,032'ye düştü.

**ML artık kurallarla başa baş.**
- Önceki sürümde:
  - LightGBM kuralların anlamlı biçimde altındaydı.
  - PU bagging recall@20'de kuralların 8 puan gerisindeydi (anlamlı).
- Şimdi:
  - Hiçbir ML–kural farkı anlamlı değil. PU bagging: AUC +0,021, recall −2,4 puan.
  - ML'in haftalık ilk 10 isabeti belirgin biçimde daha yüksek: PU bagging 3,5×, kural 2,4× (eşleştirilmiş test yapılmadı).
  - En zayıf dönem olan 2022–2026'da isabet farkı en büyük: PU bagging 3,9×, kural 1,7×.

**VWAP özellikleri: tek başına güçlü, mevcut özelliklere katkısı küçük.**
- Tek değişkenli AUC 0,70–0,75. Bu, kapanış konumu ve hacim oranından yüksek.
- Model içindeki katkısı küçük:
  - Kural modeline eklenince AUC +0,007 (anlamlı ama küçük), recall −3,3 puan (anlamsız).
  - LightGBM ve PU bagging'de VWAP'lı ile VWAP'sız arasında anlamlı fark yok.
- Yorum: VWAP sinyalinin bilgisi, mevcut getiri / kapanış konumu özellikleriyle büyük ölçüde örtüşüyor.
- Tez için bu da bir bulgu. Günlük veride "kapanış oyunu" izi var, ama ek bilgi taşımıyor.

**2012–2016 (yeni değerlendirilebilen yıllar, 59 vaka).**
- Kurallar ve Isolation Forest en iyisi:
  - Kural: recall@20 0,81, rastgele 0,40.
  - Isolation Forest: AUC 0,75.
- Dürüst ML bu yıllarda zayıf (LightGBM lift 1,7, PU 1,5). Bunun nedeni, ilk yıllarda eğitime giren etiketin az olması.
- Bu dönemde rastgele taban da yüksek (0,40), çünkü vaka dönemleri daha uzun. Bu yüzden lift'ler düşük görünüyor.
- 2012–2026 genelinde kural lift'i 2,5 [2,2–2,8] (184 vaka).

**Tez soruları — güncel cevap.**
- Soru 1 (erken tespit): **evet.** 184 vaka ve 15 yıl üzerinde, tüm yöntemler rastgelenin açıkça üstünde.
- Soru 2 (PU learning): **kısmen evet, daha güçlü.** PU, gözetimliden AUC'de anlamlı biçimde iyi (+0,028 [+0,013, +0,044]).
  - PU artık kurallarla istatistiksel olarak eşit.
  - En isabetli haftalık listeyi veriyor.
- Soru 3 (habersiz hareket): **hayır** (değişmedi).
  - Habersiz hareket özellikleri etkisiz.
  - Tüm KAP özellikleri LightGBM'i anlamlı biçimde kötüleştiriyor (AUC −0,035).

**Sınırlılıklar.**
- 2017–2026 vakalarının yalnızca dönemi kararda yazanları değerlendirilebiliyor.
- Borsadan çıkmış bazı şirketlerin eski vakaları (ör. Petrol Ofisi, Latek) eşlenemedi ya da fiyatı yok.
- Hakkında 2009 öncesinde karar verilmiş vakalar, fiyat verisi 2010'da başladığı için dışarıda.

## İlk yorum (21.10.2026, 2016–2026 bültenleriyle)

**Soru 1 — Erken tespit: EVET, anlamlı.**
- Dönemi bilinen 125 vakada tüm yöntemler rastgeleyi açıkça geçiyor.
- En iyi yöntem (kural tabanlı):
  - Vakaların %65'ini haftalık ilk 20 listede yakalıyor (rastgele %23 → 2,8× [2,4–3,2]).
  - %64'ünü fiyat zirvesinden önce yakalıyor (rastgele %21).
- İlk alarm, manipülasyon başladıktan medyan 7–11 gün sonra.
- AUC 0,76–0,82.
- Etki 2022–2026'da zayıflıyor ama rastgelenin üstünde kalıyor (kural lift 2,6 [1,9–3,5]).

**Soru 2 — PU learning: KISMEN EVET.**
- Dürüst modda iki PU varyantı da gözetimli LightGBM'den anlamlı biçimde daha iyi sıralıyor (AUC +0,05 [+0,03, +0,07]).
- Recall farkı (+4 puan) anlamlı değil.
- Hindsight modunda (tüm etiketler) fark kapanıyor (LightGBM 0,82, PU 0,83–0,84).
- Yorum: PU, etiketlerin eksik olduğu gerçek kullanım koşulunda fayda sağlıyor. Bu, teorik beklentiyle tutarlı.

**ML ve kurallar: kurallar hâlâ en iyi recall'a sahip.**
- PU modelleri AUC'de kural tabanlı modele eşit (fark −0,007, anlamsız), ama recall@20'de 8 puan geride (anlamlı).
- LightGBM her iki ölçüte göre de kuralların anlamlı biçimde altında.
- ML'in avantajı haftalık ilk 10'un isabetinde (lift ~3,0×, kural 2,4×).

**Etiket bolluğu ML'i belirgin iyileştiriyor.**
- Aynı LightGBM, tüm etiketlerle (hindsight) eğitildiğinde AUC +0,067, recall +14,6 puan. İkisi de anlamlı.
- ML'in darboğazı model değil, eğitim anındaki etiket sayısı.

**Soru 3 — Habersiz hareket: HAYIR.**
- Ne "yalnızca habersiz hareket" ne "tüm KAP" özellikleri anlamlı bir iyileşme sağlıyor.

**Sınırlılıklar:**
- Sonuçlar yalnızca dönemi kararda yazan vakalar için geçerli (125/≈330). Bunlar muhtemelen daha belirgin ve kısa süreli olaylar.
- Pozitif haftaların yarısından fazlası 2019–2022'de.
