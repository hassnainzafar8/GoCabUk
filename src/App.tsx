import { lazy, Suspense, useEffect } from 'react';
import type { ComponentType } from 'react';
import { Layout } from './components/Layout';
import { AIRPORTS } from './data/airports';
import { DESTINATIONS } from './data/destinations';
import { ROUTES } from './data/routes';
import { SERVICES } from './data/services';
import HomePage from './pages/HomePage';
import { RouterProvider, scrollPageToTopInstant, useRouter } from './router/RouterContext';
import type { AirportPageData } from './types/booking';

// Shared dynamic import loaders so the initial prerendered route can be resolved
// before hydrateRoot starts, while preserving code-splitting for subsequent navigation.
const loadAirportHubPage = () => import('./pages/AirportHubPage');
const loadAirportDetailPage = () => import('./pages/AirportDetailPage');
const loadBirminghamAirportPage = () => import('./pages/BirminghamAirportPage');
const loadBristolAirportPage = () => import('./pages/BristolAirportPage');
const loadHeathrowAirportPage = () => import('./pages/HeathrowAirportPage');
const loadDestinationsHubPage = () => import('./pages/DestinationsHubPage');
const loadBirminghamDestinationPage = () => import('./pages/BirminghamDestinationPage');
const loadBristolDestinationPage = () => import('./pages/BristolDestinationPage');
const loadCambridgeDestinationPage = () => import('./pages/CambridgeDestinationPage');
const loadDestinationDetailPage = () => import('./pages/DestinationDetailPage');
const loadRouteDetailPage = () => import('./pages/RouteDetailPage');
const loadServicesHubPage = () => import('./pages/ServicesHubPage');
const loadServiceDetailPage = () => import('./pages/ServiceDetailPage');
const loadCorporateTravelPage = () => import('./pages/CorporateTravelPage');
const loadFleetPage = () => import('./pages/FleetPage');
const loadBookPage = () => import('./pages/BookPage');
const loadAboutPage = () => import('./pages/AboutPage');
const loadContactPage = () => import('./pages/ContactPage');
const loadPolicyPage = () => import('./pages/PolicyPage');
const loadNotFoundPage = () => import('./pages/NotFoundPage');

const AirportHubPage = lazy(loadAirportHubPage);
const AirportDetailPage = lazy(loadAirportDetailPage);
const BirminghamAirportPage = lazy(loadBirminghamAirportPage);
const BristolAirportPage = lazy(loadBristolAirportPage);
const HeathrowAirportPage = lazy(loadHeathrowAirportPage);
const DestinationsHubPage = lazy(loadDestinationsHubPage);
const BirminghamDestinationPage = lazy(loadBirminghamDestinationPage);
const BristolDestinationPage = lazy(loadBristolDestinationPage);
const CambridgeDestinationPage = lazy(loadCambridgeDestinationPage);
const DestinationDetailPage = lazy(loadDestinationDetailPage);
const RouteDetailPage = lazy(loadRouteDetailPage);
const ServicesHubPage = lazy(loadServicesHubPage);
const ServiceDetailPage = lazy(loadServiceDetailPage);
const CorporateTravelPage = lazy(loadCorporateTravelPage);
const FleetPage = lazy(loadFleetPage);
const BookPage = lazy(loadBookPage);
const AboutPage = lazy(loadAboutPage);
const ContactPage = lazy(loadContactPage);
const PolicyPage = lazy(loadPolicyPage);
const NotFoundPage = lazy(loadNotFoundPage);

