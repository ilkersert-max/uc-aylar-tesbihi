# Üç Aylar Tesbih Listesi — Veri Kaynağı

> Kaynak: Kullanıcının gönderdiği görselin birebir dökümü. Anlam parantezlerindeki yazımlar düzeltilmeden aynen korunmuştur.
> Bu liste `src/data/seed.ts` veri modeline işlenmiştir: her ayın başlangıç tarihi, 10'ar günlük dilimler (1-10, 11-20, 21-30) ve günlük 100 defa sayısı.

## Birebir döküm

RECEP AYINDA OKUNACAK TESBİHLER (10.12.2026 PERŞEMBE)
- 100 DEFA: LA İLAHE İLLALLAH YA NURU RECEP (RECEP AYINDA HERGÜN)
- 100 DEFA 1-10 GÜN ARASI: SUBHANALLAHÜL HAYYUM KAYYUM (10.12.2026 Perşembe) — (Her türlü eksiklik, noksanlık olmayan, hayatta her şey O'nunla varolan (cc))
- 100 DEFA 11-20 GÜN ARASI: SÜBHANALLAHÜL EHADİS SAMED (20.12.2026 Pazar) — (Her türlü eksiklikten uzak olan (cc). Her şey O'na muhtaçtır.)
- 100 DEFA 21-30 GÜN ARASI: SÜBHANALLAHÜL GAFURUR RAHİM (30.12.2026 Çarşamba) — (Her türlü eksiklikten noksan olan (cc) affedici ve merhametlidir.)

ŞABAN AYINDA OKUNACAK OLAN TESBİHLER (09.01.2027 CUMARTESİ)
- 100 DEFA 1-10 GÜN ARASI: YA LATİF CELLE SENAHÜ (09.01.2027 Cumartesi) — (Ey lütfedici yüce övgüler sanadır.)
- 100 DEFA 11-20 GÜN ARASI: YA REZZAK CELLE SENAHÜ (19.01.2027 Salı) — (Ey rızık verici)
- 100 DEFA 21-30 GÜN ARASI: YA AZİZ CELLE SENAHÜ (29.01.2027 Cuma) — (Ey yüceler yücesi)

RAMAZAN AYINDA OKUNACAK OLAN TESBİHLER (08.02.2027 PAZARTESİ)
- 100 DEFA 1-10 GÜN ARASI: YA ERHAMERRAHİMİN (08.02.2027 Pazartesi) — (Ey merhametlilerin en merhametlisi)
- 100 DEFA 11-20 GÜN ARASI: YA GAFFAREZ-ZÜNÜB (18.02.2027 Perşembe) — (Ey günahları bağışlayan)
- 100 DEFA 21-30 GÜN ARASI: YA ATİKARRİKAB (28.02.2027 Pazar) — (Ey iyileri koruyan)
Bitiş: 09.03.2027

## Yapılandırılmış özet

Dilim tarih aralıkları, ay başlangıcından itibaren 10'ar gün olarak hesaplanır
(dilim başlangıcı = kaynakta parantezde verilen tarih; bitiş = başlangıç + 9 gün).

| Ay | Başlangıç | Dilim | Tarih aralığı | Günlük | Zikir |
|---|---|---|---|---|---|
| Recep | 10.12.2026 Perşembe | her gün (1-30) | 10.12.2026 – 08.01.2027 | 100 | LA İLAHE İLLALLAH YA NURU RECEP |
| Recep | 10.12.2026 Perşembe | 1-10 gün | 10.12.2026 – 19.12.2026 | 100 | SUBHANALLAHÜL HAYYUM KAYYUM |
| Recep | 10.12.2026 Perşembe | 11-20 gün | 20.12.2026 – 29.12.2026 | 100 | SÜBHANALLAHÜL EHADİS SAMED |
| Recep | 10.12.2026 Perşembe | 21-30 gün | 30.12.2026 – 08.01.2027 | 100 | SÜBHANALLAHÜL GAFURUR RAHİM |
| Şaban | 09.01.2027 Cumartesi | 1-10 gün | 09.01.2027 – 18.01.2027 | 100 | YA LATİF CELLE SENAHÜ |
| Şaban | 09.01.2027 Cumartesi | 11-20 gün | 19.01.2027 – 28.01.2027 | 100 | YA REZZAK CELLE SENAHÜ |
| Şaban | 09.01.2027 Cumartesi | 21-30 gün | 29.01.2027 – 07.02.2027 | 100 | YA AZİZ CELLE SENAHÜ |
| Ramazan | 08.02.2027 Pazartesi | 1-10 gün | 08.02.2027 – 17.02.2027 | 100 | YA ERHAMERRAHİMİN |
| Ramazan | 08.02.2027 Pazartesi | 11-20 gün | 18.02.2027 – 27.02.2027 | 100 | YA GAFFAREZ-ZÜNÜB |
| Ramazan | 08.02.2027 Pazartesi | 21-30 gün | 28.02.2027 – 09.03.2027 | 100 | YA ATİKARRİKAB |

Bitiş: 09.03.2027 (Ramazan 21-30 diliminin son günü)
