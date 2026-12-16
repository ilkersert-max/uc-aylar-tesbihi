# Üç Aylar Tesbihi — Plan (taslak, onay bekliyor)

> Kapsam: Recep, Şaban ve Ramazan için tesbih / zikir sayacı.
> Önce web (tarayıcıda çalışan) sürüm; mimari iOS ve Android ile uyumlu kurulur, mobil paketleme Capacitor ile yapılır.
> Kesin tesbih listesi kullanıcı görselinden alındı ve [`uc-aylar-tesbih-listesi.md`](uc-aylar-tesbih-listesi.md) veri kaynağı olarak kaydedildi; `src/data/seed.ts` bu kaynaktan beslenir.
> **Durum:** Plan onaylandı ("Soracağın bir şey yoksa başla"); §5'teki sorular önerilerdeki varsayılanlarla cevaplanmış sayılarak uygulama kodu yazıldı. Bu turdaki düzeltme: sayaç günlük sıfırlanmaz, her zikrin sayacı ayrı ve kümülatiftir, manuel giriş vardır (bkz. "Bu turda ne anladım").

## Bu turda ne anladım (kendi cümlelerimle)

- Uygulama, elde taşınan bir zikirmatik gibi olacak: kocaman bir sayaç butonuna her dokunuşta sayı artacak. **Sayaç gün sonunda sıfırlanmayacak.** Her zikrin kendi ayrı sayacı olacak ve sayı o zikir için üzerine eklenerek (kümülatif) gidecek; ertesi gün aynı kaldığı yerden devam edecek. İstersem sayıyı elle de girip düzeltebileceğim (manuel giriş).
- Uygulama bana "bugün ne okuyacağımı" söyleyecek: Tarihe bakıp hangi ayda ve hangi 10 günlük dilimde olduğumu kendi bulacak; ben ay/dilim seçmek zorunda kalmayacağım. Örn. bugün 16.12.2026 ise Recep ayındayız, ayın 7. günündeyiz, dilim 1-10: günün zikri **SUBHANALLAHÜL HAYYUM KAYYUM**.
- Recep ayında her gün, dilim zikrine ek olarak ayrıca **LA İLAHE İLLALLAH YA NURU RECEP** okunacak (kaynak: `(RECEP AYINDA HERGÜN)`); bu ana zikir Recep'in her gününde günün listesinde olacak.
- Her zikrin hedefi kaynaktaki gibi **100 defa**lık bir tur. Sayaçta o zikrin toplamı görünecek; tur içi ilerleme `42 / 100`, kalan ve tur sayısı olarak gösterilecek; her 100'de bir tur tamamlanmış sayılacak. Toplam hiçbir zaman kendiliğinden sıfırlanmayacak — sıfırlama/giriş yalnız benim müdahâlemle olur.
- Okuma listesinin kaynağı sabit: `docs/uc-aylar-tesbih-listesi.md` ve `src/data/seed.ts`. Zikir metinleri ve anlamlar oradaki hâliyle kullanılacak, yeni liste uydurulmayacak.
- Hatırlatma, şimdilik uygulamanın içinde olacak: Açtığımda günün zikri öne çıkacak. Telefon kapalıyken bildirim göndermek web sürümünde mümkün değil; bu mobil fazın işi (planda notlu).
- Bu turda sadece plan var: Kod yazılmayacak, derleme yapılmayacak; plan onaylanınca uygulamaya geçilecek.

## 1. Teknoloji seçimi önerisi

| Katman | Seçim | Gerekçe |
|---|---|---|
| Web iskeleti | Vite + React + TypeScript (SPA) | Tek kod tabanı, hızlı dev/build, Capacitor'ın beklediği statik `dist` çıktısı |
| Mobil sarmalama | Capacitor (`@capacitor/core`, `@capacitor/cli` kurulu; `android/` ve `ios/` klasörleri detaylar netleşince `npx cap add android/ios` ile üretilecek) | Web kodu aynen native kabuğa girer; konum/auth gerektirmez |
| Veri saklama | `localStorage`, sürümlü anahtar (hedef: `uc-aylar-tesbihi:v2`; mevcut `v1` kaydı migrate edilecek, §7.5) | Hesap/sunucu yok, çevrimdışı çalışır, sır tutulmaz. Senkron istenirse ileride katman değişir |
| Router / state / UI kütüphanesi | **Yok (şimdilik)** | 3 ekran, tek bileşen durumu yeterli; ekran sayısı büyürse eklenir |
| Backend / auth / analytics | **Yok** | Kullanıcı isteği gelmeden eklenmez |
| Hatırlatma | v1: yalnızca uygulama içi öne çıkarma (web kısıtı, §7.4) | Kapalıyken web bildirimi altyapı ister; mobil fazda Capacitor yerel bildirimi ayrıca değerlendirilir |

