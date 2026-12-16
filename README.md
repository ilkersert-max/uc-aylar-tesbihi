# Üç Aylar Tesbihi

Recep, Şaban ve Ramazan için tesbih / zikir sayacı. Önce web sürümü; Capacitor ile iOS/Android paketleme yolu açık.
Plan ve veri modeli: [`docs/PLAN.md`](docs/PLAN.md)

> **Durum:** İlk iskelet (çalışır sayaç + zikir/genel ilerleme ekranları). Zikir içerikleri ve hedefler **taslaktır**, kesin liste kullanıcı detaylarıyla netleşecek.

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
