import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import { MONTH_LABELS, type MonthId, type StoreV2 } from './data/model';
import { DHIKRS } from './data/seed';
import { dhikrCyclePeriod, expectedForDhikr, moonPhase, resolveToday } from './lib/period';
import {
  bumpCounter,
  getCounter,
  loadStore,
  monthTotal,
  saveStore,
  setCounter,
  todayKey,
  totalCounters,
  turInfo,
} from './lib/storage';

type Tab = 'sayac' | 'zikirler' | 'ilerleme';
type ThemeId = 'cosmic' | 'editorial' | 'seljuk';

const THEME_KEY = 'uc-aylar-tesbihi:theme';
const THEME_BG: Record<ThemeId, string> = {
  cosmic: '#060913',
  editorial: '#F7F4EB',
  seljuk: '#161618',
};
const THEMES: { id: ThemeId; label: string }[] = [
  { id: 'cosmic', label: 'Kozmik' },
  { id: 'editorial', label: 'Mürekkep' },
  { id: 'seljuk', label: 'Selçuklu' },
];

function loadTheme(): ThemeId {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === 'editorial' || v === 'seljuk' ? v : 'cosmic';
  } catch {
    return 'cosmic';
  }
}
const MONTHS: MonthId[] = ['recep', 'saban', 'ramazan'];

/** Gunun vaktine gore atmosfer temasi (seher/gunduz/aksam/gece). */
function daypartForHour(h: number): string {
  if (h >= 4 && h < 7) return 'seher';
  if (h < 18) return 'gunduz';
  if (h < 21) return 'aksam';
  return 'gece';
}

const fmtNum = (n: number) => n.toLocaleString('tr-TR');
const fmtDate = (iso: string) => {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
};

