# Üç Aylar Tesbihi — Profesyonel UX/UI İncelemesi ve Yol Haritası

> **Durum:** İnceleme/plan dokümanı — bu turda kod değişmedi, derleme yapılmadı.
> **Kapsam:** `src/App.tsx`, `src/index.css`, `src/data/model.ts`, `src/lib/storage.ts`, `src/lib/period.ts`, `index.html`, `capacitor.config.ts`, `docs/PLAN.md` + canlı sürümün 912×670 yan ekran görüntüleri (Sayaç / Zikirler / İlerleme).
> **Yöntem:** Kod denetimi + canlı ekran ölçümleri (kontrast oranları WCAG formülüyle hesaplandı). Uygulanan mercekler: ponytail (en küçük işleyen değişiklik), mobil UI/UX mimarı (token, hiyerarşi, başparmak bölgesi, 48dp), android-ui/design + accessibility ilkeleri (web'e uyarlanmış hâli).

## Yönetici özeti

İskelet "çalışan MVP"nin ötesinde: otomatik Hicrî döngü, halkalı sayaç, manuel giriş, kalıcı kümülatif sayaçlar ve responsive düzen yerli yerinde. Buna rağmen **kalıcılık açısından kritik bir model sorunu**, **birincil eylemin ilk ekranda kaybolması** ve **tarih hassasiyeti kararı** gibi, görsel ciladan önce ele alınması gereken üç konu var. Geri kalanı ağırlıklı olarak P1/P2 seviyesinde iyileştirmeler.

| Boyut | Puan (/10) | Gerekçe (tek cümle) |
|---|---|---|
| Görsel hiyerarşi | 6 | Sayaç güçlü ama başlık yığını birincil eylemi aşağı itiyor |
| Erişilebilirlik | 7 | Temeller iyi; kısa ekranda 48px hedef ve devre-dışı düğme kontrastı geriliyor |
| İşlev derinliği | 4 | Takvim/geçmiş/streak için gereken günlük kayıt katmanı yok |
| Kalıcılık hazırlığı | 5 | Yıllık döngü var ama sayaçlar yıl kapsamlı değil (aşağıda P0-1) |

## Öncelik matrisi

| ID | Öneri | Öncelik | Efor | Etki |
|---|---|---|---|---|
| P0-1 | Sayaçları Hicrî yıl kapsamına al (yaşam boyu toplamı ayrıca koru) | **P0** | M | 1449'da oranların >%1000 sapmasını önler |
| P1-1 | Kompakt üst bar: başlık yığını → tek satır app-bar, sayaç ilk ekranda | **P1** | S-M | Birincil eylem görünürlüğü |
| P1-2 | Günlük kayıt katmanı (`dailyCounts`) — takvim/geçmiş/streak'in temeli | **P1** | M | Tüm tarih-bazlı özelliklerin ön şartı |
| P1-3 | PWA: manifest + service worker + ikonlar (kurulabilir/offline/tam ekran) | **P1** | M | Mobil his + çevrimdışı, mağazasız |
| P1-4 | İlerleme göstergesi etiket disiplini (yüzde + tamamlandı işareti) | **P1** | S | İki farklı paydanın karışmasını bitirir |
| P1-5 | Dışa/içe aktarım (JSON yedek) + tümünü sıfırla (ayrı, onaylı) | **P1** | S | Veri kaybına karşı sigorta |
| P2-1 | Ay renk temaları (Recep/Şaban/Ramazan vurgu token'ları) | P2 | S | Yön bulma + kimlik |
| P2-2 | Ayarlar: hedef kişiselleştirme (tur adedi), ses/titreşim anahtarları | P2 | M | Esneklik; varsayılan kaynaktaki 100 kalır |
| P2-3 | Takvim görünümü + geçmiş günler listesi (günlük kayıt üstüne) | P2 | L | "Bugün ne yaptım" sorusunun cevabı |
| P2-4 | Seri (streak) — tanım kararı sonrası | P2 | M | Motivasyon; günlük kayda bağımlı |
| P2-5 | Hatırlatma zamanlaması: uygulama içi akıllı metin → Capacitor yerel bildirim | P2 | M-L | Mobil fazda |
| P2-6 | Hicrî tarih hassasiyeti kararı (sabit 30'ar blok vs Umalqura) | **P1 karar** | S (karar) / M (kod) | Tarihlerin resmi takvimle uyumu |
| P3-1 | Karanlık tema, ilk açılış ipucu, tur tamamlama kutlaması | P3 | S-M | Cilâ |
| P3-2 | Her zikre Arapça metin (içerik onayı işi) | P3 | S (kod) + içerik | Anlam derinliği |

Efor: S < 1 gün, M 1-3 gün, L > 3 gün (kaba tahmin).

---

## A. Görsellik

### A.1 Sayaç hiyerarşisi: birincil eylem ilk ekranda kayboluyor — P1

**Kanıt:** Başlık altında 6 katman var: uygulama adı → yıl başlığı → "Recep · Şaban · Ramazan" → Tam ekran düğmesi → bağlam kartı (manuel modda ikinci satırda "Bugüne dön" düğmesiyle uzuyor) → ay çipleri → (Sayaç'ta) bugünün zikir çipleri. 912×670 yan ekranda sayaç halkasının üstü ~433px'ten başlıyor, altı sekme çubuğunun altına taşıyor; manuel giriş ve Geri al/Sıfırla katlanarak görünüyor. Kullanıcı sayaç için kaydırma yapmak zorunda — başparmak bölgesi (alt %40) ilkesiyle çelişiyor.

**Öneri:** Üstü tek satır app-bar'a indir: solda uygulama adı + yıl hapı, sağda tam-ekran ikonu (metin düğmesi satırı kaldır). Bağlam kartı tek satır bilgi satırı + kenarda küçük "Bugüne dön" metin düğmesi olsun. Ay çipleri ve bugünün zikir çipleri tek segmentli kontrolde birleşsin (önce ay, sonra dilim/ana zikir ayrımı ikinci satırda yalnız Recep'te kalsın). Hedef kabul kriteri: sayaç halkası ve tur hapı, 670px yükseklikte kaydırma yapmadan görünür.

**İlgili kod:** `App.tsx` header/context/month-row (satır 128-167), `index.css` `.short-height` bloğu (translate: yükseklik baskısı şu an yalnız sayaç çapına uygulanıyor).

### A.2 Masaüstü iki sütunun sol kolonu boş — P1 (A.1 ile birlikte)

**Kanıt:** ≥900px düzeninde sol kolonda yalnız zikir adı/anlamı/tarih var (~180px içerik), sağ kolonda sayaç + manuel giriş + düğmeler (~600px). Sol üst köşe bomboş, göz nereye bakacağını bilemiyor; sağ kolon da ekranın sağ kenarına yaslı duruyor.

**Öneri (iki seçenekten biri):**
1. Sol kolonu bilgi kartına çevir: zikir adı, anlamı, dönem aralığı, bu zikrin Çekilen/Toplam mini çubuğu, tur bilgisi, "döngünün kaçıncı günü / dilimin bitmesine kaç gün" gibi bağlam istatistikleri.
2. Ya da iki sütunu kaldırıp tek ortalanmış 720px sütunda kahraman sayaç + altında istatistik şeridi. (Ponytail eğilimi: 2. seçenek daha az kod.)

### A.3 Ay renk temaları yok — P2

**Kanıt:** Üç ay da aynı yeşil (`--primary`) ile gösteriliyor; aylar arası yön bulma yalnız metne dayanıyor. Mobil UI kuralı "tek vurgu"yu korurken ay kimliği için **ton** ayrımı yapılabilir.

**Öneri:** Ay başına yalnızca vurgu token'ı: Recep `#047857` (zümrüt), Şaban `#0f766e` (teal), Ramazan `#92400e`/`#b45309` (kehribar/koyu altın). Uygulama yerleri sınırlı: aktif ay çipi, bölüm başlığı kural çizgisi, mini çubuk dolgusu, "Bugün" rozeti. Sayaç halkası seçili ayın rengini alsın mı, karar sizde (öneri: evet — her aya girildiğinde his değişir, tamamlanma hissi oluşur). Renk tek başına bilgi taşımamalı: ay adı metni her yerde yazılı kalsın (mevcut davranış). Metin kontrastı için koyu tonlar yeterli (bkz. ölçümler).

### A.4 İlerleme göstergesi: iki farklı payda, etiketsiz çubuklar — P1

**Kanıt:** Halka tur içini ( /100 ), satır çubukları beklenen döngü toplamını ( /1.000 veya /3.000) gösteriyor; ikisi de aynı yeşil ve görsel dilde. Çubuklarda yüzde yazmıyor, tamamlanan satırda işaret yok. Kullanıcının İlerleme ekranını ayrıca "düzelttirmesi" bu karışıklıktan kaynaklandı.

**Öneri:** Her göstergede paydayı yazı olarak taşı: halkada "Bu tur", çubukta `%42` etiketi. Toplam hedefe ulaşan satıra `✓ Tamamlandı` rozeti. Halka dolduğunda (tur içi = 100) rengi altın tonuna dönsün + tur hapı "Tur tamamlandı ✓" zaten metin. Ekran okuyucu için halkaya `role="progressbar"` + `aria-valuenow` (veya görsel-gizli canlı metin); çubuklara `aria-hidden` yerine aynı değerin metni.

### A.5 Tipografi — P2

**İyi:** Sistem font yığını (perf + çevrimdışı için doğru), `tabular-nums` sayaç ve istatistiklerde var, başlık ölçeği `clamp()` ile akışkan.

**Eksikler:**
- Gövde `line-height` tanımsız (tarayıcı varsayılanı ~1.2); uzun anlam metinleri sıkışık. Token: gövde 1.5.
- Uzun büyük-harf zikir adları ("SUBHANALLAHÜL HAYYUM KAYYUM") dar ekranda 2-3 satıra kırılıyor; `text-wrap: balance` + başlıkta `clamp` üst sınırı iyi olur.
- Arapça yalnız arka plan filigranında var; zikirlerin Arapça metni (`Dhikr.arabic`) tohumda boş. İçerik onayı sonrası eklenirse tipografi: Arapça satır için ayrı font yığını (`'Noto Naskh Arabic', 'Traditional Arabic', serif` filigranda zaten var) ve `dir=rtl` düzeni hazır (`.arabic` sınıfı mevcut).
- Filigran yazı tipi cihaza göre değişiyor (her işletim sisteminin Arapça fontu farklı); kabul edilebilir ama marka tutarlılığı isterseniz tek bir woff2 alt küme gömmek gerekir (PWA fazında düşünülebilir, şu an gereksiz).

### A.6 Erişilebilirlik ve dokunma alanı

**Ölçülen kontrastlar (WCAG formülüyle hesaplandı):**

| Eşleşme | Oran | Durum |
|---|---|---|
| `--muted` / `--surface` | 5.12:1 | AA metin ✓ |
| `--muted` / `--surface-2` | 5.67:1 | AA metin ✓ |
| Beyaz / `--primary` (#14532d) | 9.11:1 | AAA ✓ |
| Beyaz / bağlam gradyanı açık ucu (#166534) | 7.13:1 | AAA ✓ |
| `--primary` / `--primary-soft` (tur hapı) | 8.30:1 | AAA ✓ |
| Hata metni (#b91c1c) / zemin | 5.75:1 | AA ✓ |
| `--primary-bright` / beyaz (grafik) | 3.24:1 | Grafik min. 3:1 ✓ (sınırda) |
| Çizgi token'ı (`--line`) / beyaz (çubuk yolu) | 1.34:1 | Zayıf — yolu koyulaştır |

**Bulgular:**
1. **Kısa ekranda çip yüksekliği 48px altına düşüyor:** `@media (max-height:760px)` içinde `.chip{min-height:40px}` var; 670px yükseklikte ölçülen çip yüksekliği **43px**. Öneri: kısaltma yalnız boşluklardan yapılsın, dokunma hedefi 48px kalsın (P1-1 ile birlikte).
2. **Devre dışı düğmeler silik:** `button:disabled{opacity:.45}` — 0 sayacında "Geri al/Sıfırla" ekran görüntüsünde zor okunuyor. Öneri: opaklık yerine metin rengini `--muted` yapıp %100 opak bırakmak; `aria-disabled` + tıklama koruması da düşünülebilir.
3. **Sayaç geri bildirimi:** Butonun `aria-label`'ı toplam sayıyı taşıyor ama tur tamamlanması gibi dönüm noktaları ayrıca duyurulmuyor. Öneri: görsel-gizli `aria-live="polite"` durum metni yalnız dönüm noktalarında (tur tamamlandı / manuel kayıt kaydedildi) güncellensin; her dokunuşta konuşmak gürültü olur.
4. **Bağlam kartı `aria-live`:** Tüm kart canlı bölgede; tarih değişiminde tüm metin + düğme birlikte okunabilir. Metin düğmesini canlı bölgenin dışına almak daha temiz olur.
5. **İyi taraflar (korunmalı):** `:focus-visible` halkası, `prefers-reduced-motion`, safe-area alt boşluğu, tüm kontroller gerçek `<button>`/`<input>`, aktif sekme göstergesi renkle sınırlı değil (metin + kalınlık + gösterge), ilerleme çubukları yanında sayılar yazıyor.

### A.7 Görsel gürültü ve kart yorgunluğu — P3

**Kanıt:** Arka planda aynı anda nokta deseni + iki radyal ışıma + filigran yazıları var; listede her satır ayrı gölgeli kart. Mobil UI kuralı: "her öğeyi kutuya hapsetme; önce boşluk ve tipografi." Öneri (ponytail): Nokta desenini sil (filigran tek başına yeterli), liste satırlarını ay başına tek yüzey + ince ayraçlarla topla, gölgeyi yalnız sayaç ve bağlam kartında bırak.

---

## B. İşlevsellik

### B.1 ⚠️ P0 — Sayaçlar yıl kapsamlı değil (kalıcılık hatası)

**Kanıt:** `StoreV2.counters` anahtarı yalnız `dhikrId` (`model.ts:42`, `storage.ts getCounter/setCounter`). Beklenen toplam ise her döngü için yeniden 1.000/3.000 (`expectedForDhikr`). 1449 döngüsüne geçildiğinde sayaçlar 1448'den gelen toplamları taşıyacak; örn. ana zikirde 3.000'e yakın bir sayaç "0 / 3.000" değil "2.850 / 3.000" ile başlayacak ve yıl ilerledikçe oran %100'ü kalıcı aşacak. Kalıcı uygulama hedefiyle çelişiyor.

**Öneri:** Sayaç anahtarını döngü kapsamına al: `counters[`${hijriYear}:${dhikrId}`]`. Yaşam boyu toplam, tüm yılların anahtarlarının toplamı olarak türetilir (İlerleme'de ayrıca "ömür boyu" satırı). Göç: mevcut V2 sayaçları 1448 anahtarına taşınır (kullanıcının verisi kaybolmaz). Kabul kriteri: Sahte tarihle 1449'un ilk günü testinde çekilen 0 başlar, yaşam boyu toplam korunur.

### B.2 P1 karar — Hicrî tarih hassasiyeti

Mevcut motor: 1448 çapası + Hicrî yıl uzunluğu (354/355) + her ay sabit 30 gün bloğu. Bu, kullanıcının verdiği 1448 listesiyle birebir doğru; ancak gerçek Hicrî aylar 29/30 gün çeker (Umalqura takvimi). Bazı yıllarda ay başlangıçları 1 gün kayabilir.

**Karar sizde:**
- **Seçenek A (mevcut düzen):** Sistem hep 30'ar günlük bloklar — dilimler her yıl tam 10/10/10, toplamlar sabit. Basit ve tutarlı; resmî takvimden 1 gün sapma olabilir.
- **Seçenek B (Umalqura):** `Intl.DateTimeFormat('tr-TR-u-ca-islamic-umalqura')` ile günün Hicrî karşılığı bulunur; dilim Hicrî gün numarasına göre seçilir. 29 günlük ayda son dilim 9 gün olur, toplamlar yıla göre değişir (900/1.000). Doğru takvim, daha karmaşık hedef hesabı.

Önerim: Dinî gün hassasiyeti önemliyse B; uygulamanın kendi ritmi (10'ar gün) esas ise A. Karar verilmeden kod değişmemeli.

### B.3 P1 temel — Günlük kayıt katmanı (takvim/geçmiş/streak için ön şart)

Mevcut V2 yalnız kümülatif toplam tutuyor; "hangi gün kaç çektim" bilgisi yok. Bu yüzden takvim görünümü, geçmiş günler listesi, seri ve kart üzerindeki akıllı hatırlatma metni **bugün üretilemez**. Öneri: Kümülatif sayaca dokunmadan yanına opsiyonel günlük kayıt eklemek:

```ts
daily?: Record<string, Record<string, number>> // tarih -> dhikrId -> o günün adedi
```

- Dokunuşta `counters` ile birlikte `daily[bugun][dhikrId] += 1`.
- Manuel girişte fark (`yeni - eski`) bugüne yazılır (negatif farkta günün kaydı 0'a clamp'lenir; kural dokümante edilir).
- Göç: V2 verisi geçmişe dönük doldurulamaz; kayıt bugünden başlar, UI bunu belli eder ("kayıtlar bugünden itibaren").

### B.4 Takvim görünümü ve geçmiş günler — P2 (B.3 sonrası)

90 günlük döngüyü Gregorian ay ızgaralarına bölmek yerine **döngü günü ızgarası** (1-90) daha okunaklı: ay gruplarıyla (Recep 1-30, Şaban 31-60, Ramazan 61-90), gün hücresinde tamamlanma yoğunluğu (nokta/renk kademesi), güne dokununca o günün zikir dökümü. Günlük hedef: Recep günleri 200 (dilim 100 + ana 100), diğerleri 100. Geçmiş günler listesi İlerleme sekmesine "Son 7 gün" bloğu olarak girer.

### B.5 Seri (streak) — P2 (B.3 sonrası, tanım kararı gerekli)

Tanım önerisi: "Döngüde art arda, o günün gerekli zikirleri hedefe ulaşmış gün sayısı." Recep'te iki zikir de mi şart, biri yeterli mi — karar gerekli. Gösterim: İlerleme'de "Seri: X gün" hapı; takvimde seri günleri vurgulu. Bugün henüz tamamlanmadıysa seri "bugünle birlikte" sayılmaz (yarım gün seriyi bozmuyor gösterimi net olmalı).

### B.6 Hedef kişiselleştirme — P2

Şu an tur adedi her yerde 100 (`turInfo` sabit 100; `Dhikr.defaultTarget` tohumda 100). Öneri: Ayarlar'da zikir başına opsiyonel hedef (33/100/250/özel) — `effectiveTarget(d)` merkezi fonksiyonu `expectedForDhikr`, halkayı ve manuel giriş üst sınırını besler. Varsayılan ve etiket: "Önerilen 100 (kaynak)". Toplam hedefleri (`Toplam 1.000`) bu değere göre yeniden türetilir; arayüzde sürpriz olmasın diye ay toplamı da aynı anda güncellenir.

### B.7 Ses / titreşim — P2

Web'de: `navigator.vibrate()` (Android Chrome'da var, iOS Safari'de yok) ve WebAudio ile varlıksız kısa "tık/bitti" sesi (dosya gerekmez, gesture ile çalınabilir). Öneri: Varsayılanı **kapalı** iki anahtar (Titreşim, Ses) — her dokunuşta değil, yalnız tur tamamlanmasında desen (örn. 40ms titreşim + yumuşak ton). Ayarlar B.6 ile aynı bölümde.

### B.8 Hatırlatma zamanlaması — P2 (mobil faz)

Bugünkü hâl: bağlam kartı statik metin; günün kısmi durumu (kümülatif tur ≠ bugünün adedi) bilinmediği için "kaldı" diyemiyor.
Aşamalar: (1) B.3 sonrası kart metni duruma göre değişir: "Bugün başlanmadı / 42/100 · 58 kaldı / Tamamlandı ✓". (2) Mobil fazda Capacitor yerel bildirimi: kullanıcı saati seçer (örn. sabah 09.00 dilim hatırlatma + isteğe bağlı akşam tamamlama bakışı), izin akışı, Android bildirim kanalı. Web'de açık-sekme `Notification` API'sının değeri düşük (sekme kapalıyken çalışmaz) — PWA kurulduktan sonra servis çalışanı bağlamında bile sunucusuz zamanlama yoktur; o yüzden web bildirimi öncelik listesinde yok.

### B.9 PWA / offline — P1

Mevcut durum: HTTPS (GitHub Pages) hazır ama `manifest` ve service worker yok; uygulama yalnız tarayıcı önbelleğine güveniyor. Öneri:
- `manifest.webmanifest`: ad, kısa ad, `display: standalone`, tema rengi (mevcut `#14532d`), ikonlar (192/512 PNG, maskable dahil — basit hilal/turkuaz geometrik ikon taslağı işi ayrıca gerekir).
- Küçük el yazısı service worker: uygulama kabuğu (hashed JS/CSS) precache + ağ-öncelikli HTML; sürüm adı build hash'inden türetilsin (eski sürümde takılmayı önlemek için `skipWaiting` + kullanıcıya "yeni sürüm" bildirimi yerine sessiz güncelleme— ponytail: en basit sürüm).
- Fayda: ana ekrana kurulum, tarayıcı çerçevesinden kurtulma (Fullscreen API'ye göre çok daha iyi "tam ekran" deneyimi), çevrimdışı açılış. Maliyet: ikon üretimi + SW bakım disiplini.

### B.10 Capacitor mobil fazına hazırlık — P2 (liste olarak hazır)

Hazır olanlar: `capacitor.config.ts` (appId taslak, `webDir: dist`), göreli `base: './'`, bağımlılıklar çekirdek+CLI, saklama `lib/storage.ts` altında izole (adaptör değişimi kolay).
Eksikler/sıra önerisi:
1. `cap add android` ile ilk iskelet + gerçek cihazda WebView testi (fontlar, `100dvh`, backdrop-filter davranışı).
2. Saklama adaptörü: `localStorage` yerine `@capacitor/preferences` (iOS WKWebView'de localStorage tahliyesi riski). Aynı arayüz (`loadStore/saveStore`) korunur.
3. `@capacitor/haptics` (B.7'nin mobil karşılığı), `@capacitor/local-notifications` (B.8), durum/simge/splash paketleri.
4. Android geri tuşu: şu an tarayıcı geçmişi yok, geri tuşu uygulamadan çıkarır. Öneri: `backButton` dinleyip önce Sayaç sekmesine dön, orada çıkış onayı.
5. Üst güvenli alan: `.app` üst dolgusu `env(safe-area-inset-top)` içermiyor (alt var); çentikli cihazda standalone/PWA'da başlık çentiğe girebilir. Tek satırlık düzeltme.

### B.11 Veri yedeği ve sıfırlama — P1

Durum: Veri yalnız `localStorage`'da; tarayıcı verisi temizlenince tüm sayaçlar gidiyor (bu incelemede de yaşandı). Öneri: Ayarlar'da "Veriyi dışa aktar" (JSON indir: sürüm + sayaçlar + seçimler), "İçe aktar" (dosya seçimi + aynı sanitize yolları), ve ayrı bir "Tüm verileri sıfırla" (tek zikir sıfırlamasından ayrı, çift onaylı). Ucuz ve kalıcılık hissini güçlendirir.

### B.12 Manuel giriş korumaları — P2

`saveManual` yalnız biçim denetliyor; yanlışlıkla 250 yerine 2500 yazmak veya istemeden azaltmak onaysız uygulanıyor. Öneri: Yeni değer mevcuttan küçükse veya beklenen toplamı aşıyorsa onay sor; girişin altında canlı önizleme ("Tur 3 · Bu tur 50/100 olur") göster. Üst sınır 999.999.999 keyfî — ya kaldır ya da gerekçesini yaz (öneri: kaldır, `Number.isSafeInteger` yeter).

### B.13 İçerik ve ilk kullanım — P3

- Zikirlerin Arapça metinleri tohumda yok (kaynak yalnız Türkçe okunuş verdi); eklenmesi içerik onayı gerektirir, kod tarafı hazır (`.arabic` düzeni var).
- İlk açılışta uygulama mantığını anlatan tek satır ipucu yalnız manuel giriş altında var. Geri kalanı sezgisel; istenirse ilk açılışta kapanabilir 3 satırlık karşılama kartı (yerel bayrak ile bir kez).

---

## C. Önerilen uygulama sırası (onayınız sonrası)

1. **Faz 0 — Kararlar:** P0-1 sayaç kapsamı, B.2 Hicrî hassasiyeti, B.5 streak tanımı.
2. **Faz 1 — Hızlı görsel düzeltmeler:** A.1 kompakt üst bar + A.6-1 çip 48px + A.6-2 devre-dışı kontrast + A.4 etiketler/çubuk yolu + A.7 nokta desenini kaldır. (Bağımlılık yok, yalnız CSS/küçük JSX.)
3. **Faz 2 — Veri temeli:** P0-1 döngü kapsamlı sayaçlar + B.3 günlük kayıt + B.11 yedekleme/sıfırlama + ayarlar modeli (B.6/B.7 anahtarları, varsayılanlar kapalı/sabit).
4. **Faz 3 — PWA:** manifest + ikonlar + service worker; kurulum ve çevrimdışı testi.
5. **Faz 4 — Tarih arayüzleri:** takvim + son 7 gün + streak (günlük kayıt üstüne).
6. **Faz 5 — Capacitor:** Android iskeleti, Preferences adaptörü, haptics, yerel bildirim, geri tuşu, üst safe-area.

## D. Bu incelemede dokunulmayanlar

Kod ve stil dosyalarına dokunulmadı, derleme yapılmadı. Canlı sürümde yalnız görüntüleme ve sekme geçişleri yapıldı; sayaçlara dokunulmadı. Kontrast oranları bu dokümanda hesaplanan değerlerdir; cihazlarda TalkBack/VoiceOver ile ekran okuyucu testi yapılmadı (mobil fazda gerçek cihazda doğrulanmalı).
