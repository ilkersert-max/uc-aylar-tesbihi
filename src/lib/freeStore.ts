import type { FreeCategory, FreeDhikr } from '../data/model';

/**
 * Genel zikirmatiğin deposu. Üç Aylar kaydından (uc-aylar-tesbihi:v2)
 * tamamen ayrı bir anahtarda durur; iki sayaç sistemi birbirine dokunmaz.
 * Mevcut Üç Aylar sayaçları bu dosyadan hiç okunmaz/yazılmaz/silinmez.
 */
const KEY = 'zikirmatik-genel:v1';

export interface FreeStore {
  version: 1;
  /** freeDhikrId -> o öğenin kümülatif sayacı (yalnız genel zikirmatik). */
  counters: Record<string, number>;
  /** Kullanıcının eklediği zikirler. */
  custom: FreeDhikr[];
  /** Listeden çıkarılan preset id'leri (sayaçları kayıtta kalır, geri yüklenebilir). */
  hiddenPresets: string[];
  /** Düzenlenen presetlerin üzerine yazdığı hâli (id aynı, sayaç sürekliliği korunur). */
  presetOverrides: Record<string, FreeDhikr>;
}

const CATEGORIES: FreeCategory[] = ['zikir', 'dua', 'esma'];

function sanitizeCount(n: unknown): number {
  return typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
}

function sanitizeTarget(n: unknown): number {
  const t = sanitizeCount(n);
  return t >= 1 ? t : 100;
}

function sanitizeDhikr(d: Partial<FreeDhikr>, source: FreeDhikr['source']): FreeDhikr | null {
  if (typeof d.id !== 'string') return null;
  if (typeof d.textTr !== 'string' || !d.textTr.trim()) return null;
  return {
    id: d.id,
    category: CATEGORIES.includes(d.category as FreeCategory) ? (d.category as FreeCategory) : 'zikir',
    textTr: d.textTr.trim().slice(0, 300),
    recitationTr:
      typeof d.recitationTr === 'string' && d.recitationTr.trim() ? d.recitationTr.trim().slice(0, 5000) : undefined,
    meaningTr: typeof d.meaningTr === 'string' && d.meaningTr.trim() ? d.meaningTr.trim().slice(0, 2000) : undefined,
    target: sanitizeTarget(d.target),
    source,
  };
}

function sanitizeCustom(raw: unknown): FreeDhikr[] {
  if (!Array.isArray(raw)) return [];
  const out: FreeDhikr[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const d = item as Partial<FreeDhikr>;
    if (!d.id?.startsWith('custom:')) continue;
    const clean = sanitizeDhikr(d, 'custom');
    if (clean) out.push(clean);
  }
  return out;
}

function sanitizeOverrides(raw: unknown): Record<string, FreeDhikr> {
  const out: Record<string, FreeDhikr> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [id, item] of Object.entries(raw as Record<string, unknown>)) {
    if (!id.startsWith('preset:') || !item || typeof item !== 'object') continue;
    const clean = sanitizeDhikr({ ...(item as Partial<FreeDhikr>), id }, 'preset');
    if (clean) out[id] = clean;
  }
  return out;
}

function sanitizeHidden(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((x): x is string => typeof x === 'string' && x.startsWith('preset:'));
}

export function loadFreeStore(): FreeStore {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<FreeStore>;
      if (parsed.version === 1 && parsed.counters && typeof parsed.counters === 'object') {
        const counters: Record<string, number> = {};
        for (const [id, n] of Object.entries(parsed.counters)) counters[id] = sanitizeCount(n);
        return {
          version: 1,
          counters,
          custom: sanitizeCustom(parsed.custom),
          hiddenPresets: sanitizeHidden(parsed.hiddenPresets),
          presetOverrides: sanitizeOverrides(parsed.presetOverrides),
        };
      }
    }
  } catch {
    // bozuk kayıt: boş başla (Üç Aylar kaydı bundan etkilenmez)
  }
  return { version: 1, counters: {}, custom: [], hiddenPresets: [], presetOverrides: {} };
}

export function saveFreeStore(store: FreeStore): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    // depolama dolu/engelli ise sayaç oturumda devam eder
  }
}

export function getFreeCounter(store: FreeStore, id: string): number {
  return store.counters[id] ?? 0;
}

export function setFreeCounter(store: FreeStore, id: string, value: number): FreeStore {
  return { ...store, counters: { ...store.counters, [id]: sanitizeCount(value) } };
}

export function bumpFreeCounter(store: FreeStore, id: string, delta: 1 | -1): FreeStore {
  return setFreeCounter(store, id, getFreeCounter(store, id) + delta);
}

export function upsertCustom(store: FreeStore, item: FreeDhikr): FreeStore {
  const i = store.custom.findIndex((d) => d.id === item.id);
  const custom = i >= 0 ? store.custom.map((d) => (d.id === item.id ? item : d)) : [...store.custom, item];
  return { ...store, custom };
}

/** Preseti listeden çıkarır (gizler); sayacı ve düzenlemesi saklanır, geri yüklenebilir. */
export function hidePreset(store: FreeStore, id: string): FreeStore {
  if (store.hiddenPresets.includes(id)) return store;
  return { ...store, hiddenPresets: [...store.hiddenPresets, id] };
}

export function restorePreset(store: FreeStore, id: string): FreeStore {
  return { ...store, hiddenPresets: store.hiddenPresets.filter((x) => x !== id) };
}

export function upsertPresetOverride(store: FreeStore, item: FreeDhikr): FreeStore {
  return {
    ...store,
    presetOverrides: { ...store.presetOverrides, [item.id]: item },
    hiddenPresets: store.hiddenPresets.filter((x) => x !== item.id),
  };
}

/** Presetleri varsayılana döndürür: gizlemeler ve düzenlemeler kalkar; sayaçlara dokunulmaz. */
export function resetPresets(store: FreeStore): FreeStore {
  return { ...store, hiddenPresets: [], presetOverrides: {} };
}

/** Öğeyi listeden çıkarır; sayacı kayıtta bırakır (sayaç hiçbir zaman silinmez). */
export function removeCustom(store: FreeStore, id: string): FreeStore {
  return { ...store, custom: store.custom.filter((d) => d.id !== id) };
}

/** Sıfırlama güvenlik onayı: kullanıcı "sıfırla" veya "evet" yazmalıdır. */
export function isResetConfirmed(text: string): boolean {
  const t = text.trim().toLocaleLowerCase('tr-TR');
  return t === 'sıfırla' || t === 'evet';
}

export interface FreeTurInfo {
  tur: number;
  turIci: number;
  completedTurs: number;
  remaining: number;
  percent: number;
}

/** Kümülatif toplamdan, verilen hedefe göre tur bilgisi türetir. */
export function turInfoFor(total: number, target: number): FreeTurInfo {
  const n = sanitizeCount(total);
  const t = sanitizeTarget(target);
  if (n === 0) return { tur: 1, turIci: 0, completedTurs: 0, remaining: t, percent: 0 };
  const turIci = n % t === 0 ? t : n % t;
  return {
    tur: Math.ceil(n / t),
    turIci,
    completedTurs: Math.floor(n / t),
    remaining: t - turIci,
    percent: Math.round((turIci / t) * 100),
  };
}
