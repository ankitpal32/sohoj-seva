/**
 * Registers the service worker and notifies the UI when an update is waiting.
 * @param {{ onNeedRefresh?: (updateFn: () => Promise<void>) => void, onOfflineReady?: () => void }} [callbacks]
 */
export function registerServiceWorker(callbacks = {}) {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return () => {};
  }

  if (import.meta.env.DEV) {
    navigator.serviceWorker.getRegistrations?.().then((registrations) => {
      registrations.forEach((registration) => registration.unregister());
    });
    if (typeof caches !== 'undefined') {
      caches.keys().then((keys) => {
        keys
          .filter((key) => key.startsWith('sohoj-seva-'))
          .forEach((key) => caches.delete(key));
      });
    }
    return () => {};
  }

  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!refreshing) {
      refreshing = true;
      window.location.reload();
    }
  });

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        if (registration.waiting) {
          callbacks.onNeedRefresh?.(async () => {
            registration.waiting?.postMessage({ type: 'SKIP_WAITING' });
          });
        }

        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed') {
              if (navigator.serviceWorker.controller) {
                callbacks.onNeedRefresh?.(async () => {
                  newWorker.postMessage({ type: 'SKIP_WAITING' });
                });
              } else {
                callbacks.onOfflineReady?.();
              }
            }
          });
        });
      })
      .catch((err) => {
        console.warn('Service worker registration skipped:', err);
      });
  });

  return () => {};
}