export default function App() {
  const [store, setStore] = useState<StoreV2>(loadStore);
  const [tab, setTab] = useState<Tab>('sayac');
  const [today, setToday] = useState(() => todayKey());
  const [daypart] = useState(() => daypartForHour(new Date().getHours()));
  const [theme, setTheme] = useState<ThemeId>(loadTheme);
  const [activeTodayId, setActiveTodayId] = useState<string | null>(null);
  const [manual, setManual] = useState('');
  const [manualError, setManualError] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const fullscreenSupported = typeof document !== 'undefined' && !!document.fullscreenEnabled;

  useEffect(() => saveStore(store), [store]);

  useEffect(() => {
    document.documentElement.dataset.daypart = daypart;
    return () => {
      delete document.documentElement.dataset.daypart;
    };
  }, [daypart]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // tema yalniz bu oturumda gecerli olur
    }
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', THEME_BG[theme]);
  }, [theme]);

  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      // desteklenmiyor/engelli: uygulama normal pencerede calismaya devam eder
    }
  };

  // Gece yarisini kacirma: odak/gorunurluk ve kisa araliktaki kontrolde tarihi tazele.
  // Sayaclar degismez; yalniz baglam karti (bugunun zikri) yenilenir.
  useEffect(() => {
    const check = () => setToday(todayKey());
    window.addEventListener('focus', check);
    document.addEventListener('visibilitychange', check);
    const id = window.setInterval(check, 30_000);
    return () => {
      window.removeEventListener('focus', check);
      document.removeEventListener('visibilitychange', check);
      window.clearInterval(id);
    };
  }, []);

  const context = useMemo(() => resolveToday(today), [today]);
  const moon = useMemo(() => moonPhase(today), [today]);
  const todayIdSet = useMemo(
    () => new Set(context.todaysDhikrs.map((d) => d.id)),
    [context],
  );

  const manualDhikr = DHIKRS.find((d) => d.id === store.selected.dhikrId) ?? DHIKRS[0];
  const dhikr =
    store.autoFollow === false
      ? manualDhikr
      : (context.todaysDhikrs.find((d) => d.id === activeTodayId) ??
        context.todaysDhikrs[0] ??
        manualDhikr);

  const count = getCounter(store, dhikr.id);
  const tur = turInfo(count);
  const dhikrPeriod = dhikrCyclePeriod(dhikr, context.cycle);

  useEffect(() => {
    setManual('');
    setManualError('');
  }, [dhikr.id]);

  const selectDhikr = (id: string, months: MonthId[], goCounter: boolean) => {
    setStore((s) => ({ ...s, selected: { monthId: months[0], dhikrId: id }, autoFollow: false }));
    if (goCounter) setTab('sayac');
  };

  const selectMonth = (monthId: MonthId) => {
    const first = DHIKRS.find((d) => d.months.includes(monthId));
    if (first) selectDhikr(first.id, first.months, false);
  };

  const backToToday = () => {
    setStore((s) => ({ ...s, autoFollow: true }));
    setActiveTodayId(null);
    setTab('sayac');
  };

  const tapCounter = (e: MouseEvent<HTMLButtonElement>) => {
    setStore((s) => bumpCounter(s, dhikr.id, 1));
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
    const t = manual.trim();
    if (!/^\d+$/.test(t) || Number(t) > 999_999_999) {
      setManualError('0 veya üzeri bir tam sayı girin.');
      return;
    }
    setStore((s) => setCounter(s, dhikr.id, Number(t)));
    setManual('');
    setManualError('');
  };

  const contextText =
    context.status === 'inside' && context.month
      ? `Bugün · ${MONTH_LABELS[context.month.id]} · ${context.dayInMonth}. gün · ${context.segment} dilimi`
      : `${MONTH_LABELS[context.cycle.months[0].id]} başlangıcına ${context.daysUntilNext} gün kaldı · ${fmtDate(context.cycle.recepStart)}`;

  return (
    <div className="app">
      <div className="bg-calligraphy" aria-hidden="true">
        <span>ٱللَّه</span>
        <span>مُحَمَّد</span>
      </div>
      <header>
        <h1>Üç Aylar Tesbihi</h1>
        <p className="year-heading">
          {context.cycle.hijriYear} Hicrî · {context.cycle.recepStart.slice(0, 4)}–
          {context.cycle.endDate.slice(0, 4)} Milâdî
        </p>
        <p className="muted">Recep · Şaban · Ramazan</p>
        {fullscreenSupported && (
          <button
            className="btn small-btn fs-btn"
            onClick={toggleFullscreen}
            aria-pressed={isFullscreen}
          >
            {isFullscreen ? 'Tam ekrandan çık' : 'Tam ekran'}
          </button>
        )}
      </header>

      <div className="theme-row" role="group" aria-label="Tema seçimi">
        {THEMES.map((t) => (
          <button
            key={t.id}
            className={theme === t.id ? 'btn small-btn theme-btn active' : 'btn small-btn theme-btn'}
            onClick={() => setTheme(t.id)}
            aria-pressed={theme === t.id}
          >
            <span className={`swatch swatch-${t.id}`} aria-hidden="true" />
            {t.label}
          </button>
        ))}
      </div>

      <div className="context-card" aria-live="polite">
        <strong>{contextText}</strong>
        {store.autoFollow === false && context.status === 'inside' && (
          <button className="btn small-btn" onClick={backToToday}>
            Bugüne dön
          </button>
        )}
      </div>

      <div className="month-row" role="tablist" aria-label="Ay seçimi">
        {MONTHS.map((m) => (
          <button
            key={m}
            role="tab"
            aria-selected={dhikr.months[0] === m}
            className={dhikr.months[0] === m ? 'chip active' : 'chip'}
            onClick={() => selectMonth(m)}
          >
            {MONTH_LABELS[m]}
          </button>
        ))}
      </div>

      {tab === 'sayac' && (
        <main className="counter-layout">
          <div className="counter-info">
          <div className="moon-row">
            <svg className="moon" viewBox="0 0 40 40" aria-hidden="true">
              <circle className="moon-disc" cx="20" cy="20" r="18" />
              <path className="moon-lit" d={moon.path} />
            </svg>
            <span className="muted">Ay evresi · %{Math.round(moon.illumination * 100)} aydınlık</span>
          </div>
          {store.autoFollow !== false && context.todaysDhikrs.length > 1 && (
            <div className="month-row" aria-label="Bugünün zikirleri">
              {context.todaysDhikrs.map((d) => (
                <button
                  key={d.id}
                  className={dhikr.id === d.id ? 'chip active' : 'chip'}
                  onClick={() => setActiveTodayId(d.id)}
                >
                  {d.segment === 'all' ? 'Her gün · ana zikir' : `${d.segment} dilimi`}
                </button>
              ))}
            </div>
          )}

          <p className="arabic" lang="ar" dir="rtl">{dhikr.arabic}</p>
          <h2>{dhikr.transliteration}</h2>
          {dhikr.meaningTr && <p className="muted">{dhikr.meaningTr}</p>}
          {dhikr.note && <p className="muted">({dhikr.note})</p>}
          <p className="muted small">
            {MONTH_LABELS[dhikr.months[0]]} · {dhikr.segment === 'all' ? 'her gün' : `${dhikr.segment} günü`} ·{' '}
            {fmtDate(dhikrPeriod.startDate)} – {fmtDate(dhikrPeriod.endDate)}
          </p>
          </div>

          <div className="counter-hero">
          <button
            className="counter"
            aria-label={`Sayacı artır. Toplam sayı: ${count}`}
            onClick={tapCounter}
          >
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
              <span className="counter-num">{fmtNum(count)}</span>
              <span className="muted">toplam</span>
            </span>
          </button>

          <p className="tur-line">
            Tur {tur.tur} · Bu tur {tur.turIci}/100
            {tur.turIci === 100 ? ' · Tur tamamlandı ✓' : ` · ${tur.remaining} kaldı`}
          </p>

          <div className="manual-row">
            <label htmlFor="manual-count">Sayıyı elle gir</label>
            <input
              id="manual-count"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder={fmtNum(count)}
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
          <p className="muted small">Girdiğiniz değer bu zikrin toplamı olur; sayaç gün sonunda sıfırlanmaz.</p>

          <div className="row">
            <button
              className="btn"
              onClick={() => setStore((s) => bumpCounter(s, dhikr.id, -1))}
              disabled={count === 0}
            >
              Geri al
            </button>
            <button
              className="btn"
              onClick={() => {
                if (window.confirm('Bu zikrin sayacı sıfırlansın mı? Toplam silinir.')) {
                  setStore((s) => setCounter(s, dhikr.id, 0));
                }
              }}
              disabled={count === 0}
            >
              Sıfırla
            </button>
          </div>
          <p className="muted small">Kaynak: docs/uc-aylar-tesbih-listesi.md</p>
          </div>
        </main>
      )}

      {tab === 'zikirler' && (
        <main>
          {context.cycle.months.map((period) => {
            const monthDhikrs = DHIKRS.filter((d) => d.months.includes(period.id));
            const monthExpected = monthDhikrs.reduce((a, d) => a + expectedForDhikr(d), 0);
            return (
            <section key={period.id} className="month-section">
              <h2>
                {MONTH_LABELS[period.id]}{' '}
                <span className="muted small-inline">
                  {fmtDate(period.startDate)} – {fmtDate(period.endDate)}
                </span>
                <span className="muted small-inline block">
                  Çekilen {fmtNum(monthTotal(store, period.id))} / Toplam {fmtNum(monthExpected)} adet
                </span>
              </h2>
              <ul className="list">
                {monthDhikrs.map((d) => {
                  const total = getCounter(store, d.id);
                  const expected = expectedForDhikr(d);
                  const pct = expected ? Math.min(100, Math.round((total / expected) * 100)) : 0;
                  const cyc = dhikrCyclePeriod(d, context.cycle);
                  return (
                    <li key={d.id}>
                      <button
                        className="list-item"
                        onClick={() => selectDhikr(d.id, d.months, true)}
                      >
                        <span>
                          <strong>{d.transliteration}</strong>
                          {todayIdSet.has(d.id) && <span className="badge">Bugün</span>}
                          <span className="muted block">
                            {d.segment === 'all' ? 'Her gün' : `${d.segment} dilimi`} ·{' '}
                            {fmtDate(cyc.startDate)} – {fmtDate(cyc.endDate)}
                          </span>
                          {d.meaningTr && <span className="muted block">{d.meaningTr}</span>}
                        </span>
                        <span className="progress-cell">
                          <strong>
                            {fmtNum(total)} / {fmtNum(expected)}
                          </strong>
                          <span className="muted block">Çekilen / Toplam adet</span>
                          <span className="mini-bar" aria-hidden="true">
                            <span style={{ width: `${pct}%` }} />
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
            );
          })}
        </main>
      )}

      {tab === 'ilerleme' && (
        <main>
          <h2>İlerleme</h2>
          <p className="big">{fmtNum(totalCounters(store))}</p>
          <p className="muted">
            Çekilen {fmtNum(totalCounters(store))} / Toplam{' '}
            {fmtNum(DHIKRS.reduce((a, d) => a + expectedForDhikr(d), 0))} adet
          </p>
          {totalCounters(store) === 0 && (
            <p className="muted">Henüz çekim yok — ilk zikrini Sayaç ekranından başlat.</p>
          )}
          {MONTHS.map((m) => {
            const monthDhikrs = DHIKRS.filter((d) => d.months.includes(m));
            const monthExpected = monthDhikrs.reduce((a, d) => a + expectedForDhikr(d), 0);
            return (
            <section key={m} className="month-section">
              <h3>
                {MONTH_LABELS[m]}
                <span className="muted small-inline block">
                  Çekilen {fmtNum(monthTotal(store, m))} / Toplam {fmtNum(monthExpected)} adet
                </span>
              </h3>
              <ul className="list">
                {monthDhikrs.map((d) => {
                  const total = getCounter(store, d.id);
                  const expected = expectedForDhikr(d);
                  const pct = expected ? Math.min(100, Math.round((total / expected) * 100)) : 0;
                  const t = turInfo(total);
                  return (
                    <li key={d.id} className="list-item static">
                      <span>
                        <strong>{d.transliteration}</strong>
                        <span className="muted block">
                          {d.segment === 'all' ? 'Her gün' : `${d.segment} dilimi`} · {t.completedTurs} tur
                          tamamlandı · Bu tur {t.turIci}/100
                        </span>
                      </span>
                      <span className="progress-cell">
                        <strong>
                          {fmtNum(total)} / {fmtNum(expected)}
                        </strong>
                        <span className="muted block">Çekilen / Toplam adet</span>
                        <span className="mini-bar" aria-hidden="true">
                          <span style={{ width: `${pct}%` }} />
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
            );
          })}
        </main>
      )}

      <nav className="tabs" aria-label="Ana gezinme">
        {([['sayac', 'Sayaç'], ['zikirler', 'Zikirler'], ['ilerleme', 'İlerleme']] as [Tab, string][]).map(
          ([id, label]) => (
            <button
              key={id}
              className={tab === id ? 'tab active' : 'tab'}
              onClick={() => setTab(id)}
              aria-current={tab === id}
            >
              {id === 'sayac' ? (
                <svg className="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="8" />
                  <circle cx="12" cy="12" r="2.4" fill="currentColor" stroke="none" />
                </svg>
              ) : id === 'zikirler' ? (
                <svg className="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 6h16M4 12h16M4 18h10" />
                </svg>
              ) : (
                <svg className="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 20v-6M12 20V7M19 20v-9" />
                </svg>
              )}
              {label}
            </button>
          ),
        )}
      </nav>
    </div>
  );
}
