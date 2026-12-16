import type { Dhikr, MonthPeriod } from './model';

/**
 * Kaynak: docs/uc-aylar-tesbih-listesi.md (kullanici gorselinin birebir dokumu).
 * Zikir metinleri ve anlam parantezleri duzeltilmeden aynen korunur.
 * Her kayit gunluk 100 defadir; dilimler ayin 1-10 / 11-20 / 21-30 gunleridir.
 */
export const MONTH_PERIODS: MonthPeriod[] = [
  { id: 'recep', startDate: '2026-12-10', endDate: '2027-01-08', startLabel: '10.12.2026 PERŞEMBE' },
  { id: 'saban', startDate: '2027-01-09', endDate: '2027-02-07', startLabel: '09.01.2027 CUMARTESİ' },
  { id: 'ramazan', startDate: '2027-02-08', endDate: '2027-03-09', startLabel: '08.02.2027 PAZARTESİ' },
];

export const DHIKRS: Dhikr[] = [
  // Recep — ay boyunca her gun
  {
    id: 'recep-la-ilahe-illallah-ya-nuru',
    months: ['recep'],
    segment: 'all',
    periodStart: '2026-12-10',
    periodEnd: '2027-01-08',
    transliteration: 'LA İLAHE İLLALLAH YA NURU RECEP',
    note: 'RECEP AYINDA HERGÜN',
    defaultTarget: 100,
  },
  {
    id: 'recep-1-10-suphanallahul-hayyum-kayyum',
    months: ['recep'],
    segment: '1-10',
    periodStart: '2026-12-10',
    periodEnd: '2026-12-19',
    transliteration: 'SUBHANALLAHÜL HAYYUM KAYYUM',
    meaningTr: "Her türlü eksiklik, noksanlık olmayan, hayatta her şey O'nunla varolan (cc)",
    defaultTarget: 100,
  },
  {
    id: 'recep-11-20-subhanallahul-ehadis-samed',
    months: ['recep'],
    segment: '11-20',
    periodStart: '2026-12-20',
    periodEnd: '2026-12-29',
    transliteration: 'SÜBHANALLAHÜL EHADİS SAMED',
    meaningTr: "Her türlü eksiklikten uzak olan (cc). Her şey O'na muhtaçtır.",
    defaultTarget: 100,
  },
  {
    id: 'recep-21-30-subhanallahul-gafurur-rahim',
    months: ['recep'],
    segment: '21-30',
    periodStart: '2026-12-30',
    periodEnd: '2027-01-08',
    transliteration: 'SÜBHANALLAHÜL GAFURUR RAHİM',
    meaningTr: 'Her türlü eksiklikten noksan olan (cc) affedici ve merhametlidir.',
    defaultTarget: 100,
  },
  // Saban
  {
    id: 'saban-1-10-ya-latif-celle-senahu',
    months: ['saban'],
    segment: '1-10',
    periodStart: '2027-01-09',
    periodEnd: '2027-01-18',
    transliteration: 'YA LATİF CELLE SENAHÜ',
    meaningTr: 'Ey lütfedici yüce övgüler sanadır.',
    defaultTarget: 100,
  },
  {
    id: 'saban-11-20-ya-rezzak-celle-senahu',
    months: ['saban'],
    segment: '11-20',
    periodStart: '2027-01-19',
    periodEnd: '2027-01-28',
    transliteration: 'YA REZZAK CELLE SENAHÜ',
    meaningTr: 'Ey rızık verici',
    defaultTarget: 100,
  },
  {
    id: 'saban-21-30-ya-aziz-celle-senahu',
    months: ['saban'],
    segment: '21-30',
    periodStart: '2027-01-29',
    periodEnd: '2027-02-07',
    transliteration: 'YA AZİZ CELLE SENAHÜ',
    meaningTr: 'Ey yüceler yücesi',
    defaultTarget: 100,
  },
  // Ramazan (bitis: 2027-03-09)
  {
    id: 'ramazan-1-10-ya-erhamerrahimin',
    months: ['ramazan'],
    segment: '1-10',
    periodStart: '2027-02-08',
    periodEnd: '2027-02-17',
    transliteration: 'YA ERHAMERRAHİMİN',
    meaningTr: 'Ey merhametlilerin en merhametlisi',
    defaultTarget: 100,
  },
  {
    id: 'ramazan-11-20-ya-gaffarez-zunub',
    months: ['ramazan'],
    segment: '11-20',
    periodStart: '2027-02-18',
    periodEnd: '2027-02-27',
    transliteration: 'YA GAFFAREZ-ZÜNÜB',
    meaningTr: 'Ey günahları bağışlayan',
    defaultTarget: 100,
  },
  {
    id: 'ramazan-21-30-ya-atikarrikab',
    months: ['ramazan'],
    segment: '21-30',
    periodStart: '2027-02-28',
    periodEnd: '2027-03-09',
    transliteration: 'YA ATİKARRİKAB',
    meaningTr: 'Ey iyileri koruyan',
    defaultTarget: 100,
  },
];
