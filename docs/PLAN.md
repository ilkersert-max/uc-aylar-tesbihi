# Üç Aylar Tesbihi — Plan (taslak, onay bekliyor)

> Kapsam: Recep, Şaban ve Ramazan için tesbih / zikir sayacı.
> Önce web (tarayıcıda çalışan) sürüm; mimari iOS ve Android ile uyumlu kurulur, mobil paketleme Capacitor ile yapılır.
> Bu doküman **ilk iskelet** içindir. Kesin tesbih listesi kullanıcı görselinden alındı ve [`uc-aylar-tesbih-listesi.md`](uc-aylar-tesbih-listesi.md) veri kaynağı olarak kaydedildi; `src/data/seed.ts` bu kaynaktan beslenir.

## 1. Teknoloji seçimi önerisi

| Katman | Seçim | Gerekçe |
|---|---|---|
| Web iskeleti | Vite + React + TypeScript (SPA) | Tek kod tabanı, hızlı dev/build, Capacitor'ın beklediği statik `dist` çıktısı |
| Mobil sarmalama | Capacitor (`@capacitor/core`, `@capacitor/cli` kurulu; `android/` ve `ios/` klasörleri detaylar netleşince `npx cap add android/ios` ile üretilecek) | Web kodu aynen native kabuğa girer; konum/auth gerektirmez |
| Veri saklama (v1) | `localStorage`, sürümlü anahtar (`uc-aylar-tesbihi:v1`) | Hesap/sunucu yok, çevrimdışı çalışır, sır tutulmaz. Senkron istenirse ileride katman değişir |
| Router / state / UI kütüphanesi | **Yok (şimdilik)** | 3 ekran, tek bileşen durumu yeterli; ekran sayısı büyürse eklenir |
| Backend / auth / analytics | **Yok** | Kullanıcı isteği gelmeden eklenmez |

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
       └─ storage.ts       # localStorage yükle/kaydet (sürüm kontrollü)
```

`android/` + `ios/` klasörleri iskelette **yok** — Capacitor yolu açık, native proje üretimi detay onayından sonra tek komutluk iş.

## 3. Sayfa / akış planı

Tek sayfa uygulama, altta 3 sekme (router yok, durum ile geçiş):

1. **Sayaç (ana ekran)**
   - Ay seçici: Recep / Şaban / Ramazan
   - Seçili zikir adı (Arapça + Latin okunuş + Türkçe anlam — veri varsa)
   - Büyük sayaç butonu: tıklamada +1; hedefe ilerleme (`42 / 100`)
   - "Sıfırla" (bugünkü sayıyı), geri al ileride istenirse eklenir
   - Hedefe ulaşınca görsel işaret (ses/titreşim detay gelince)
2. **Zikirler**
   - Aya göre filtreli liste; zikre tıklayınca Sayaç ekranına o zikirle döner
   - Arama ileride (liste büyürse)
3. **Hedefler / İlerleme**
   - Bugün toplamı, ay başına bugünkü toplam (saklanan veriden türetilir)
   - Günlük / aylık hedef çubukları: hedefler netleşince (`Goal` tipi hazır)
   - Takvim görünümü (üç ayların günleri): `MONTH_PERIODS` tarihleri hazır, görünüm sonraki adım

Akış: `Zikirler'den seç → Sayaç'ta say → gün sonunda Hedefler'de ilerlemeyi gör`. Hepsi çevrimdışı, veri cihazda kalır.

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
  defaultTarget: number;          // günlük hedef: 100
}

interface Goal {                  // hedefler — tip hazır, UI detay sonrası
  id: string;
  dhikrId?: string;               // boşsa ay geneli toplam hedefi
  monthId: MonthId;
  targetPerDay: number;
  startDate?: string;             // YYYY-MM-DD (yerel)
  endDate?: string;
}

interface StoreV1 {               // localStorage'a yazılan tek kayıt
  version: 1;
  // tarih (YYYY-MM-DD, yerel) → dhikrId → o günkü sayı
  countsByDate: Record<string, Record<string, number>>;
  goals: Goal[];
  selected: { monthId: MonthId; dhikrId: string };
}
```

İlkeler:
- Sayılar **gün bazında** saklanır (`countsByDate`), toplamlar/journal türetilir — çift kayıt yok, gün değişince sıfırdan başlar.
- Tarih anahtarı yerel saat diliminde `YYYY-MM-DD` (IP/sunucu saati yok).
- Şema sürümü `version: 1`; ileride alan eklenirse migration `storage.ts`'de tek yerde yapılır.
- Üç ayların tarihleri sabittir ve kodda `MONTH_PERIODS`'ta tutulur: Recep 10.12.2026–08.01.2027, Şaban 09.01.2027–07.02.2027, Ramazan 08.02.2027–09.03.2027 (bitiş kaynağı: 09.03.2027). Hijri hesaplama yok. Her zikir kaydı bir 10 günlük dilime (veya Recep'te ayın tamamına) aittir ve günlük 100 defadır.

## 5. Açık sorular (detay isteği gelince netleşecek)

- Sayaç davranışı: hedef dolunca otomatik tur sayacı mı, ses/titreşim mi, kilid?
- Günlük dilim dışı görüntüleme: sayaçta yalnızca bugünün dilimi mi, tüm dilimler listeden mi seçilecek?
- İstenen ekler: geri al, arama, karanlık tema, hatırlatma bildirimi (mobilde Capacitor plugin gerekir)?

(Kesin zikir listesi, günlük 100 hedefi ve sabit tarih aralıkları yukarıda çözüldü.)

## 6. Mobil paketleme yolu (Capacitor, detay sonrası)

```bash
npm run build
npx cap add android   # ilk kez
npx cap add ios       # ilk kez (macOS/Xcode gerekir)
npx cap sync
npx cap open android  # Android Studio / Xcode
```

Uygulama kimliği taslak: `com.ilkersert.ucaylartesbihi` — yayın öncesi kesinleştirilir.
