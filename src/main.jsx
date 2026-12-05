import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import * as Sentry from '@sentry/react'
import './index.css'
import App from './App.jsx'

// Initialize Sentry for real-time error tracking if DSN is configured
const sentryDsn = import.meta.env.VITE_SENTRY_DSN
if (sentryDsn) {
  Sentry.init({
    dsn: sentryDsn,
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration({
        maskAllText: true,
        maskAllInputs: true,
        block: ['.khata-sensitive', '.payment-sensitive', '.upi-input', '[data-sentry-block]', '.cart-drawer', '.checkout-modal'],
      }),
    ],
    tracesSampleRate: 0.1, // 10% sampling to optimize bandwidth and quota
    replaysSessionSampleRate: 0.05, // 5% session sampling with 100% input/text masking
    replaysOnErrorSampleRate: 0.5,
    environment: import.meta.env.MODE || 'production',
  })
}

// Global Handler for Dynamic Import Chunk Loading Errors (e.g. after new production deployments)
if (typeof window !== 'undefined') {
  const handleChunkError = (event) => {
    const errorMsg = event?.message || event?.reason?.message || event?.reason || event?.error?.message || '';
    const errorStr = String(errorMsg);

    if (
      errorStr.includes('Failed to fetch dynamically imported module') ||
      errorStr.includes('Importing a module script failed') ||
      errorStr.includes('Failed to load module script') ||
      errorStr.includes('error loading dynamically imported module')
    ) {
      console.warn('[ChunkLoader] Dynamic module import failed due to build update. Triggering auto-refresh...', errorStr);

      const lastReload = sessionStorage.getItem('shopsilo_chunk_reload');
      const now = Date.now();

      // Auto-refresh page once if not reloaded in the last 10 seconds
      if (!lastReload || now - Number(lastReload) > 10000) {
        sessionStorage.setItem('shopsilo_chunk_reload', String(now));
        window.location.reload();
      }
    }
  };

  window.addEventListener('error', handleChunkError);
  window.addEventListener('unhandledrejection', handleChunkError);
}

// Unregister any legacy Service Workers and purge stale caches so tablets/mobiles always get latest deploys
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      for (const reg of registrations) {
        reg.unregister().catch(() => {});
      }
    }).catch(() => {});

    if ('caches' in window) {
      caches.keys().then((keys) => {
        for (const key of keys) {
          caches.delete(key).catch(() => {});
        }
      }).catch(() => {});
    }
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
