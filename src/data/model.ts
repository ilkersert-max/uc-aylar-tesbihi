export type MonthId = 'recep' | 'saban' | 'ramazan';

export const MONTH_LABELS: Record<MonthId, string> = {
  recep: 'Recep',
  saban: 'Şaban',
  ramazan: 'Ramazan',
};

export interface Dhikr {
  id: string;
  months: MonthId[];
  arabic?: string;
  transliteration: string;
  meaningTr?: string;
  /** Tur basina varsayilan hedef — TASLAK, kullanici onayi bekliyor. */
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
