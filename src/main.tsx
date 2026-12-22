import { createRoot, hydrateRoot } from 'react-dom/client';
import App, { normalizeRoutePath, preloadInitialRoute } from './App.tsx';
import './index.css';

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
    const preloadedRoute = await preloadInitialRoute(currentPath);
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
