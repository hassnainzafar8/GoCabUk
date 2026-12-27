import { createRoot, hydrateRoot } from 'react-dom/client';
import App, { normalizeRoutePath, preloadInitialRoute } from './App.tsx';
import './index.css';

// Recover gracefully if a user navigates client-side immediately after a deploy
// when their browser still references an older hashed lazy chunk.
window.addEventListener('vite:preloadError', (event) => {
  const key = 'gocab-vite-preload-reload';
  try {
    if (window.sessionStorage.getItem(key) === '1') return;
    window.sessionStorage.setItem(key, '1');
  } catch {
    return;
  }
  event.preventDefault();
  window.location.reload();
});

async function bootstrap() {
  const rootEl = document.getElementById('root')!;
  const currentPath = normalizeRoutePath(window.location.pathname);
  const prerenderedPath = rootEl.dataset.prerenderPath
    ? normalizeRoutePath(rootEl.dataset.prerenderPath)
    : null;

  const hasPrerenderedDom = rootEl.hasChildNodes();
  const matchesPrerenderedRoute = hasPrerenderedDom && prerenderedPath === currentPath;

  if (matchesPrerenderedRoute) {
    // Keep server-rendered HTML intact while fetching the active route's JS chunk.
    let preloadedRoute = null;
    try {
      preloadedRoute = await preloadInitialRoute(currentPath);
    } catch (err) {
      const reloadKey = `gocab-chunk-reload:${currentPath}`;
      let alreadyReloaded = false;
      try {
        alreadyReloaded = window.sessionStorage.getItem(reloadKey) === '1';
        if (!alreadyReloaded) {
          window.sessionStorage.setItem(reloadKey, '1');
        }
      } catch {
        alreadyReloaded = true;
      }
      if (!alreadyReloaded) {
        window.location.reload();
        return;
      }
      console.error('[GO CAB UK route preload error]', err);
      return;
    }
    hydrateRoot(rootEl, <App preloadedRoute={preloadedRoute} />, {
      onRecoverableError(error, errorInfo) {
        console.error('[GO CAB UK hydration error]', error, errorInfo);
      },
    });
    return;
  }

  // Empty root (dev server) or unprerendered SPA fallback route (e.g. /admin, legacy redirects).
  createRoot(rootEl).render(<App />);
}

void bootstrap();