// AdminPreviewPage stays strictly lazy-loaded and out of the public prerendered bundle
const AdminPreviewPage = lazy(() => import('./pages/AdminPreviewPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));

export function normalizeRoutePath(raw: string): string {
  if (!raw || raw === '/') return '/';
  const cleaned = raw.replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
}

export interface PreloadedRoute {
  pathname: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Component: ComponentType<any>;
}

/**
 * Resolves the JS chunk for the active prerendered route BEFORE hydrateRoot runs,
 * so React hydrates the existing HTML directly without flashing PageFallback.
 */
export async function preloadInitialRoute(rawPathname: string): Promise<PreloadedRoute | null> {
  const pathname = normalizeRoutePath(rawPathname);

  if (pathname === '/') return { pathname, Component: HomePage };
  if (pathname === '/admin' || pathname === '/admin/reset-password') return null;
  if (pathname === '/book') return { pathname, Component: (await loadBookPage()).default };
  if (pathname === '/airport-transfers') {
    return { pathname, Component: (await loadAirportHubPage()).default };
  }
  if (pathname === '/destinations') {
    return { pathname, Component: (await loadDestinationsHubPage()).default };
  }
  if (pathname === '/our-fleet') return { pathname, Component: (await loadFleetPage()).default };
  if (pathname === '/our-services') {
    return { pathname, Component: (await loadServicesHubPage()).default };
  }
  if (pathname === '/corporate-travel') {
    return { pathname, Component: (await loadCorporateTravelPage()).default };
  }
  if (pathname === '/about-us') return { pathname, Component: (await loadAboutPage()).default };
  if (pathname === '/contact-us') return { pathname, Component: (await loadContactPage()).default };
  if (
    pathname === '/privacy-policy' ||
    pathname === '/terms-and-conditions' ||
    pathname === '/cancellation-policy'
  ) {
    return { pathname, Component: (await loadPolicyPage()).default };
  }

  const directAirport = AIRPORTS.find((a) => normalizeRoutePath(a.routePath) === pathname);
  if (directAirport) {
    const mod =
      directAirport.slug === 'heathrow-airport'
        ? await loadHeathrowAirportPage()
        : directAirport.slug === 'birmingham-airport'
          ? await loadBirminghamAirportPage()
          : directAirport.slug === 'bristol-airport'
            ? await loadBristolAirportPage()
            : await loadAirportDetailPage();
    return { pathname, Component: mod.default };
  }

  if (pathname.startsWith('/airport-transfers/')) {
    const slug = pathname.slice('/airport-transfers/'.length);
    const airport = AIRPORTS.find((a) => a.slug === slug);
    if (airport) {
      const mod =
        airport.slug === 'heathrow-airport'
          ? await loadHeathrowAirportPage()
          : airport.slug === 'birmingham-airport'
            ? await loadBirminghamAirportPage()
            : airport.slug === 'bristol-airport'
              ? await loadBristolAirportPage()
              : await loadAirportDetailPage();
      return { pathname, Component: mod.default };
    }
  }

  if (pathname === '/destinations/birmingham') {
    return { pathname, Component: (await loadBirminghamDestinationPage()).default };
  }

  if (pathname === '/destinations/bristol') {
    return { pathname, Component: (await loadBristolDestinationPage()).default };
  }

  if (pathname === '/destinations/cambridge') {
    return { pathname, Component: (await loadCambridgeDestinationPage()).default };
  }

  if (pathname.startsWith('/destinations/')) {
    const slug = pathname.slice('/destinations/'.length);
    if (DESTINATIONS.some((d) => d.slug === slug)) {
      return { pathname, Component: (await loadDestinationDetailPage()).default };
    }
  }

  if (pathname.startsWith('/routes/')) {
    const slug = pathname.slice('/routes/'.length);
    if (ROUTES.some((r) => r.slug === slug)) {
      return { pathname, Component: (await loadRouteDetailPage()).default };
    }
  }

  if (pathname.startsWith('/services/')) {
    const slug = pathname.slice('/services/'.length);
    if (SERVICES.some((s) => s.slug === slug)) {
      return { pathname, Component: (await loadServiceDetailPage()).default };
    }
  }

  return { pathname, Component: (await loadNotFoundPage()).default };
}

function LegacyAirportRedirect({
  airport,
  preloaded,
}: {
  airport: AirportPageData;
  preloaded?: PreloadedRoute | null;
}) {
  useEffect(() => {
    if (window.location.pathname !== airport.routePath) {
      window.history.replaceState(
        {},
        '',
        `${airport.routePath}${window.location.search}${window.location.hash}`
      );
    }
  }, [airport.routePath]);

  const legacyPath = `/airport-transfers/${airport.slug}`;
  if (preloaded && preloaded.pathname === legacyPath) {
    const Comp = preloaded.Component;
    return <Comp airport={airport} />;
  }

  return airport.slug === 'heathrow-airport' ? (
    <HeathrowAirportPage airport={airport} />
  ) : airport.slug === 'birmingham-airport' ? (
    <BirminghamAirportPage airport={airport} />
  ) : airport.slug === 'bristol-airport' ? (
    <BristolAirportPage airport={airport} />
  ) : (
    <AirportDetailPage airport={airport} />
  );
}

function PageFallback() {
  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4 py-16 sm:px-6 lg:px-8" aria-busy="true">
      <div className="h-6 w-48 rounded bg-[#F3F6F8]" />
      <div className="mt-4 h-10 w-3/4 max-w-xl rounded bg-[#F3F6F8]" />
      <div className="mt-4 h-4 w-full max-w-2xl rounded bg-[#F3F6F8]" />
    </div>
  );
}

function ScrollOnRouteReady({ pathname, hash }: { pathname: string; hash: string }) {
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    scrollPageToTopInstant();
  }, [pathname, hash]);
  return null;
}