Alternatif olarak vanilla TS de olabilirdi; React seçildi çünkü sayaç ekranı, ilerleme çubukları ve liste ekranları durum güncellemeli UI — ileride büyürse geçiş maliyeti olmaz. Kütüphane sayısı bilinçli olarak en azda tutuldu.

## 2. Proje yapısı

```
uc-aylar-tesbihi/
├─ docs/PLAN.md            # bu doküman
├─ docs/uc-aylar-tesbih-listesi.md  # görselden birebir döküm (veri kaynağı)
├─ index.html              # web giriş noktası (viewport: mobil uyumlu)
├─ capacitor.config.ts     # mobil paketleme config'i (uygulama adı/id/webDir)
├─ package.json
├─ vite.config.ts
├─ .gitignore              # node_modules, dist, .env* (sırlar repoya girmez)
├─ .env.example            # sır yok; ileride gerekirse buradan kopyalanır
└─ src/
   ├─ main.tsx             # giriş
   ├─ App.tsx              # ekran geçişi (sekme durumu) + sayaç ekranı iskeleti
   ├─ index.css            # mobil öncelikli minimal stil (max 480px, büyük dokunma alanı)
   ├─ data/
   │   ├─ model.ts         # veri modeli tipleri (Dhikr, Goal, Store...)
   │   └─ seed.ts          # tesbih listesi + ay dönemleri (uc-aylar-tesbih-listesi.md'den)
   └─ lib/
       ├─ storage.ts       # localStorage yükle/kaydet (sürüm kontrollü)
       └─ period.ts        # otomatik ay/dilim tespiti (resolveToday)
```

`android/` + `ios/` klasörleri iskelette **yok** — Capacitor yolu açık, native proje üretimi detay onayından sonra tek komutluk iş.

## 3. Sayfa / akış planı

