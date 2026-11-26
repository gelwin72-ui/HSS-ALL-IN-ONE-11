import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { StorageService } from './utils/storage.ts';
import { initOneSignal } from './utils/onesignal.ts';
import './index.css';

// Ensure storage defaults are seeded if first time
try {
  StorageService.init();
} catch (e) {
  console.warn('StorageService init warning:', e);
}

// Initialize OneSignal Push Notifications outside embedded preview iframes
const isEmbeddedPreview = (() => {
  try {
    return typeof window !== 'undefined' && (
      window.location.hostname === 'localhost' ||
      window.location.hostname.includes('.run.app') ||
      window.self !== window.top
    );
  } catch {
    return true;
  }
})();

if (!isEmbeddedPreview) {
  initOneSignal().catch((err) => {
    console.warn('[OneSignal] Startup init notice:', err);
  });
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>,
  );
}

