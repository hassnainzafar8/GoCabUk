import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { Link, useRouter } from '../router/RouterContext';
import { ScrollMotion } from './ScrollMotion';

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useRouter();
  const isAdmin = pathname.startsWith('/admin');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [copyrightYear, setCopyrightYear] = useState(2026);

  useEffect(() => {
    const currentYear = new Date().getFullYear();
    if (currentYear !== 2026) {
      setCopyrightYear(currentYear);
    }
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 32);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <div
      className={`flex min-h-screen flex-col bg-[var(--surface-canvas)] text-[var(--text-body-color)] ${
        isAdmin ? '' : 'site-shell'
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--color-secondary)] focus:px-4 focus:py-2 focus:font-semibold focus:text-[var(--color-dominant)]"
      >
        Skip to main content
      </a>

      {!isAdmin && <ScrollMotion pathname={pathname} />}

      <header
        className={`site-header sticky top-0 z-40 ${
          isScrolled ? 'site-header--compact' : ''
        }`}
      >
        <div className="site-header-inner mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            data-ui-label="true"
            className="font-bold tracking-tight text-[var(--color-secondary)] whitespace-nowrap shrink-0"
            aria-label="GO CAB UK Home"
          >
            GO CAB <span className="text-[var(--color-secondary)] underline decoration-[var(--color-accent)] decoration-4 underline-offset-4">UK</span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <Link
              to="/book"
              className="ui-btn inline-flex min-h-[48px] items-center justify-center rounded-lg bg-[var(--color-accent)] px-4 py-2 font-semibold text-[var(--color-secondary)] hover:bg-[var(--color-secondary)] hover:text-[var(--color-dominant)] whitespace-nowrap shrink-0"
            >
              Book Now
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="site-navigation"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--color-dominant)] px-4 py-2 font-semibold text-[var(--color-secondary)] hover:bg-[var(--color-secondary-06)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5 shrink-0" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5 shrink-0" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">Menu</span>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            id="site-navigation"
            aria-label="Primary navigation"
            className="border-t border-[var(--border-hairline)] bg-[var(--color-dominant)] px-4 py-6 sm:px-6 lg:px-8"
          >
            <ul className="mx-auto grid max-w-7xl grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {SITE_CONFIG.navLinks.map((link) => {
                const isAirportLanding =
                  link.path === '/airport-transfers' &&
                  pathname.endsWith('-airport-transfers');
                const isActive =
                  link.path === '/'
                    ? pathname === '/'
                    : isAirportLanding ||
                      pathname === link.path ||
                      pathname.startsWith(`${link.path}/`);
                return (
                  <li key={link.path}>
                    <Link
                      to={link.path}
                      aria-current={isActive ? 'page' : undefined}
                      className={`nav-link-animated w-full rounded-lg px-4 py-2 font-medium ${
                        isActive
                          ? 'bg-[var(--color-secondary-06)] text-[var(--color-secondary)] font-semibold'
                          : 'text-[var(--text-muted)] hover:bg-[var(--color-secondary-04)] hover:text-[var(--color-secondary)]'
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1 [overflow-anchor:none]">
        {children}
      </main>

      <footer className="border-t border-[var(--border-on-dark)] bg-[var(--color-secondary)] text-[var(--color-dominant)] [overflow-anchor:none]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-4">
              <p className="font-bold tracking-tight text-[var(--color-dominant)]">
                GO CAB <span className="text-[var(--color-dominant-75)]">UK</span>
              </p>
              <p className="text-[var(--color-dominant-75)]">{SITE_CONFIG.tagline}</p>
              {pathname !== '/london-city-airport-transfers' && (
                <p className="text-[var(--color-dominant-75)]">
                  Our own fleet. Our own drivers. Direct airport transfers across the UK, with
                  Heathrow Airport transfers as our primary focus.
                </p>
              )}
            </div>

            <div>
              <p className="font-semibold text-[var(--color-dominant)]">Navigation</p>
              <ul className="mt-4 space-y-2 text-[var(--color-dominant-75)]">
                <li><Link to="/" className="nav-link-animated hover:text-[var(--color-dominant)]">Home</Link></li>
                <li><Link to="/airport-transfers" className="nav-link-animated hover:text-[var(--color-dominant)]">Airport Transfers</Link></li>
                <li><Link to="/destinations" className="nav-link-animated hover:text-[var(--color-dominant)]">Destinations</Link></li>
                <li><Link to="/our-fleet" className="nav-link-animated hover:text-[var(--color-dominant)]">Our Fleet</Link></li>
                <li><Link to="/our-services" className="nav-link-animated hover:text-[var(--color-dominant)]">Our Services</Link></li>
                <li><Link to="/corporate-travel" className="nav-link-animated hover:text-[var(--color-dominant)]">Corporate Travel</Link></li>
              </ul>
            </div>

            <div>
              <p className="font-semibold text-[var(--color-dominant)]">Popular Airports</p>
              <ul className="mt-4 space-y-2 text-[var(--color-dominant-75)]">
                <li><Link to="/heathrow-airport-transfers/" className="nav-link-animated hover:text-[var(--color-dominant)]">Heathrow Airport (LHR)</Link></li>
                <li><Link to="/gatwick-airport-transfers/" className="nav-link-animated hover:text-[var(--color-dominant)]">Gatwick Airport (LGW)</Link></li>
                <li><Link to="/luton-airport-transfers/" className="nav-link-animated hover:text-[var(--color-dominant)]">Luton Airport (LTN)</Link></li>
                <li><Link to="/stansted-airport-transfers/" className="nav-link-animated hover:text-[var(--color-dominant)]">Stansted Airport (STN)</Link></li>
                <li><Link to="/london-city-airport-transfers/" className="nav-link-animated hover:text-[var(--color-dominant)]">London City Airport (LCY)</Link></li>
                <li><Link to="/manchester-airport-transfers/" className="nav-link-animated hover:text-[var(--color-dominant)]">Manchester Airport (MAN)</Link></li>
                <li><Link to="/birmingham-airport-transfers/" className="nav-link-animated hover:text-[var(--color-dominant)]">Birmingham Airport (BHX)</Link></li>
                <li><Link to="/bristol-airport-transfers/" className="nav-link-animated hover:text-[var(--color-dominant)]">Bristol Airport (BRS)</Link></li>
                <li><Link to="/edinburgh-airport-transfers/" className="nav-link-animated hover:text-[var(--color-dominant)]">Edinburgh Airport (EDI)</Link></li>
                <li><Link to="/glasgow-airport-transfers/" className="nav-link-animated hover:text-[var(--color-dominant)]">Glasgow Airport (GLA)</Link></li>
              </ul>
            </div>

            <div>
              <p className="font-semibold text-[var(--color-dominant)]">Contact &amp; Legal</p>
              <ul className="mt-4 space-y-2 text-[var(--color-dominant-75)]">
                <li>
                  <span>For Enquiries: </span>
                  <a
                    href={`mailto:${SITE_CONFIG.contact.email}`}
                    className="underline underline-offset-4 hover:text-[var(--color-dominant)] break-words"
                  >
                    {SITE_CONFIG.contact.email}
                  </a>
                </li>
                {SITE_CONFIG.contact.phone.trim() !== '' && (
                  <li>
                    <a
                      href={`tel:${SITE_CONFIG.contact.phone.replace(/\s+/g, '')}`}
                      className="underline underline-offset-4 hover:text-[var(--color-dominant)]"
                    >
                      {SITE_CONFIG.contact.phone}
                    </a>
                  </li>
                )}
                {SITE_CONFIG.contact.address.trim() !== '' && (
                  <li className="text-[var(--color-dominant-75)]">
                    {SITE_CONFIG.contact.address}
                  </li>
                )}
                {SITE_CONFIG.contact.operatorLicenceNumber.trim() !== '' && (
                  <li className="text-[var(--color-dominant-75)]">
                    Operator licence: {SITE_CONFIG.contact.operatorLicenceNumber}
                  </li>
                )}
                <li className="pt-2"><Link to="/about-us" className="nav-link-animated hover:text-[var(--color-dominant)]">About Us</Link></li>
                <li><Link to="/contact-us" className="nav-link-animated hover:text-[var(--color-dominant)]">Contact Us</Link></li>
                <li><Link to="/privacy-policy" className="nav-link-animated hover:text-[var(--color-dominant)]">Privacy Policy</Link></li>
                <li><Link to="/terms-and-conditions" className="nav-link-animated hover:text-[var(--color-dominant)]">Terms &amp; Conditions</Link></li>
                <li><Link to="/cancellation-policy" className="nav-link-animated hover:text-[var(--color-dominant)]">Cancellation Policy</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-4 border-t border-[var(--border-on-dark)] pt-6 text-[var(--color-dominant-75)] sm:flex-row sm:items-center sm:justify-between">
            <p>
              &copy; {copyrightYear} GO CAB UK ({SITE_CONFIG.domain.replace(/^https?:\/\//, '')}).
              All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <Link
                to="/sitemap.xml"
                target="_blank"
                rel="noopener"
                className="nav-link-animated hover:text-[var(--color-dominant)]"
              >
                XML Sitemap
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
