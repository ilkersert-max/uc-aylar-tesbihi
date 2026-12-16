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
  /** Gunluk hedef; kaynak: 100 DEFA. */
  defaultTarget: number;
}

/** Hedef tipi hazir; UI detaylar netlesince eklenecek. */
export interface Goal {
  id: string;
  dhikrId?: string; // bos ise ay geneli toplam hedefi
  monthId: MonthId;
  targetPerDay: number;
  startDate?: string; // YYYY-MM-DD (yerel)
  endDate?: string;
}

export interface StoreV1 {
  version: 1;
  /** tarih (YYYY-MM-DD yerel) -> dhikrId -> gunluk sayi */
  countsByDate: Record<string, Record<string, number>>;
  goals: Goal[];
  selected: { monthId: MonthId; dhikrId: string };
}
