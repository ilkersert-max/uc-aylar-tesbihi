import type { StoreV1 } from '../data/model';
import { DHIKRS } from '../data/seed';

const KEY = 'uc-aylar-tesbihi:v1';

export function todayKey(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function defaultStore(): StoreV1 {
  return {
    version: 1,
    countsByDate: {},
    goals: [],
    selected: { monthId: 'recep', dhikrId: DHIKRS[0].id },
  };
}

export function loadStore(): StoreV1 {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultStore();
    const parsed = JSON.parse(raw) as StoreV1;
    if (parsed.version !== 1 || typeof parsed.countsByDate !== 'object') {
      return defaultStore();
    }
    return { ...defaultStore(), ...parsed, goals: parsed.goals ?? [] };
  } catch {
    return defaultStore();
  }
}

export function saveStore(store: StoreV1): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    // shortcut: depolama dolu/engelli ise sayac oturumda devam eder, veri kalici olmaz
  }
}

/** Bugunku sayiyi gunceller; yeni Store dondurur (React state uyumlu). */
export function bump(store: StoreV1, dhikrId: string, delta: 1 | -1): StoreV1 {
  const day = todayKey();
  const today = { ...(store.countsByDate[day] ?? {}) };
  today[dhikrId] = Math.max(0, (today[dhikrId] ?? 0) + delta);
  return { ...store, countsByDate: { ...store.countsByDate, [day]: today } };
}

export function todayCount(store: StoreV1, dhikrId: string): number {
  return store.countsByDate[todayKey()]?.[dhikrId] ?? 0;
}

export function todayTotal(store: StoreV1): number {
  return Object.values(store.countsByDate[todayKey()] ?? {}).reduce((a, b) => a + b, 0);
}
