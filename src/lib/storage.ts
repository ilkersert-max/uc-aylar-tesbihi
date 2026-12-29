import type { MonthId, StoreV2 } from '../data/model';
import { DHIKRS } from '../data/seed';
import { resolveToday } from './period';

const KEY_V2 = 'uc-aylar-tesbihi:v2';
const KEY_V1 = 'uc-aylar-tesbihi:v1';
/** Sayaçların JSON yedeği: ana kayıt kaybolursa/bozulursa buradan onarılır. */
const KEY_BAK = 'uc-aylar-tesbihi:v2:yedek';

export function todayKey(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function defaultSelected(): StoreV2['selected'] {
  const first = resolveToday(todayKey()).todaysDhikrs[0] ?? DHIKRS[0];
  return { monthId: first.months[0], dhikrId: first.id };
}

function validSelected(raw: unknown): StoreV2['selected'] | null {
  if (!raw || typeof raw !== 'object') return null;
  const { monthId, dhikrId } = raw as { monthId?: unknown; dhikrId?: unknown };
  const dhikr = DHIKRS.find((d) => d.id === dhikrId);
  if (!dhikr || typeof monthId !== 'string' || !dhikr.months.includes(monthId as MonthId)) return null;
  return { monthId: monthId as MonthId, dhikrId: dhikr.id };
}

function sanitizeCount(n: unknown): number {
  return typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
}

function sanitizeCounters(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [id, n] of Object.entries(raw as Record<string, unknown>)) out[id] = sanitizeCount(n);
  return out;
}

/** V1 (tarih bazli) kayitlarini zikir basina toplama cevirir; hicbir sayi kaybolmaz. */
export function migrateV1Counts(
  countsByDate: Record<string, Record<string, number>>,
): Record<string, number> {
  const counters: Record<string, number> = {};
  for (const day of Object.values(countsByDate ?? {})) {
    if (!day || typeof day !== 'object') continue;
    for (const [id, n] of Object.entries(day)) counters[id] = (counters[id] ?? 0) + sanitizeCount(n);
  }
  return counters;
}

function defaultStore(): StoreV2 {
  return { version: 2, counters: {}, selected: defaultSelected() };
}

function parseV2(raw: string | null): StoreV2 | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as StoreV2;
    if (parsed.version === 2 && parsed.counters && typeof parsed.counters === 'object') {
      return {
        version: 2,
        counters: sanitizeCounters(parsed.counters),
        selected: validSelected(parsed.selected) ?? defaultSelected(),
        autoFollow: parsed.autoFollow === false ? false : undefined,
      };
    }
  } catch {
    // bozuk kayit: null doner, sonraki kaynaga dusulur
  }
  return null;
}

export function loadStore(): StoreV2 {
  const fromV2 = parseV2(localStorage.getItem(KEY_V2));
  if (fromV2) return fromV2;

  // Ana kayit yok/bozuk: JSON yedekten onar (ilk giriste de yedek yazilir, saveStore'a bakin)
  const fromBackup = parseV2(localStorage.getItem(KEY_BAK));
  if (fromBackup) {
    saveStore(fromBackup);
    return fromBackup;
  }

  try {
    const rawV1 = localStorage.getItem(KEY_V1);
    if (rawV1) {
      const parsed = JSON.parse(rawV1) as { countsByDate?: Record<string, Record<string, number>>; selected?: unknown };
      if (parsed.countsByDate && typeof parsed.countsByDate === 'object') {
        const migrated: StoreV2 = {
          version: 2,
          counters: migrateV1Counts(parsed.countsByDate),
          selected: validSelected(parsed.selected) ?? defaultSelected(),
        };
        saveStore(migrated); // V1 anahtari yedek olarak silinmez, yok sayilir
        return migrated;
      }
    }
  } catch {
    // bozuk V1 kaydi da varsayilana dusulur
  }

  return defaultStore();
}

export function saveStore(store: StoreV2): void {
  try {
    localStorage.setItem(KEY_V2, JSON.stringify(store));
  } catch {
    // shortcut: depolama dolu/engelli ise sayac oturumda devam eder, veri kalici olmaz
  }
  try {
    // JSON yedegi: yalniz dolu sayaç varken guncellenir; bos kayit iyi yedegi ezemez
    if (Object.values(store.counters).some((n) => n > 0)) {
      localStorage.setItem(KEY_BAK, JSON.stringify(store));
    }
  } catch {
    // yedek yazilamazsa ana kayit yine de gecerlidir
  }
}

/** Tum sayaclari tek JSON dosyasi olarak dondurur (indirilebilir yedek). */
export function serializeBackup(store: StoreV2): string {
  return JSON.stringify(
    { app: 'uc-aylar-tesbihi', version: 2, exportedAt: new Date().toISOString(), store },
    null,
    2,
  );
}

/** Indirilen yedek JSON'ini StoreV2'ye cevirir; gecersizse null. Sayaclar oldugu gibi korunur. */
export function parseBackup(json: string): StoreV2 | null {
  try {
    const parsed = JSON.parse(json) as { store?: unknown };
    const raw: unknown = parsed && typeof parsed === 'object' && 'store' in parsed ? parsed.store : parsed;
    if (!raw || typeof raw !== 'object') return null;
    const s = raw as StoreV2;
    if (s.version !== 2 || !s.counters || typeof s.counters !== 'object') return null;
    return {
      version: 2,
      counters: sanitizeCounters(s.counters),
      selected: validSelected(s.selected) ?? defaultSelected(),
      autoFollow: s.autoFollow === false ? false : undefined,
    };
  } catch {
    return null;
  }
}

export function getCounter(store: StoreV2, dhikrId: string): number {
  return store.counters[dhikrId] ?? 0;
}

/** +1/-1 ile kumulatif sayaci gunceller; yeni Store dondurur. */
export function bumpCounter(store: StoreV2, dhikrId: string, delta: 1 | -1): StoreV2 {
  return setCounter(store, dhikrId, getCounter(store, dhikrId) + delta);
}

/** Sayaci tam degere ceker (manuel giris ve sifirlama buradan gecer). */
export function setCounter(store: StoreV2, dhikrId: string, value: number): StoreV2 {
  const v = sanitizeCount(value);
  return { ...store, counters: { ...store.counters, [dhikrId]: v } };
}

export interface TurInfo {
  tur: number;
  turIci: number;
  completedTurs: number;
  remaining: number;
  percent: number;
}

/** Kumulatif toplamdan tur bilgisini turetir (100'luk turlar). */
export function turInfo(total: number): TurInfo {
  const n = sanitizeCount(total);
  if (n === 0) return { tur: 1, turIci: 0, completedTurs: 0, remaining: 100, percent: 0 };
  const turIci = n % 100 === 0 ? 100 : n % 100;
  return {
    tur: Math.ceil(n / 100),
    turIci,
    completedTurs: Math.floor(n / 100),
    remaining: 100 - turIci,
    percent: turIci,
  };
}

export function totalCounters(store: StoreV2): number {
  return DHIKRS.reduce((a, d) => a + getCounter(store, d.id), 0);
}

export function monthTotal(store: StoreV2, monthId: MonthId): number {
  return DHIKRS.filter((d) => d.months.includes(monthId)).reduce(
    (a, d) => a + getCounter(store, d.id),
    0,
  );
}
