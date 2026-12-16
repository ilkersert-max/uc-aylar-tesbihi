# Üç Aylar Tesbihi

Recep, Şaban ve Ramazan için tesbih / zikir sayacı. Önce web sürümü; Capacitor ile iOS/Android paketleme yolu açık.
Plan ve veri modeli: [`docs/PLAN.md`](docs/PLAN.md)

> **Durum:** İlk iskelet (çalışır sayaç + zikir/genel ilerleme ekranları). Kesin tesbih listesi, ay başlangıçları (Recep 10.12.2026, Şaban 09.01.2027, Ramazan 08.02.2027), 10'ar günlük dilimler ve günlük 100 hedefi [`docs/uc-aylar-tesbih-listesi.md`](docs/uc-aylar-tesbih-listesi.md) kaynağından `src/data/seed.ts`'ye işlendi.

## Geliştirme

```powershell
npm.cmd install
npm.cmd run dev      # tarayıcıda aç (http://localhost:5173)
npm.cmd run build    # dist/ üretir (Capacitor bunu paketler)
```

`npm.ps1` yürütme ilkesi engeline takılırsa `npm.cmd` kullanın.

## Mobil (detaylar netleşince)

```powershell
npm.cmd run build
npx.cmd cap add android
npx.cmd cap sync
```

## Notlar

- Veri yalnızca cihazın `localStorage`'ında tutulur; hesap, sunucu ve sır (secret) yoktur. `.env*` dosyaları repoya girmez (bkz. `.gitignore`).
- Bağımlılıklar bilinçli en azda tutuldu: React + Vite + Capacitor çekirdek/CLI.
