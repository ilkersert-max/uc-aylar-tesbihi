export type MonthId = 'recep' | 'saban' | 'ramazan';

export const MONTH_LABELS: Record<MonthId, string> = {
  recep: 'Recep',
  saban: 'Şaban',
  ramazan: 'Ramazan',
};

/** 10'ar gunluk dilim; 'all' = ay boyunca her gun (Recep ana tesbihi). */
export type DaySegment = 'all' | '1-10' | '11-20' | '21-30';

export interface MonthPeriod {
  id: MonthId;
  startDate: string; // YYYY-MM-DD (yerel); ayin 1. gunu
  endDate: string; // YYYY-MM-DD; startDate + 29 gun (30. gun)
  /** Kaynaktaki bicim: orn. "10.12.2026 PERŞEMBE" */
  startLabel: string;
}

export interface Dhikr {
  id: string;
  months: MonthId[];
  segment: DaySegment;
  /** Dilimin ilk gunu, YYYY-MM-DD. 'all' ise ayin baslangici. */
  periodStart: string;
  /** Dilimin son gunu, YYYY-MM-DD (periodStart + 9 gun; 'all' ise ayin sonu). */
  periodEnd: string;
  arabic?: string;
  /** Kaynaktaki bicim korunur (orn. buyuk harfli okunus). */
  transliteration: string;
  /** Anlam parantezindeki metin, duzeltilmeden aynen. */
  meaningTr?: string;
  /** Orn. "(RECEP AYINDA HERGÜN)" notundaki metin. */
  note?: string;
  /** Tur adedi; kaynak: 100 DEFA. Sayac kumulatiftir, gunluk sifirlanmaz. */
  defaultTarget: number;
}

export type FreeCategory = 'zikir' | 'dua' | 'esma';

/**
 * Genel zikirmatik öğesi. Üç Aylar Dhikr'ından tamamen ayrıdır:
 * ay/dilim/tarih bağı yoktur, kendi sayacı kendi hedefiyle çalışır.
 */
export interface FreeDhikr {
  id: string;
  category: FreeCategory;
  /** Türkçe okunuş (kaynaktaki biçim korunur). */
  textTr: string;
  /** Tam Türkçe okunuş metni (sûreler gibi uzun metinlerde; örn. İnşirah). */
  recitationTr?: string;
  meaningTr?: string;
  /** Tur adedi (33/99/100/500/1000 veya özel). */
  target: number;
  source: 'preset' | 'custom';
}

export interface StoreV2 {
  version: 2;
  /** dhikrId -> o zikrin kumulatif sayac toplami (gun sonunda sifirlanmaz). */
  counters: Record<string, number>;
  selected: { monthId: MonthId; dhikrId: string };
  /** true/undefined: secim tarihten turetilir; false: manuel secim korunur. */
  autoFollow?: boolean;
}
