import type { DaySegment, Dhikr, MonthPeriod } from '../data/model';
import { DHIKRS, MONTH_PERIODS } from '../data/seed';

export interface TodayContext {
  status: 'inside' | 'before' | 'after';
  month: MonthPeriod | null;
  dayInMonth: number | null; // 1-30
  segment: DaySegment | null; // '1-10' | '11-20' | '21-30'
  todaysDhikrs: Dhikr[]; // dilim zikri + Recep'te 'all' ana zikri
  nextMonth: MonthPeriod | null;
  daysUntilNext: number | null;
}

/** YYYY-MM-DD anahtarlari arasindaki gun farki (takvim gunu; saat dilimi kaymasiz). */
export function diffDays(fromKey: string, toKey: string): number {
  const parse = (k: string) => {
    const [y, m, d] = k.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((parse(toKey) - parse(fromKey)) / 86_400_000);
}

/** Bir zikrin donemi boyunca cekilmesi gereken toplam adet (gun sayisi x gunluk hedef). */
export function expectedForDhikr(d: Dhikr): number {
  return (diffDays(d.periodStart, d.periodEnd) + 1) * d.defaultTarget;
}

export function segmentForDay(dayInMonth: number): DaySegment {
  if (dayInMonth <= 10) return '1-10';
  if (dayInMonth <= 20) return '11-20';
  return '21-30';
}

/**
 * Bugunun ay/dilimini tarihten bulur.
 * Ornek: 2026-12-16 -> Recep, 7. gun, '1-10' dilimi (+ Recep ana zikri).
 */
export function resolveToday(dateKey: string): TodayContext {
  const month =
    MONTH_PERIODS.find((p) => dateKey >= p.startDate && dateKey <= p.endDate) ?? null;

  if (month) {
    const dayInMonth = diffDays(month.startDate, dateKey) + 1;
    const segment = segmentForDay(dayInMonth);
    const todaysDhikrs = DHIKRS.filter(
      (d) => d.months.includes(month.id) && (d.segment === segment || d.segment === 'all'),
    ).sort((a, b) => Number(a.segment === 'all') - Number(b.segment === 'all'));
    return { status: 'inside', month, dayInMonth, segment, todaysDhikrs, nextMonth: null, daysUntilNext: null };
  }

  const nextMonth = MONTH_PERIODS.find((p) => dateKey < p.startDate) ?? null;
  if (nextMonth) {
    return {
      status: 'before',
      month: null,
      dayInMonth: null,
      segment: null,
      todaysDhikrs: [],
      nextMonth,
      daysUntilNext: diffDays(dateKey, nextMonth.startDate),
    };
  }

  return { status: 'after', month: null, dayInMonth: null, segment: null, todaysDhikrs: [], nextMonth: null, daysUntilNext: null };
}
