import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import type { FreeCategory, FreeDhikr } from './data/model';
import { ESMA_PRESETS, PRESET_DHIKRS } from './data/presets';
import {
  bumpFreeCounter,
  getFreeCounter,
  hidePreset,
  isResetConfirmed,
  loadFreeStore,
  removeCustom,
  resetPresets,
  restorePreset,
  saveFreeStore,
  setFreeCounter,
  turInfoFor,
  upsertCustom,
  upsertPresetOverride,
  type FreeStore,
} from './lib/freeStore';

const CATEGORY_LABELS: Record<FreeCategory, string> = { zikir: 'Zikir', dua: 'Dua', esma: 'Esma' };
const TARGET_PRESETS = [33, 99, 100, 500, 1000];

type Filter = 'all' | 'most' | 'custom' | 'hidden' | FreeCategory;

const fmt = (n: number) => n.toLocaleString('tr-TR');
const norm = (s: string) => s.toLocaleLowerCase('tr-TR');

/** Arama katlama: â/î/û/ş/ğ gibi işaretleri sadeleştirir ("insirah" = "inşirah"). */
const searchFold = (s: string) =>
  norm(s)
    .replace(/[â]/g, 'a')
    .replace(/[îı]/g, 'i')
    .replace(/[û]/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');

/** İsim eşleştirme anahtarı: "İnşirah", "İnşirah Sûresi", "Ya Rahman" gibi yazımlar eşleşir. */
const nameKey = (s: string) =>
  searchFold(s)
    .replace(/['’`]/g, '')
    .replace(/\(.*?\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\s+(suresi|surasi)$/, '')
    .replace(/^(ya)\s+/, '')
    .replace(/[^a-z0-9]/g, '');

export default function Zikirmatik() {
  const [store, setStore] = useState<FreeStore>(loadFreeStore);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [manual, setManual] = useState('');
  const [manualError, setManualError] = useState('');
  const [resetArmed, setResetArmed] = useState(false);
  const [resetText, setResetText] = useState('');

  // Ekleme / düzenleme formu
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fText, setFText] = useState('');
  const [fMeaning, setFMeaning] = useState('');
  const [fCategory, setFCategory] = useState<FreeCategory>('zikir');
  const [fTargetSel, setFTargetSel] = useState('100');
  const [fCustomTarget, setFCustomTarget] = useState('');
  const [fError, setFError] = useState('');

  useEffect(() => saveFreeStore(store), [store]);

  const presetItems = useMemo(
    () => [...PRESET_DHIKRS, ...ESMA_PRESETS].map((d) => store.presetOverrides[d.id] ?? d),
    [store.presetOverrides],
  );
  const items = useMemo(() => {
    const visiblePresets = presetItems.filter((d) => !store.hiddenPresets.includes(d.id));
    // Aynı isimli preset kopyası varsa eksik okunuş/meali ondan tamamlar
    // (örn. Benimkiler'deki İnşirah ile Tümü'ndeki İnşirah içerikçe aynı görünür).
    const syncedCustom = store.custom.map((d) => {
      const m = presetItems.find((p) => nameKey(p.textTr) === nameKey(d.textTr));
      if (!m) return d;
      return {
        ...d,
        recitationTr: d.recitationTr ?? m.recitationTr,
        meaningTr: d.meaningTr ?? m.meaningTr,
      };
    });
    return [...syncedCustom, ...visiblePresets];
  }, [presetItems, store.custom, store.hiddenPresets]);
  const hiddenItems = useMemo(
    () => presetItems.filter((d) => store.hiddenPresets.includes(d.id)),
    [presetItems, store.hiddenPresets],
  );
  const freeTotal = useMemo(
    () => Object.values(store.counters).reduce((a, n) => a + n, 0),
    [store.counters],
  );
  const selected = items.find((d) => d.id === selectedId) ?? null;

  const findPresetByName = (input: string): FreeDhikr | undefined => {
    const k = nameKey(input);
    if (!k) return undefined;
    return presetItems.find((d) => nameKey(d.textTr) === k);
  };

  useEffect(() => {
    setManual('');
    setManualError('');
    setResetArmed(false);
    setResetText('');
  }, [selectedId]);

  const visible = useMemo(() => {
    const q = searchFold(query.trim());
    const matches = (d: FreeDhikr) =>
      !q ||
      searchFold(d.textTr).includes(q) ||
      searchFold(d.meaningTr ?? '').includes(q) ||
      searchFold(d.recitationTr ?? '').includes(q);
    if (filter === 'hidden') return hiddenItems.filter(matches);
    let list = items.filter(matches);
    if (filter === 'most') {
      list = list
        .filter((d) => getFreeCounter(store, d.id) > 0)
        .sort((a, b) => getFreeCounter(store, b.id) - getFreeCounter(store, a.id));
    } else if (filter === 'custom') {
      list = list.filter((d) => d.source === 'custom');
    } else if (filter !== 'all') {
      list = list.filter((d) => d.category === filter);
    }
    return list;
  }, [items, hiddenItems, query, filter, store]);

  const tap = (e: MouseEvent<HTMLButtonElement>) => {
    if (!selected) return;
    setStore((s) => bumpFreeCounter(s, selected.id, 1));
    try {
      navigator.vibrate?.(12);
    } catch {
      // titreşim desteklenmiyor
    }
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    e.currentTarget.appendChild(ripple);
    window.setTimeout(() => ripple.remove(), 650);
  };

  const saveManual = () => {
    if (!selected) return;
    const t = manual.trim();
    if (!/^\d+$/.test(t) || Number(t) > 999_999_999) {
      setManualError('0 veya üzeri bir tam sayı girin.');
      return;
    }
    setStore((s) => setFreeCounter(s, selected.id, Number(t)));
    setManual('');
    setManualError('');
  };

  const openNewForm = () => {
    setEditingId(null);
    setFText('');
    setFMeaning('');
    setFCategory('zikir');
    setFTargetSel('100');
    setFCustomTarget('');
    setFError('');
    setFormOpen(true);
  };

  const openEditForm = (d: FreeDhikr) => {
    setEditingId(d.id);
    setFText(d.textTr);
    setFMeaning(d.meaningTr ?? '');
    setFCategory(d.category);
    if (TARGET_PRESETS.includes(d.target)) {
      setFTargetSel(String(d.target));
      setFCustomTarget('');
    } else {
      setFTargetSel('ozel');
      setFCustomTarget(String(d.target));
    }
    setFError('');
    setFormOpen(true);
  };

  /** Yazılan isim kayıtlı içerikle eşleşince meal/kategori/hedefi otomatik doldurur. */
  const handleTextChange = (v: string) => {
    const prevMatch = findPresetByName(fText);
    setFText(v);
    const m = findPresetByName(v);
    if (m && m.id !== prevMatch?.id) {
      if (m.meaningTr) setFMeaning(m.meaningTr);
      setFCategory(m.category);
      if (TARGET_PRESETS.includes(m.target)) {
        setFTargetSel(String(m.target));
        setFCustomTarget('');
      } else {
        setFTargetSel('ozel');
        setFCustomTarget(String(m.target));
      }
    }
  };

  const submitForm = () => {
    const text = fText.trim();
    if (!text) {
      setFError('Türkçe okunuş zorunludur.');
      return;
    }
    let target: number;
    if (fTargetSel === 'ozel') {
      const t = fCustomTarget.trim();
      if (!/^\d+$/.test(t) || Number(t) < 1 || Number(t) > 999_999) {
        setFError('Özel hedef 1–999999 arası bir tam sayı olmalıdır.');
        return;
      }
      target = Number(t);
    } else {
      target = Number(fTargetSel);
    }
    const isPresetEdit = editingId?.startsWith('preset:') ?? false;
    const id = editingId ?? `custom:${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
    const matched = findPresetByName(text);
    // İsim + içerik preset ile birebir aynıysa kopya oluşturma; preset'in kendisini aç
    // (gizliyse geri yükle). Böylece Tümü ile Benimkiler arasında ayrışmış kopya oluşmaz.
    if (
      !editingId &&
      matched &&
      fCategory === matched.category &&
      target === matched.target &&
      fMeaning.trim() === (matched.meaningTr ?? '')
    ) {
      setStore((s) => restorePreset(s, matched.id));
      setFormOpen(false);
      setSelectedId(matched.id);
      return;
    }
    const editingItem = editingId ? items.find((d) => d.id === editingId) : undefined;
    const item: FreeDhikr = {
      id,
      category: fCategory,
      textTr: text,
      recitationTr: matched?.recitationTr ?? editingItem?.recitationTr,
      meaningTr: fMeaning.trim() || undefined,
      target,
      source: isPresetEdit ? 'preset' : 'custom',
    };
    setStore((s) => (isPresetEdit ? upsertPresetOverride(s, item) : upsertCustom(s, item)));
    setFormOpen(false);
    setSelectedId(id);
  };

  const removeItem = (d: FreeDhikr) => {
    if (d.source === 'custom') {
      if (!window.confirm(`"${d.textTr}" listenizden silinsin mi? Sayacı hiçbir zaman silinmez, kayıtta kalır.`)) return;
      setStore((s) => removeCustom(s, d.id));
    } else {
      if (!window.confirm(`"${d.textTr}" listeden çıkarılsın mı? Sayacı saklanır; "Gizlenenler"den geri yükleyebilirsiniz.`)) return;
      setStore((s) => hidePreset(s, d.id));
    }
    if (selectedId === d.id) setSelectedId(null);
  };

  const restoreAllPresets = () => {
    if (!window.confirm('Preset düzenlemeleri ve çıkarılanlar varsayılana döner. Sayaçlar aynen korunur. Devam edilsin mi?')) return;
    setStore((s) => resetPresets(s));
  };

  // ---------- Sayaç görünümü (Üç Aylar sayacından tamamen ayrı) ----------
  if (selected) {
    const count = getFreeCounter(store, selected.id);
    const tur = turInfoFor(count, selected.target);
    return (
      <main className="counter-layout">
        <div className="counter-info">
          <button className="btn small-btn" onClick={() => setSelectedId(null)}>
            ← Listeye dön
          </button>
          <p className="muted small">
            {CATEGORY_LABELS[selected.category]} · {selected.source === 'custom' ? 'Benim zikrim' : 'Hazır liste'} ·
            hedef {selected.target}
          </p>
          <h2>{selected.textTr}</h2>
          {selected.meaningTr && <p className="muted">{selected.meaningTr}</p>}
          {selected.recitationTr && (
            <p className="muted small recitation" lang="tr">
              {selected.recitationTr}
            </p>
          )}
        </div>

        <div className="counter-hero">
          <button className="counter" aria-label={`Sayacı artır. Toplam sayı: ${count}`} onClick={tap}>
            <svg className="ring" viewBox="0 0 200 200" aria-hidden="true">
              <circle className="ring-track" cx="100" cy="100" r="88" />
              <circle
                className="ring-progress"
                cx="100"
                cy="100"
                r="88"
                strokeDasharray={553}
                strokeDashoffset={553 * (1 - tur.percent / 100)}
              />
            </svg>
            <span className="counter-center">
              <span className="counter-num">{fmt(count)}</span>
              <span className="muted">toplam</span>
            </span>
          </button>

          <p className="tur-line">
            Tur {tur.tur} · Bu tur {tur.turIci}/{selected.target}
            {tur.turIci === selected.target ? ' · Tur tamamlandı ✓' : ` · ${tur.remaining} kaldı`}
          </p>

          <div className="manual-row">
            <label htmlFor="free-manual">Sayıyı elle gir</label>
            <input
              id="free-manual"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder={fmt(count)}
              value={manual}
              onChange={(e) => setManual(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && saveManual()}
            />
            <button className="btn" onClick={saveManual}>
              Kaydet
            </button>
          </div>
          {manualError && (
            <p className="error" role="alert">
              {manualError}
            </p>
          )}

          <div className="row">
            <button
              className="btn"
              onClick={() => setStore((s) => bumpFreeCounter(s, selected.id, -1))}
              disabled={count === 0}
            >
              Geri al
            </button>
            {!resetArmed && (
              <button className="btn" onClick={() => setResetArmed(true)} disabled={count === 0}>
                Sıfırla
              </button>
            )}
          </div>

          {resetArmed && (
            <div className="manual-row reset-panel">
              <label htmlFor="free-reset">
                Sıfırlamak için onay kutusuna <strong>sıfırla</strong> veya <strong>evet</strong> yazın
              </label>
              <input
                id="free-reset"
                value={resetText}
                onChange={(e) => setResetText(e.target.value)}
                placeholder="sıfırla"
                autoComplete="off"
              />
              <button
                className="btn"
                disabled={!isResetConfirmed(resetText)}
                onClick={() => {
                  setStore((s) => setFreeCounter(s, selected.id, 0));
                  setResetArmed(false);
                  setResetText('');
                }}
              >
                Onayla ve sıfırla
              </button>
              <button
                className="btn small-btn"
                onClick={() => {
                  setResetArmed(false);
                  setResetText('');
                }}
              >
                Vazgeç
              </button>
            </div>
          )}
          <p className="muted small">
            Bu sayaç Üç Aylar sayaçlarından tamamen ayrıdır; bu ekrandaki sıfırlama oradaki sayılara dokunmaz.
          </p>
        </div>
      </main>
    );
  }

  // ---------- Liste görünümü ----------
  const filterChips: [Filter, string][] = [
    ['all', 'Tümü'],
    ['most', 'En çok çektiğim'],
    ['custom', 'Benimkiler'],
  ];

  /** Tümü'nden istenen kayıtları benkine ekler (düzenli bir kopya oluşturmaz). */
  const addFromList = (d: FreeDhikr) => {
    if (store.custom.some((c) => c.id === d.id)) return;
    if (store.custom.some((c) => nameKey(c.textTr) === nameKey(d.textTr))) return;
    const id = `custom:${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
    setStore((s) => upsertCustom(s, { ...d, id }));
    setSelectedId(id);
  };

  return (
    <main>
      <div className="free-toolbar">
        <input
          id="free-search"
          aria-label="Ara"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Zikir, dua veya esma ara…"
        />
        <button className="btn" onClick={openNewForm}>
          + Yeni ekle
        </button>
        {store.hiddenPresets.length > 0 && (
          <button className="btn small-btn" onClick={restoreAllPresets}>
            Varsayılanları geri yükle
          </button>
        )}
        <span className="muted small free-total">
          {visible.length} kayıt · bu ekranda toplam {fmt(freeTotal)} çekim
        </span>
      </div>

      <div className="month-row free-chips" aria-label="Kategori filtresi">
        {filterChips.map(([id, label]) => (
          <button
            key={id}
            className={filter === id ? 'chip active' : 'chip'}
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
          >
            {label}
          </button>
        ))}
        {hiddenItems.length > 0 && (
          <button
            className={filter === 'hidden' ? 'chip active' : 'chip'}
            aria-pressed={filter === 'hidden'}
            onClick={() => setFilter('hidden')}
          >
            Gizlenenler ({hiddenItems.length})
          </button>
        )}
      </div>

      {formOpen && (
        <form
          className="free-form"
          onSubmit={(e) => {
            e.preventDefault();
            submitForm();
          }}
        >
          <h2>{editingId ? 'Zikri düzenle' : 'Yeni zikir ekle'}</h2>
          <div className="field">
            <label htmlFor="f-text">Türkçe okunuş *</label>
            <input
              id="f-text"
              list="free-preset-names"
              value={fText}
              onChange={(e) => handleTextChange(e.target.value)}
              placeholder="örn. SÜBHANALLAH veya İnşirah"
            />
            <datalist id="free-preset-names">
              {presetItems.map((d) => (
                <option key={d.id} value={d.textTr} />
              ))}
            </datalist>
            {findPresetByName(fText) && (
              <span className="muted small">
                Kayıtlı içerik bulundu: meal, kategori ve hedef otomatik dolduruldu (kaynak: Diyanet meali /
                standart liste). Dilerseniz değiştirebilirsiniz.
              </span>
            )}
          </div>
          <div className="field">
            <label htmlFor="f-meaning">Meali (isteğe bağlı)</label>
            <input id="f-meaning" value={fMeaning} onChange={(e) => setFMeaning(e.target.value)} placeholder="örn. Allah her türlü eksiklikten uzaktır." />
          </div>
          <div className="field">
            <label htmlFor="f-cat">Kategori</label>
            <select id="f-cat" value={fCategory} onChange={(e) => setFCategory(e.target.value as FreeCategory)}>
              <option value="zikir">Zikir</option>
              <option value="dua">Dua</option>
              <option value="esma">Esma</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="f-target">Tur hedefi</label>
            <select id="f-target" value={fTargetSel} onChange={(e) => setFTargetSel(e.target.value)}>
              {TARGET_PRESETS.map((t) => (
                <option key={t} value={t}>
                  {t} defa
                </option>
              ))}
              <option value="ozel">Özel sayı…</option>
            </select>
          </div>
          {fTargetSel === 'ozel' && (
            <div className="field">
              <label htmlFor="f-target-custom">Özel hedef</label>
              <input
                id="f-target-custom"
                inputMode="numeric"
                pattern="[0-9]*"
                value={fCustomTarget}
                onChange={(e) => setFCustomTarget(e.target.value)}
                placeholder="örn. 250"
              />
            </div>
          )}
          {fError && (
            <p className="error" role="alert">
              {fError}
            </p>
          )}
          <div className="row">
            <button type="submit" className="btn">
              {editingId ? 'Kaydet' : 'Ekle ve sayaca git'}
            </button>
            <button type="button" className="btn small-btn" onClick={() => setFormOpen(false)}>
              Vazgeç
            </button>
          </div>
        </form>
      )}

      {visible.length === 0 && (
        <p className="muted">
          {filter === 'most' ? 'Henüz çekim yok — bir zikir seçip saymaya başla.' : 'Kayıt bulunamadı.'}
        </p>
      )}

      <ul className="list free-list">
        {visible.map((d) => {
          const total = getFreeCounter(store, d.id);
          const tur = turInfoFor(total, d.target);
          return (
            <li key={d.id}>
              <div className="list-item static">
                <button className="free-main" onClick={() => setSelectedId(d.id)}>
                  <span>
                    <strong>{d.textTr}</strong>
                    {d.source === 'custom' && <span className="badge">Benimki</span>}
                    {d.source === 'preset' && store.presetOverrides[d.id] && <span className="badge">Düzenlendi</span>}
                    <span className="muted block">
                      {CATEGORY_LABELS[d.category]} · hedef {d.target}
                    </span>
                    {d.meaningTr && <span className="muted block">{d.meaningTr}</span>}
                  </span>
                  <span className="progress-cell">
                    <strong>{fmt(total)}</strong>
                    <span className="muted block">toplam çekim</span>
                    <span className="mini-bar" aria-hidden="true">
                      <span style={{ width: `${tur.percent}%` }} />
                    </span>
                  </span>
                </button>
                {filter === 'hidden' ? (
                  <span className="free-actions">
                    <button className="btn small-btn" onClick={() => setStore((s) => restorePreset(s, d.id))}>
                      Geri yükle
                    </button>
                  </span>
                ) : (
                  <span className="free-actions">
                    {d.source === 'preset' && (
                      <button className="btn small-btn" onClick={() => addFromList(d)}>
                        Benkine ekle
                      </button>
                    )}
                    <button className="btn small-btn" onClick={() => openEditForm(d)}>
                      Düzenle
                    </button>
                    <button className="btn small-btn" onClick={() => removeItem(d)}>
                      {d.source === 'custom' ? 'Sil' : 'Çıkar'}
                    </button>
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
