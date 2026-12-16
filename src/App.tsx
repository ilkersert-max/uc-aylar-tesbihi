import { useEffect, useMemo, useState } from 'react';
import { MONTH_LABELS, type MonthId, type StoreV1 } from './data/model';
import { DHIKRS } from './data/seed';
import { bump, loadStore, saveStore, todayCount, todayTotal } from './lib/storage';

type Tab = 'sayac' | 'zikirler' | 'hedefler';
const MONTHS: MonthId[] = ['recep', 'saban', 'ramazan'];

export default function App() {
  const [store, setStore] = useState<StoreV1>(loadStore);
  const [tab, setTab] = useState<Tab>('sayac');

  useEffect(() => saveStore(store), [store]);

  const monthDhikrs = useMemo(
    () => DHIKRS.filter((d) => d.months.includes(store.selected.monthId)),
    [store.selected.monthId],
  );
  const dhikr =
    monthDhikrs.find((d) => d.id === store.selected.dhikrId) ?? monthDhikrs[0];
  const count = dhikr ? todayCount(store, dhikr.id) : 0;
  const progress = dhikr ? Math.min(100, (count / dhikr.defaultTarget) * 100) : 0;

  const select = (monthId: MonthId, dhikrId: string) =>
    setStore((s) => ({ ...s, selected: { monthId, dhikrId } }));

  const selectMonth = (monthId: MonthId) => {
    const first = DHIKRS.find((d) => d.months.includes(monthId));
    if (first) select(monthId, first.id);
  };

  return (
    <div className="app">
      <header>
        <h1>Üç Aylar Tesbihi</h1>
        <p className="muted">Recep · Şaban · Ramazan</p>
      </header>

      <div className="month-row" role="tablist" aria-label="Ay seçimi">
        {MONTHS.map((m) => (
          <button
            key={m}
            role="tab"
            aria-selected={store.selected.monthId === m}
            className={store.selected.monthId === m ? 'chip active' : 'chip'}
            onClick={() => selectMonth(m)}
          >
            {MONTH_LABELS[m]}
          </button>
        ))}
      </div>

      {tab === 'sayac' && dhikr && (
        <main>
          <p className="arabic" lang="ar" dir="rtl">{dhikr.arabic}</p>
          <h2>{dhikr.transliteration}</h2>
          {dhikr.meaningTr && <p className="muted">{dhikr.meaningTr}</p>}

          <button
            className="counter"
            aria-label={`Sayacı artır. Mevcut sayı: ${count}`}
            onClick={() => setStore((s) => bump(s, dhikr.id, 1))}
          >
            <span className="counter-num">{count}</span>
            <span className="muted">/ {dhikr.defaultTarget}</span>
          </button>

          <div className="bar" aria-hidden="true">
            <div className="bar-fill" style={{ width: `${progress}%` }} />
          </div>
          {count >= dhikr.defaultTarget && <p className="done">Hedefe ulaşıldı ✓</p>}

          <div className="row">
            <button className="btn" onClick={() => setStore((s) => bump(s, dhikr.id, -1))} disabled={count === 0}>
              Geri al
            </button>
            <button
              className="btn"
              onClick={() => {
                if (window.confirm('Bugünkü sayı sıfırlansın mı?')) {
                  setStore((s) => {
                    let cur = s;
                    while (todayCount(cur, dhikr.id) > 0) cur = bump(cur, dhikr.id, -1);
                    return cur;
                  });
                }
              }}
              disabled={count === 0}
            >
              Sıfırla
            </button>
          </div>
          <p className="muted small">İçerik taslaktır; kesin zikir listesi ve hedefler onay sonrası güncellenecek.</p>
        </main>
      )}

      {tab === 'zikirler' && (
        <main>
          <h2>{MONTH_LABELS[store.selected.monthId]} zikirleri</h2>
          <ul className="list">
            {monthDhikrs.map((d) => (
              <li key={d.id}>
                <button
                  className="list-item"
                  onClick={() => { select(store.selected.monthId, d.id); setTab('sayac'); }}
                >
                  <span>
                    <strong>{d.transliteration}</strong>
                    {d.meaningTr && <span className="muted"> — {d.meaningTr}</span>}
                  </span>
                  <span className="muted">{todayCount(store, d.id)} / {d.defaultTarget}</span>
                </button>
              </li>
            ))}
          </ul>
        </main>
      )}

      {tab === 'hedefler' && (
        <main>
          <h2>Bugünkü ilerleme</h2>
          <p className="big">{todayTotal(store)}</p>
          <p className="muted">toplam zikir (bugün)</p>
          <ul className="list">
            {MONTHS.map((m) => {
              const total = DHIKRS.filter((d) => d.months.includes(m)).reduce(
                (a, d) => a + todayCount(store, d.id), 0,
              );
              return (
                <li key={m} className="list-item static">
                  <span>{MONTH_LABELS[m]}</span>
                  <strong>{total}</strong>
                </li>
              );
            })}
          </ul>
          <p className="muted small">
            Günlük/aylık hedef tanımları kullanıcı detaylarıyla eklenecek (Goal tipi hazır).
          </p>
        </main>
      )}

      <nav className="tabs" aria-label="Ana gezinme">
        {([['sayac', 'Sayaç'], ['zikirler', 'Zikirler'], ['hedefler', 'Hedefler']] as [Tab, string][]).map(
          ([id, label]) => (
            <button key={id} className={tab === id ? 'tab active' : 'tab'} onClick={() => setTab(id)} aria-current={tab === id}>
              {label}
            </button>
          ),
        )}
      </nav>
    </div>
  );
}