function AppRoutes({ preloadedRoute }: { preloadedRoute?: PreloadedRoute | null }) {
  const { pathname, hash } = useRouter();
  const isPreloaded = preloadedRoute && preloadedRoute.pathname === pathname;
  const Preloaded = isPreloaded ? preloadedRoute.Component : null;

  const renderPage = () => {
    if (pathname === '/') return <HomePage />;
    if (pathname === '/book') return Preloaded ? <Preloaded /> : <BookPage />;
    if (pathname === '/airport-transfers') {
      return Preloaded ? <Preloaded /> : <AirportHubPage />;
    }
    if (pathname === '/destinations') {
      return Preloaded ? <Preloaded /> : <DestinationsHubPage />;
    }
    if (pathname === '/our-fleet') return Preloaded ? <Preloaded /> : <FleetPage />;
    if (pathname === '/our-services') return Preloaded ? <Preloaded /> : <ServicesHubPage />;
    if (pathname === '/corporate-travel') {
      return Preloaded ? <Preloaded /> : <CorporateTravelPage />;
    }
    if (pathname === '/about-us') return Preloaded ? <Preloaded /> : <AboutPage />;
    if (pathname === '/contact-us') return Preloaded ? <Preloaded /> : <ContactPage />;
    if (pathname === '/privacy-policy') {
      return Preloaded ? <Preloaded type="privacy" /> : <PolicyPage type="privacy" />;
    }
    if (pathname === '/terms-and-conditions') {
      return Preloaded ? <Preloaded type="terms" /> : <PolicyPage type="terms" />;
    }
    if (pathname === '/cancellation-policy') {
      return Preloaded ? <Preloaded type="cancellation" /> : <PolicyPage type="cancellation" />;
    }
    if (pathname === '/admin') return <AdminPreviewPage />;
    if (pathname === '/admin/reset-password') return <ResetPasswordPage />;

    // Canonical root-level airport transfer landing pages (e.g. /heathrow-airport-transfers/)
    const directAirport = AIRPORTS.find(
      (a) => normalizeRoutePath(a.routePath) === pathname
    );
    if (directAirport) {
      if (Preloaded) return <Preloaded airport={directAirport} />;
      return directAirport.slug === 'heathrow-airport' ? (
        <HeathrowAirportPage airport={directAirport} />
      ) : directAirport.slug === 'birmingham-airport' ? (
        <BirminghamAirportPage airport={directAirport} />
      ) : directAirport.slug === 'bristol-airport' ? (
        <BristolAirportPage airport={directAirport} />
      ) : (
        <AirportDetailPage airport={directAirport} />
      );
    }

    // Legacy fallback so old /airport-transfers/<slug> links normalize to canonical URLs
    if (pathname.startsWith('/airport-transfers/')) {
      const slug = pathname.slice('/airport-transfers/'.length);
      const airport = AIRPORTS.find((a) => a.slug === slug);
      if (airport) return <LegacyAirportRedirect airport={airport} preloaded={preloadedRoute} />;
    }

    if (pathname === '/destinations/birmingham') {
      return Preloaded ? <Preloaded /> : <BirminghamDestinationPage />;
    }

    if (pathname === '/destinations/bristol') {
      return Preloaded ? <Preloaded /> : <BristolDestinationPage />;
    }

    if (pathname === '/destinations/cambridge') {
      return Preloaded ? <Preloaded /> : <CambridgeDestinationPage />;
    }

    if (pathname.startsWith('/destinations/')) {
      const slug = pathname.slice('/destinations/'.length);
      const destination = DESTINATIONS.find((d) => d.slug === slug);
      if (destination) {
        return Preloaded ? (
          <Preloaded destination={destination} />
        ) : (
          <DestinationDetailPage destination={destination} />
        );
      }
    }

    if (pathname.startsWith('/routes/')) {
      const slug = pathname.slice('/routes/'.length);
      const route = ROUTES.find((r) => r.slug === slug);
      if (route) {
        return Preloaded ? <Preloaded route={route} /> : <RouteDetailPage route={route} />;
      }
    }

    if (pathname.startsWith('/services/')) {
      const slug = pathname.slice('/services/'.length);
      const service = SERVICES.find((s) => s.slug === slug);
      if (service) {
        return Preloaded ? <Preloaded service={service} /> : <ServiceDetailPage service={service} />;
      }
    }

    return Preloaded ? <Preloaded /> : <NotFoundPage />;
  };

  return (
    <Layout>
      {Preloaded ? (
        renderPage()
      ) : (
        <Suspense fallback={<PageFallback />}>
          {renderPage()}
          <ScrollOnRouteReady pathname={pathname} hash={hash} />
        </Suspense>
      )}
    </Layout>
  );
}

export default function App({ preloadedRoute }: { preloadedRoute?: PreloadedRoute | null } = {}) {
  return (
    <RouterProvider>
      <AppRoutes preloadedRoute={preloadedRoute} />
    </RouterProvider>
  );
}
