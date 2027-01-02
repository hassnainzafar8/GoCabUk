import { renderToString } from 'react-dom/server';
import { Layout } from './components/Layout';
import { SeoCollectorProvider } from './components/SeoHead';
import type { SeoCollector } from './components/SeoHead';
import { AIRPORTS } from './data/airports';
import { DESTINATIONS } from './data/destinations';
import { ROUTES } from './data/routes';
import { SERVICES } from './data/services';
import { SITE_CONFIG } from './data/siteConfig';
import AboutPage from './pages/AboutPage';
import AirportDetailPage from './pages/AirportDetailPage';
import AirportHubPage from './pages/AirportHubPage';
import BirminghamAirportPage from './pages/BirminghamAirportPage';
import BookPage from './pages/BookPage';
import BristolAirportPage from './pages/BristolAirportPage';
import ContactPage from './pages/ContactPage';
import CorporateTravelPage from './pages/CorporateTravelPage';
import BirminghamDestinationPage from './pages/BirminghamDestinationPage';
import BristolDestinationPage from './pages/BristolDestinationPage';
import CambridgeDestinationPage from './pages/CambridgeDestinationPage';
import LondonDestinationPage from './pages/LondonDestinationPage';
import DestinationDetailPage from './pages/DestinationDetailPage';
import DestinationsHubPage from './pages/DestinationsHubPage';
import EdinburghAirportPage from './pages/EdinburghAirportPage';
import FleetPage from './pages/FleetPage';
import HeathrowAirportPage from './pages/HeathrowAirportPage';
import HomePage from './pages/HomePage';
import LondonCityAirportPage from './pages/LondonCityAirportPage';
import NotFoundPage from './pages/NotFoundPage';
import PolicyPage from './pages/PolicyPage';
import RouteDetailPage from './pages/RouteDetailPage';
import ServiceDetailPage from './pages/ServiceDetailPage';
import ServicesHubPage from './pages/ServicesHubPage';
import { RouterProvider } from './router/RouterContext';
import type { SeoMeta } from './types/booking';

export function getPublicRoutes(): string[] {
  return [
    '/',
    '/book',
    '/airport-transfers',
    '/destinations',
    '/our-fleet',
    '/our-services',
    '/corporate-travel',
    '/about-us',
    '/contact-us',
    '/privacy-policy',
    '/terms-and-conditions',
    '/cancellation-policy',
    ...AIRPORTS.map((a) => a.routePath),
    ...DESTINATIONS.map((d) => `/destinations/${d.slug}`),
    ...ROUTES.map((r) => `/routes/${r.slug}`),
    ...SERVICES.map((s) => `/services/${s.slug}`),
  ];
}

function normalizePath(rawUrl: string): string {
  const parsed = new URL(rawUrl, SITE_CONFIG.domain);
  if (!parsed.pathname || parsed.pathname === '/') return '/';
  const cleaned = parsed.pathname.replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
}

function resolvePageElement(rawUrl: string) {
  const pathname = normalizePath(rawUrl);

  if (pathname === '/') return <HomePage />;
  if (pathname === '/book') return <BookPage />;
  if (pathname === '/airport-transfers') return <AirportHubPage />;
  if (pathname === '/destinations') return <DestinationsHubPage />;
  if (pathname === '/our-fleet') return <FleetPage />;
  if (pathname === '/our-services') return <ServicesHubPage />;
  if (pathname === '/corporate-travel') return <CorporateTravelPage />;
  if (pathname === '/about-us') return <AboutPage />;
  if (pathname === '/contact-us') return <ContactPage />;
  if (pathname === '/privacy-policy') return <PolicyPage type="privacy" />;
  if (pathname === '/terms-and-conditions') return <PolicyPage type="terms" />;
  if (pathname === '/cancellation-policy') return <PolicyPage type="cancellation" />;

  const directAirport = AIRPORTS.find((a) => a.routePath.replace(/\/+$/, '') === pathname);
  if (directAirport) {
    return directAirport.slug === 'heathrow-airport' ? (
      <HeathrowAirportPage airport={directAirport} />
    ) : directAirport.slug === 'birmingham-airport' ? (
      <BirminghamAirportPage airport={directAirport} />
    ) : directAirport.slug === 'bristol-airport' ? (
      <BristolAirportPage airport={directAirport} />
    ) : directAirport.slug === 'edinburgh-airport' ? (
      <EdinburghAirportPage airport={directAirport} />
    ) : directAirport.slug === 'london-city-airport' ? (
      <LondonCityAirportPage airport={directAirport} />
    ) : (
      <AirportDetailPage airport={directAirport} />
    );
  }

  if (pathname === '/destinations/birmingham') {
    return <BirminghamDestinationPage />;
  }

  if (pathname === '/destinations/bristol') {
    return <BristolDestinationPage />;
  }

  if (pathname === '/destinations/cambridge') {
    return <CambridgeDestinationPage />;
  }

  if (pathname === '/destinations/london') {
    return <LondonDestinationPage />;
  }

  if (pathname.startsWith('/destinations/')) {
    const slug = pathname.slice('/destinations/'.length);
    const destination = DESTINATIONS.find((d) => d.slug === slug);
    if (destination) return <DestinationDetailPage destination={destination} />;
  }

  if (pathname.startsWith('/routes/')) {
    const slug = pathname.slice('/routes/'.length);
    const route = ROUTES.find((r) => r.slug === slug);
    if (route) return <RouteDetailPage route={route} />;
  }

  if (pathname.startsWith('/services/')) {
    const slug = pathname.slice('/services/'.length);
    const service = SERVICES.find((s) => s.slug === slug);
    if (service) return <ServiceDetailPage service={service} />;
  }

  return <NotFoundPage />;
}

export function renderRoute(url: string): { html: string; seo: SeoMeta | null } {
  const collector: SeoCollector = { meta: null };
  const pageElement = resolvePageElement(url);

  const html = renderToString(
    <RouterProvider initialUrl={url}>
      <SeoCollectorProvider collector={collector}>
        <Layout>{pageElement}</Layout>
      </SeoCollectorProvider>
    </RouterProvider>
  );

  return { html, seo: collector.meta };
}
