import type { DaySegment, Dhikr, MonthPeriod } from '../data/model';
import { DHIKRS, MONTH_PERIODS } from '../data/seed';

export interface TodayContext {
  status: 'inside' | 'before';
  /** Baslikta gosterilen dongu: icindeyse o yil, disindaysa gelecek yil. */
  cycle: ThreeMonthsCycle;
  month: MonthPeriod | null;
  dayInMonth: number | null; // ay icinde 1-30
  segment: DaySegment | null; // '1-10' | '11-20' | '21-30'
  todaysDhikrs: Dhikr[]; // dilim zikri + Recep'te 'all' ana zikri
  nextMonth: MonthPeriod | null;
  daysUntilNext: number | null;
}

export interface ThreeMonthsCycle {
  hijriYear: number;
  recepStart: string; // YYYY-MM-DD
  endDate: string; // Ramazan'in son gunu
  months: MonthPeriod[];
}

/** YYYY-MM-DD anahtarlari arasindaki gun farki (takvim gunu; saat dilimi kaymasiz). */
export function diffDays(fromKey: string, toKey: string): number {
  const parse = (k: string) => {
    const [y, m, d] = k.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((parse(toKey) - parse(fromKey)) / 86_400_000);
}

export function addDaysKey(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const p = (n: number) => String(n).padStart(2, '0');
  return `${dt.getUTCFullYear()}-${p(dt.getUTCMonth() + 1)}-${p(dt.getUTCDate())}`;
}

function startLabel(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const weekday = new Intl.DateTimeFormat('tr-TR', { weekday: 'long', timeZone: 'UTC' })
    .format(new Date(Date.UTC(y, m - 1, d, 12)))
    .toLocaleUpperCase('tr-TR');
  return `${iso.split('-').reverse().join('.')} ${weekday}`;
}

/** Bir zikrin donemi boyunca cekilmesi gereken toplam adet (gun sayisi x gunluk hedef). */
export function expectedForDhikr(d: Dhikr): number {
  return (diffDays(d.periodStart, d.periodEnd) + 1) * d.defaultTarget;
}

export interface MoonPhase {
  fraction: number; // 0=yeni ay, .5=dolunay, 1=yeni ay
  illumination: number; // 0-1
  waxing: boolean;
  path: string; // SVG yolu (viewBox 40)
}

/** Verilen takvim gunundeki ay evresi (sinodik yaklasim; bilinen yeni ay capasindan). */
export function moonPhase(dateKey: string): MoonPhase {
  const synodic = 29.530588853;
  const days = diffDays('2000-01-06', dateKey);
  const fraction = (((days / synodic) % 1) + 1) % 1;
  const illumination = (1 - Math.cos(2 * Math.PI * fraction)) / 2;
  const waxing = fraction <= 0.5;
  const rx = Math.max(0.01, Math.abs(18 * Math.cos(2 * Math.PI * fraction)));
  // Aydinlik bolge: sabit yarim (limb) + terminator elipsi.
  const path = waxing
    ? `M20,2 A18,18 0 0 1 20,38 A${rx.toFixed(2)},18 0 0 ${fraction < 0.25 ? 0 : 1} 20,2 Z`
    : `M20,2 A18,18 0 0 0 20,38 A${rx.toFixed(2)},18 0 0 ${fraction < 0.75 ? 0 : 1} 20,2 Z`;
  return { fraction, illumination, waxing, path };
}

export function segmentForDay(dayInMonth: number): DaySegment {
  if (dayInMonth <= 10) return '1-10';
  if (dayInMonth <= 20) return '11-20';
  return '21-30';
}

// ---- Kalici yillik dongu -------------------------------------------------
// Capa: kaynak listedeki 1448 dongusu (Recep 1 = 10.12.2026, seed.ts).
// Her Hicri yil 354 gun; 30 yillik dongude artik yillar 355 gundur.
// Kullanicinin sistemi her ayi 30 gunluk blok sayar (1-10/11-20/21-30),
// bu yuzden ay baslangiclari Recep'ten +30/+60 gun ilerler; yillar arasi
// kayma Hicri yil uzunluguyla hesaplanir, tarih hicbir zaman elle yazilmaz.
const ANCHOR_HIJRI_YEAR = 1448;
const ANCHOR_RECEP_START = MONTH_PERIODS[0].startDate; // 2026-12-10

export function hijriYearLength(hijriYear: number): number {
  return ((11 * hijriYear + 14) % 30) < 11 ? 355 : 354;
}

export function cycleForHijriYear(hijriYear: number): ThreeMonthsCycle {
  let offset = 0;
  if (hijriYear >= ANCHOR_HIJRI_YEAR) {
    for (let y = ANCHOR_HIJRI_YEAR; y < hijriYear; y++) offset += hijriYearLength(y);
  } else {
    for (let y = hijriYear; y < ANCHOR_HIJRI_YEAR; y++) offset -= hijriYearLength(y);
  }
  const recepStart = addDaysKey(ANCHOR_RECEP_START, offset);
  const sabanStart = addDaysKey(recepStart, 30);
  const ramazanStart = addDaysKey(recepStart, 60);
  const mk = (id: MonthPeriod['id'], start: string): MonthPeriod => ({
    id,
    startDate: start,
    endDate: addDaysKey(start, 29),
    startLabel: startLabel(start),
  });
  return {
    hijriYear,
    recepStart,
    endDate: addDaysKey(recepStart, 89),
    months: [mk('recep', recepStart), mk('saban', sabanStart), mk('ramazan', ramazanStart)],
  };
}

/** Bir zikrin verilen dongu yilindaki tarih araligi. */
export function dhikrCyclePeriod(d: Dhikr, cycle: ThreeMonthsCycle): { startDate: string; endDate: string } {
  const month = cycle.months.find((m) => m.id === d.months[0]) ?? cycle.months[0];
  const offset = d.segment === '11-20' ? 10 : d.segment === '21-30' ? 20 : 0;
  const startDate = addDaysKey(month.startDate, offset);
  return { startDate, endDate: addDaysKey(startDate, d.segment === 'all' ? 29 : 9) };
}

/**
 * Bugunun ay/dilimini Hicri donguden bulur.
 * Ornek: 2026-12-16 -> 1448 dongusu, Recep 7. gun, '1-10' dilimi (+ ana zikir).
 */
export function resolveToday(dateKey: string): TodayContext {
  let year = ANCHOR_HIJRI_YEAR + Math.floor(diffDays(ANCHOR_RECEP_START, dateKey) / 354);
  let cycle = cycleForHijriYear(year);
  while (dateKey < cycle.recepStart) {
    year -= 1;
    cycle = cycleForHijriYear(year);
  }
  while (dateKey > cycle.endDate) {
    year += 1;
    cycle = cycleForHijriYear(year);
  }

  if (dateKey >= cycle.recepStart && dateKey <= cycle.endDate) {
    const cycleDay = diffDays(cycle.recepStart, dateKey) + 1; // 1-90
    const month = cycle.months[Math.floor((cycleDay - 1) / 30)];
    const dayInMonth = ((cycleDay - 1) % 30) + 1;
    const segment = segmentForDay(dayInMonth);
    const todaysDhikrs = DHIKRS.filter(
      (d) => d.months.includes(month.id) && (d.segment === segment || d.segment === 'all'),
    ).sort((a, b) => Number(a.segment === 'all') - Number(b.segment === 'all'));
    return { status: 'inside', cycle, month, dayInMonth, segment, todaysDhikrs, nextMonth: null, daysUntilNext: null };
  }

  return {
    status: 'before',
    cycle,
    month: null,
    dayInMonth: null,
    segment: null,
    todaysDhikrs: [],
    nextMonth: cycle.months[0],
    daysUntilNext: diffDays(dateKey, cycle.recepStart),
  };
}
