import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {MediumProvider} from './hooks/useMedium';
import './index.css';

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, {updateViaCache: 'none'}).then((registration) => {
      void registration.update();
      window.setInterval(() => { void registration.update(); }, 60 * 60 * 1000);
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
      });
    }).catch((error) => console.warn('PWA service worker registration failed:', error));
  });
}

createRoot(document.getElementById('root')!).render(
  <MediumProvider>
    <App />
  </MediumProvider>,
);