Tek sayfa uygulama, altta 3 sekme (router yok, durum ile geçiş). Varsayılan görünüm **bugünün bağlamı**dır; manuel seçim ancak listeden bilinçli yapılırsa devreye girer (§5'teki açık soru 4).

1. **Sayaç (= Bugün, ana ekran)**
   - Üstte otomatik bağlam kartı: `Bugün · Recep · 7. gün · 1-10 dilimi` ve günün zikri öne çıkarılmış (hatırlatma, §7.4)
   - Günün zikri: zikir metni (kaynak biçimiyle) + anlamı (`meaningTr`, varsa)
   - Büyük dokunmatik sayaç butonu: her dokunuşta o zikrin sayacına +1 (gün sonunda sıfırlama yok). Büyük sayı = kümülatif toplam; altında tur içi ilerleme (`42 / 100`), kalan, yüzde çubuğu ve tur bilgisi (`Tur 1`)
   - Manuel giriş: sayı alanına istenen kümülatif değer yazılıp kaydedilebilir (o zikrin sayacı tam o değere çekilir; §7.3)
   - Recep'te ayrıca ikinci kart/geçiş: ana zikir **LA İLAHE İLLALLAH YA NURU RECEP** — kendi bağımsız sayacıyla
   - Geri al (-1, o zikrin toplamından, 0 altına inmez) ve Sıfırla (yalnız bu zikrin sayacını 0'a çeker; onaylı, otomatik sıfırlama yok)
   - Hedefe (100) ulaşınca `Tur tamamlandı ✓`; sonraki dokunuş Tur 2'ye geçer (§7.3)
   - Dönem dışıysa (10.12.2026 öncesi / 09.03.2027 sonrası): bağlam kartı yerine geri sayım/tamamlandı mesajı; sayaç serbest seçimden çalışmaya devam eder (açık soru 3)
2. **Zikirler (tüm liste)**
   - Ay grupları (Recep / Şaban / Ramazan) altında 10 günlük dilim başlıkları ve tarih aralıkları
   - Her satırda: zikir, anlamı, o zikrin kümülatif sayaç toplamı ve tur içi durumu; bugünün zikrinde `Bugün` rozeti
   - Satıra dokununca Sayaç'a o zikirle döner (manuel seçim)
3. **İlerleme**
   - Her zikir için: kümülatif toplam, tamamlanan tur sayısı, tur içi `x / 100`
   - Ay toplamı (o ayın zikir sayaçlarının toplamı) ve üç ayların genel toplamı (§7.5)
   - Takvim görünümü bu fazda yok; ayrı adım olarak açık soruda (§5, soru 7)

Akış: `Uygulamayı aç → Bugünün zikrini gör → Dokunarak say (her 100 = 1 tur, toplam üzerine eklenir) → Ertesi gün aynı sayaç kaldığı yerden devam eder → İlerleme'de toplamları/turları gör`. Hepsi çevrimdışı, veri cihazda kalır.

## 4. Veri modeli

```ts
type MonthId = 'recep' | 'saban' | 'ramazan';

type DaySegment = 'all' | '1-10' | '11-20' | '21-30';

interface MonthPeriod {           // seed.ts: MONTH_PERIODS
  id: MonthId;
  startDate: string;              // YYYY-MM-DD, ayın 1. günü
  endDate: string;                // startDate + 29 gün
  startLabel: string;             // kaynaktaki biçim, örn. "10.12.2026 PERŞEMBE"
}

interface Dhikr {                 // seed.ts: DHIKRS (kaynak: uc-aylar-tesbih-listesi.md)
  id: string;
  months: MonthId[];
  segment: DaySegment;            // 'all' = ay boyunca her gün (yalnız Recep ana tesbihi)
  periodStart: string;            // dilimin ilk günü YYYY-MM-DD
  periodEnd: string;              // dilimin son günü YYYY-MM-DD
  arabic?: string;
  transliteration: string;       // kaynaktaki biçim aynen korunur
  meaningTr?: string;             // anlam parantezi, düzeltilmeden aynen
  note?: string;                  // örn. "RECEP AYINDA HERGÜN"
  defaultTarget: number;          // tur adedi: 100 (sayaç kümülatif; bkz. §7.3)
}

interface Goal {                  // hedefler — tip hazır, UI detay sonrası
  id: string;
  dhikrId?: string;               // boşsa ay geneli toplam hedefi
  monthId: MonthId;
  targetPerDay: number;
  startDate?: string;             // YYYY-MM-DD (yerel)
  endDate?: string;
}

interface StoreV2 {               // (PLANLANAN hedef şema) localStorage'a yazılan tek kayıt, anahtar: uc-aylar-tesbihi:v2
  version: 2;
  // dhikrId → o zikrin kümülatif sayaç toplamı (gün sonunda sıfırlanmaz; üzerine eklenir)
  counters: Record<string, number>;
  selected: { monthId: MonthId; dhikrId: string };
  autoFollow?: boolean;           // true/undefined ise seçim tarihten türetilir; listeden manuel seçim false yapar
}
// İskeletin mevcut şeması StoreV1 (countsByDate: tarih → dhikrId → sayı) uygulama
// fazında V2'ye göçürülür: her zikrin V1'deki tüm gün değerleri toplanıp counters
// başlangıcı olur, hiçbir sayı kaybolmaz. `goals` kullanılmadığı için V2'de yok.

// (PLANLANAN) Saf fonksiyon, örn. src/lib/period.ts içinde:
function resolveToday(dateKey: string): {
  month: MonthPeriod | null;      // bugün hangi ayın içinde?
  dayInMonth: number | null;      // 1-30
  segment: DaySegment | null;     // '1-10' | '11-20' | '21-30'
  todaysDhikrs: Dhikr[];          // dilim zikri (+ Recep'te 'all' ana zikri)
} { /* ... */ }
```

İlkeler:
- Sayılar **her zikir için ayrı, kümülatif sayaç** olarak saklanır (`counters[dhikrId]`, hedef şema V2). Gün değişikliği sayacı sıfırlamaz; gün yalnızca "bugünün zikri hangisi" bilgisini değiştirir.
- Tarih anahtarı yerel saat diliminde `YYYY-MM-DD` (IP/sunucu saati yok).
- Şema sürümü: mevcut iskelet `version: 1`; kalıcı sayaç modeli `version: 2` ister (göç kuralı üstteki kod bloğunun altında; migration tek yerden, `storage.ts` içinden yapılır).
- Üç ayların tarihleri sabittir ve kodda `MONTH_PERIODS`'ta tutulur: Recep 10.12.2026–08.01.2027, Şaban 09.01.2027–07.02.2027, Ramazan 08.02.2027–09.03.2027 (bitiş kaynağı: 09.03.2027). Hijri hesaplama yok. Her zikir kaydı bir 10 günlük dilime (veya Recep'te ayın tamamına) aittir ve günlük 100 defadır.
- **Kalıcı yıllık döngü (uygulandı):** Uygulama kalıcıdır; başlık döngünün yılını Hicrî + Milâdî gösterir (örn. `1448 Hicrî · 2026–2027 Milâdî`). 1448 döngüsü çapadır (Recep 1 = 10.12.2026); sonraki/önceki yıllar Hicrî yıl uzunluğu (354, artı yıllarda 355 gün) ile otomatik hesaplanır — örn. 1449 Recep başlangıcı 29.11.2027. Aylar sistem gereği 30'ar günlük bloktur; dilimler her yıl +0/+10/+20 gün kayar.
- **Otomatik tespit (planlanan):** Bugünün yerel tarih anahtarı `MONTH_PERIODS` aralıklarıyla karşılaştırılır; ayın kaçıncı günü bulunup dilim `1-10 / 11-20 / 21-30` hesaplanır. `todaysDhikrs` = o ayda `segment`i eşleşen kayıt + Recep'te ayrıca `segment: 'all'` kaydı. Ayrıntı ve örnekler §7.2'de.
- **Tur türetme (planlanan, saklanmaz):** Zikrin kümülatif toplamı `n` ise tur içi sayı ve tur no oradan türetilir (§7.3). Manuel girişle girilen değer de aynı türetmeye girer.
- **Toplamlar türetilir (saklanmaz):** Ay toplamı = o ayın zikir sayaçlarının toplamı; genel toplam = tüm sayaçların toplamı. Takvim günü bazlı "bugün kaç yaptım" takibi bu modelde yoktur (açık soru 9).
- Şema: `autoFollow` opsiyonel alanı V2 içinde geriye uyumlu taşınır; V1→V2 göçü ayrı basamak olarak uygulanır (§7.5).

## 5. Açık sorular (bu tur — onay sırasında netleşecek)

1. **Ana sayı gösterimi:** Büyük sayı kümülatif toplam mı görünsün (öneri: evet, tur içi `x / 100` altında), yoksa klasik zikirmatik gibi yalnız tur içi sayı (0-100) mi baskın olsun?
2. **Recep ana zikri yerleşimi:** Dilim zikriyle aynı ekranda ikinci sayaç kartı mı (öneri), yoksa iki zikir arasında geçiş sekmeleri mi?
3. **Dönem dışı davranış:** 10.12.2026 öncesi ve 09.03.2027 sonrasında sayaç tamamen serbest liste seçiminden mi çalışsın, yoksa yalnızca geri sayım/tamamlandı mesajı mı gösterilsin? (Öneri: serbest seçim + bağlam kartında geri sayım mesajı)
4. **Manuel seçim kalıcılığı:** Listeden başka zikir seçilince otomatik takip kapansın mı (`autoFollow: false`), uygulama yeniden açılınca "Bugüne dön" butonuna basılana kadar manuel seçim mi korunsun? (Öneri: evet)
5. **Hatırlatma düzeyi (web):** Uygulama içi öne çıkarma yeterli mi, sekme açıkken tarayıcı bildirimi (`Notification` API, izin ister) de bu faza girsin mi? Mobil yerel bildirimin saati hangi aralıkta hazır olsun?
6. **Geri bildirim:** Sayaçta ses/titreşim bu fazda mı? (Web'de titreşim sınırlı; mobilde haptics plugin gerekir)
7. **İlerleme kapsamı:** Zikir başına kümülatif toplam + turlar + ay/genel toplam yeterli mi, geçmiş günler listesi / takvim görünümü de bu faza girsin mi?
8. **Manuel giriş kapsamı:** Sayı girişi yalnız Sayaç ekranındaki alanla mı olsun (öneri), Liste satırlarından da düzenlenebilsin mi? Onaylı Sıfırla butonu kalsın mı?
9. **Günlük takip teyidi:** Sayaç artık günlük sıfırlanmıyor; "bugün kaç defa okudum" bilgisi ayrıca isteniyor mu? İstenirse kümülatif sayacın yanına gün bazlı kayıt katmanı gerekir (öneri: bu düzeltmeyle istenmiyor varsayıldı).

(Kesin zikir listesi, 100'lük tur adedi, sabit tarih aralıkları, 10 günlük dilimler, Recep ana zikri ve sayaçların kalıcı/ayrı olması çözüldü.)

## 7. Zikirmatik, otomatik tespit ve hatırlatma planı (onaylandı — uygulandı)

### 7.1 Kapsam

Tek kaynak liste (`uc-aylar-tesbih-listesi.md` / `src/data/seed.ts`) üzerinde çalışan üç davranış: (a) bugünün ay/dilimini tarihten otomatik bulma, (b) zikir başına ayrı, kalıcı (gün sonunda sıfırlanmayan) sayaç + manuel giriş + 100'lük tur, (c) günün okunması gerekenini öne çıkarma. Yeni zikir veya tarih uydurulmaz; Hijri hesaplama yoktur.

### 7.2 Otomatik tespit mantığı

Girdi: cihazın yerel tarihi (`todayKey`, `YYYY-MM-DD` — mevcut fonksiyonun ürettiği gibi, UTC'ye çevrilmez) ve `MONTH_PERIODS` tablosu.

1. Bugünün anahtarını üç ayın `[startDate, endDate]` aralığıyla karşılaştır (iki uç dahil).
2. İçindeyse `dayInMonth = bugun - startDate + 1` (1-30); değilse dönem dışı durumu (§3, açık soru 3).
3. Dilim: gün 1-10 → `'1-10'`, 11-20 → `'11-20'`, 21-30 → `'21-30'`.
4. Günün zikirleri: `months` içinde bu ay geçen ve (`segment` = dilim **veya** `segment` = `'all'`) olan kayıtlar. Recep'te liste iki kayıt olur: dilim zikri + ay boyu ana zikir.
5. Tarih karşılaştırması string/gün farkıyla yapılır; saat dilimi kayması ve `toISOString()` kaynaklı gün kayması riski alınmaz.

| Tarih | Sonuç |
|---|---|
| 09.12.2026 | Dönem dışı — Recep'e 1 gün |
| 10.12.2026 | Recep, 1. gün, 1-10 dilimi (+ ana zikir) |
| **16.12.2026** | **Recep, 7. gün, 1-10 dilimi → SUBHANALLAHÜL HAYYUM KAYYUM (+ ana zikir)** |
| 19.12.2026 / 20.12.2026 | Recep 10. gün (1-10) → 11. gün (11-20) sınır geçişi |
| 08.01.2027 | Recep, 30. gün, 21-30 dilimi |
| 09.01.2027 / 07.02.2027 | Şaban 1. gün (1-10) / 30. gün (21-30) |
| 08.02.2027 / 09.03.2027 | Ramazan 1. gün (1-10) / 30. gün (21-30) — bitiş |
| 10.03.2027 | Dönem dışı — üç aylar tamamlandı |

Gün değişimi: Bağlam açılışta hesaplanır; uygulama açıkken gece yarısı geçerse dokunma/odak anında anahtar yeniden çözülür ve **bağlam kartı** yeni güne geçer — sayaçlar değişmez, hiçbir sayı sıfırlanmaz (§7.3). Dönemler kaynaktaki gibi ardışıktır (10.12.2026–09.03.2027 kesintisiz 90 gün); kod yine de ardışıklığa güvenmez, aralık tablosundan arar.

### 7.3 Sayaç davranışı

- **Dokunma:** Ekranın büyük sayaç butonu tek dokunuşta +1 yapar. **Her zikrin sayacı ayrıdır** ve dokunuşlar o zikrin kümülatif toplamına eklenir (`counters[dhikrId]`, hedef şema V2). Recep'te dilim zikri ile ana zikrin sayaçları birbirine karışmaz.
- **Tur hedefi 100:** Ekranda büyük sayı kümülatif toplamdır; altında `tur içi sayı / 100`, kalan (`100 - turIci`, 0 altında değil), yüzde çubuğu (100'de dolar, taşmaz) ve tur no gösterilir.
- **Tur türetme (saklanmaz, kümülatif toplam `n`'den türetilir):**

  | Kümülatif toplam `n` | Gösterim |
  |---|---|
  | 0 | Tur 1 · 0/100 |
  | 42 | Tur 1 · 42/100 |
  | 100 | Tur 1 tamamlandı ✓ · 100/100 |
  | 101 | Tur 2 · 1/100 (toplam 101 saklı durur) |
  | 250 | Tur 3 · 50/100 (2 tur tamam) |

  Geri al, tur sınırını da geriye doğru çözer (101 → 100).
- **Gün sonunda sıfırlama YOK:** Tarih değişince yalnız bağlam kartı (bugünün zikri) değişir; sayaçlar aynen kalır, ertesi gün kaldığı yerden saymaya devam edilir. Bu yüzden bu model "bugün kaç yaptım"ı takvimsel olarak takip etmez (açık soru 9).
- **Manuel giriş:** Sayaç ekranındaki sayı alanına kümülatif toplam elle yazılabilir; Kaydet, o zikrin sayacını tam girilen değere çeker (örn. `250`). Geçerli değer: 0 ve üzeri tam sayı. Boş/eksi/kesirli/harfli giriş reddedilir, sayaç değişmez. Manuel değer de tur türetmesine girer (örn. 250 girilirse Tur 3 · 50/100).
- **Sıfırla:** Otomatik değildir; kullanıcının onayı ile yalnız seçili zikrin sayacını 0'a çeker (mevcut onaylı davranış korunur, kapsamı "bugünkü sayaç"tan "bu zikrin sayacı"na değişir). Diğer zikirlerin sayaçlarına dokunmaz.
- **Kalıcılık:** Her değişiklik `localStorage`'a yazılır (mevcut `saveStore` akışı); sayfa yenilense bile sayı sürer. Depolama engelli/dolu ise mevcut yedek davranış: sayaç oturumda çalışır, kayıt kalıcı olmayabilir.
- **Erişilebilirlik:** Sayaç gerçek `<button>` kalır (klavye + ekran okuyucu), durum metni renkten bağımsız okunur (`42 / 100`, `Tur 1`), dokunma hedefleri en az 44px.

### 7.4 Hatırlatma davranışı ve web kısıtları

- **Web v1 (bu faz):** Hatırlatma uygulama içindedir — ana ekrandaki bağlam kartı günün zikrini ve sayacını söyler (örn. `Bugünün zikri: ... · Toplam 342 · Bu tur 42/100`). Tur tam 100'e ulaştığında kart "tur tamamlandı ✓" gösterir; takvim günü bazında "bugün tamamlandı" iddiası yoktur (sayaç günlük sıfırlanmıyor, §7.3). Listede `Bugün` rozeti aynı zikri işaretler. Uygulama her açılışında doğru gün/dilim öne çıkar.
- **Web kısıtları (bilinerek kabul):**
  - Tarayıcı kapalıyken/uygulama arka plandayken zamanlanmış bildirim gönderilemez. Gerçek push; sunucu + VAPID + service worker ister — bu projenin kapsamında yok (backend yok, sır tutulmayacak).
  - `Notification` API izin ister ve ancak izin verilmiş, açık/arka planda çalışan bir PWA bağlamında sınırlı çalışır; iOS Safari'da kısıtlıdır. Bu faza alınması açık soru 5.
  - Veri `localStorage`'dadır: site verisi temizlenirse sayaç geçmişi de gider; cihazlar arası senkron yoktur.
- **Mobil faz yolu:** Capacitor kabuğunda cihazda yerel bildirim (`@capacitor/local-notifications` türü plugin) sunucusuz çalışır; izin akışı ve hatırlatma saati mobil fazda kararlaştırılır (açık soru 5). Web kodu değişmeden aynı bağlam kartı çalışmaya devam eder.

### 7.5 Veri modeli güncellemesi

| Kavram | Durum | Not |
|---|---|---|
| `MONTH_PERIODS` (başlangç/bitiş, 10.12.2026–09.03.2027) | Mevcut | Otomatik tespitin tek tarih kaynağı |
| `Dhikr.segment`, `periodStart/End`, `defaultTarget: 100` | Mevcut | Dilim seçimi ve 100'lük tur adedi bunlardan okunur |
| `counters[dhikrId]` (V2) | **Planlanan** | Zikir başına kümülatif sayaç; gün sonunda sıfırlanmaz. İskeletin V1 `countsByDate` kaydı göçte toplanarak başlangıç değeri olur (aşağıda) |
| `selected { monthId, dhikrId }` | Mevcut | Manuel seçimde kullanılacak |
| `selected.autoFollow?` | **Planlanan** | Opsiyonel; `true`/yoksa seçim `resolveToday`'den, `false` ise manuel seçimden gelir. Şema sürümü aynı kalır (`loadStore` varsılanla tamamlar) |
| `resolveToday(dateKey)` | **Planlanan** (saf fonksiyon, örn. `src/lib/period.ts`) | §7.2'deki algoritma; UI'dan bağımsız test edilebilir |
| Tur / kalan / yüzde; ay, genel toplamlar | **Planlanan türetmeler** | Saklanmaz, `counters` toplamlarından hesaplanır |
| Manuel giriş değeri | **Planlanan** | Kaydet anında `counters[dhikrId]`'ye yazılır; ayrıca saklanmaz |
| `Goal[]` | Kullanılmadığı için V2'de yok | 100'lük tur adedi kaynaktan sabittir; ileride özel hedef istenirse eklenir |

**V1 → V2 göçü:** `loadStore`, V2 anahtarı yoksa mevcut V1 kaydını okur; her zikir için tüm günlerdeki sayıları toplayıp `counters[dhikrId]` başlangıcını kurar ve V2 kaydını yazar (V1 anahtarı yedek olarak bırakılır, silinmez). Böylece iskelette dokunulan sayılar yeni modelde aynen sürer.

Onay sonrası uygulama fazında değişmesi beklenen dosyalar: yeni `src/lib/period.ts`, `src/lib/storage.ts` (V1→V2 göçü + türetme yardımcıları), `src/data/model.ts` (`StoreV2`, `autoFollow`), `src/App.tsx` (bağlam kartı, tur/manuel giriş gösterimi). `src/data/seed.ts` ve kaynak doküman değişmez.

### 7.6 Kabul testleri (uygulama fazında, bu turda çalıştırılmayacak)

- `resolveToday` sınır matrisi: §7.2 tablosundaki her tarih (dönem öncesi, ilk/gün 10-11-30 geçişleri, ay geçişleri, bitiş, dönem sonrası) beklenen ay/dilim/zikir listesini verir.
- Sayaç: 0→1→99→100→101 dokunuşlarında gösterim; tur sınırında geri al; her zikrin sayacının ayrı ve kümülatif olması; Sıfırla'nın yalnız seçili zikri sıfırlaması.
- Manuel giriş: 250 girilince toplamın 250 ve Tur 3 · 50/100 olması; boş/eksi/kesirli/harfli girişin reddedilmesi; girişin yalnız o zikri etkilemesi.
- Gün geçişi: Tarih değişince bağlam kartının yenilenmesi ve **hiçbir sayacın sıfırlanmaması** (ertesi gün kaldığı yerden devam).
- Göç: V1 kaydında günlara dağılmış sayılar V2'de zikir bazında toplam olarak sürüyor.
- Kalıcılık: Sayfa yenileme sonrası sayaçların sürmesi; İlerleme toplamlarının (ay/genel) tutarlılığı.

### 7.7 Onay sonrası uygulama sırası

1. `resolveToday` + türetme yardımcıları, V1→V2 göçü ve sınır testleri.
2. Sayaç ekranı: bağlam kartı, kümülatif sayaç + tur/kalan gösterimi, manuel giriş, Recep'te ikinci zikir (gün geçişinde yalnız bağlam yenilenir).
3. İlerleme ekranı türetmeleri (zikir/ay/genel toplamlar) ve V1→V2 göçünün doğrulanması.
4. (İstenirse) web'de açık sekme bildirimi; mobilde yerel bildirim mobil fazda.

## 8. Mobil paketleme yolu (Capacitor, detay sonrası)

```bash
npm run build
npx cap add android   # ilk kez
npx cap add ios       # ilk kez (macOS/Xcode gerekir)
npx cap sync
npx cap open android  # Android Studio / Xcode
```

Uygulama kimliği taslak: `com.ilkersert.ucaylartesbihi` — yayın öncesi kesinleştirilir.
