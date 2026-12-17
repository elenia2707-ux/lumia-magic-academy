import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });

    const announceUpdate = (worker: ServiceWorker) => {
      window.dispatchEvent(
        new CustomEvent('lumia-sw-update', {
          detail: {
            applyUpdate: () => {
              worker.postMessage({ type: 'SKIP_WAITING' });
            },
          },
        })
      );
    };

    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => {
        if (reg.waiting && navigator.serviceWorker.controller) {
          announceUpdate(reg.waiting);
        }
        reg.addEventListener('updatefound', () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              announceUpdate(installing);
            }
          });
        });
      })
      .catch(() => {
        // Ignore registration failure on unsupported or private contexts
      });
  });
}
