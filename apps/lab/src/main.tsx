import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { App, LAB_TARGETS, type LabTarget } from './app';
import { parseHash } from './route';
import './styles/app.css';

declare global {
  interface Window {
    /** Cho `scripts/shoot.mjs` đọc danh sách cần chụp mà không phải chạy TypeScript ở Node. */
    __LAB__?: { targets: LabTarget[] };
  }
}

window.__LAB__ = { targets: LAB_TARGETS };

function Root() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    const onHash = () => {
      setRoute(parseHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHash);
    return () => {
      window.removeEventListener('hashchange', onHash);
    };
  }, []);
  return <App route={route} />;
}

const el = document.getElementById('root');
if (!el) throw new Error('Thiếu #root');
createRoot(el).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
