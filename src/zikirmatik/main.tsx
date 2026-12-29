import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Zikirmatik from '../Zikirmatik';
import '../index.css';

/**
 * Ayrı sayfa: Genel Zikirmatik. Üç Aylar uygulamasından (index.html)
 * tamamen bağımsız bir giriş noktasıdır; sayaçları da ayrı tutulur.
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <div className="app">
      <header>
        <h1>Genel Zikirmatik</h1>
        <p className="muted">Zikirler · Dualar · Esmalar</p>
        <p>
          <a
            className="btn small-btn"
            href="./index.html"
            style={{ textDecoration: 'none', display: 'inline-block' }}
          >
            ← Üç Aylar Tesbihi'ne dön
          </a>
        </p>
      </header>
      <Zikirmatik />
    </div>
  </StrictMode>,
);
