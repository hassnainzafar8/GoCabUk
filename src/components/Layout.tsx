import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { Link, useRouter } from '../router/RouterContext';

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#202B38]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#10243A] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b border-[#DCE3EA] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="text-lg font-bold tracking-tight text-[#10243A] whitespace-nowrap shrink-0"
            aria-label="GO CAB UK Home"
          >
            GO CAB <span className="text-[#0F7E69]">UK</span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-5 text-[13px] font-medium text-[#202B38]"
          >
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
                <Link
                  key={link.path}
                  to={link.path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    isActive
                      ? 'border-[#16A58A] text-[#10243A] font-semibold'
                      : 'border-transparent text-[#506072] hover:text-[#10243A] hover:border-[#DCE3EA]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/book"
              className="rounded-md bg-[#0F7E69] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white hover:bg-[#0C6957] transition-colors whitespace-nowrap shrink-0"
            >
              Book Now
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex xl:hidden h-10 w-10 items-center justify-center rounded-md border border-[#DCE3EA] text-[#10243A] hover:bg-[#F3F6F8]"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="xl:hidden border-t border-[#DCE3EA] bg-white px-4 py-3 sm:px-6"
          >
            <ul className="space-y-1">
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
                      className={`block rounded-md px-3 py-2.5 text-sm font-medium ${
                        isActive
                          ? 'bg-[#F3F6F8] text-[#10243A] font-semibold'
                          : 'text-[#506072] hover:bg-[#F3F6F8] hover:text-[#10243A]'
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

      <footer className="border-t border-[#DCE3EA] bg-[#10243A] text-white [overflow-anchor:none]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-lg font-bold tracking-tight text-white">
                GO CAB <span className="text-[#4FE0C3]">UK</span>
              </p>
              <p className="mt-2 text-sm text-[#C7D3DF]">{SITE_CONFIG.tagline}</p>
              {pathname !== '/london-city-airport-transfers' && (
                <p className="mt-3 text-xs leading-relaxed text-[#9DB1C6]">
                  Our own fleet. Our own drivers. Direct airport transfers across the UK, with
                  Heathrow Airport transfers as our primary focus.
                </p>
              )}
            </div>

            <div>
              <p className="text-sm font-semibold text-white">Navigation</p>
              <ul className="mt-3 space-y-2 text-sm text-[#C7D3DF]">
                <li><Link to="/" className="hover:text-white">Home</Link></li>
                <li><Link to="/airport-transfers" className="hover:text-white">Airport Transfers</Link></li>
                <li><Link to="/destinations" className="hover:text-white">Destinations</Link></li>
                <li><Link to="/our-fleet" className="hover:text-white">Our Fleet</Link></li>
                <li><Link to="/our-services" className="hover:text-white">Our Services</Link></li>
                <li><Link to="/corporate-travel" className="hover:text-white">Corporate Travel</Link></li>
              </ul>
            </div>

            <div>
              <p className="text-sm font-semibold text-white">Popular Airports</p>
              <ul className="mt-3 space-y-2 text-sm text-[#C7D3DF]">
                <li><Link to="/heathrow-airport-transfers/" className="hover:text-white">Heathrow Airport (LHR)</Link></li>
                <li><Link to="/gatwick-airport-transfers/" className="hover:text-white">Gatwick Airport (LGW)</Link></li>
                <li><Link to="/luton-airport-transfers/" className="hover:text-white">Luton Airport (LTN)</Link></li>
                <li><Link to="/stansted-airport-transfers/" className="hover:text-white">Stansted Airport (STN)</Link></li>
                <li><Link to="/london-city-airport-transfers/" className="hover:text-white">London City Airport (LCY)</Link></li>
                <li><Link to="/manchester-airport-transfers/" className="hover:text-white">Manchester Airport (MAN)</Link></li>
                <li><Link to="/birmingham-airport-transfers/" className="hover:text-white">Birmingham Airport (BHX)</Link></li>
                <li><Link to="/bristol-airport-transfers/" className="hover:text-white">Bristol Airport (BRS)</Link></li>
                <li><Link to="/edinburgh-airport-transfers/" className="hover:text-white">Edinburgh Airport (EDI)</Link></li>
                <li><Link to="/glasgow-airport-transfers/" className="hover:text-white">Glasgow Airport (GLA)</Link></li>
              </ul>
            </div>

            <div>
              <p className="text-sm font-semibold text-white">Contact &amp; Legal</p>
              <ul className="mt-3 space-y-2 text-sm text-[#C7D3DF]">
                <li>
                  <span className="text-[#C7D3DF]">For Enquiries: </span>
                  <a href={`mailto:${SITE_CONFIG.contactPlaceholders.email}`} className="hover:text-white">
                    {SITE_CONFIG.contactPlaceholders.email}
                  </a>
                </li>
                {pathname !== '/heathrow-airport-transfers' &&
                  pathname !== '/london-city-airport-transfers' && (
                    <>
                      <li className="text-xs text-[#9DB1C6]">
                        {SITE_CONFIG.contactPlaceholders.phoneNotice}
                      </li>
                      <li className="text-xs text-[#9DB1C6]">
                        {SITE_CONFIG.contactPlaceholders.addressNotice}
                      </li>
                    </>
                  )}
                <li className="pt-2"><Link to="/about-us" className="hover:text-white">About Us</Link></li>
                <li><Link to="/contact-us" className="hover:text-white">Contact Us</Link></li>
                <li><Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
                <li><Link to="/terms-and-conditions" className="hover:text-white">Terms &amp; Conditions</Link></li>
                <li><Link to="/cancellation-policy" className="hover:text-white">Cancellation Policy</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-white/15 pt-6 text-xs text-[#9DB1C6]">
            <p>
              &copy; {copyrightYear} GO CAB UK ({SITE_CONFIG.domain.replace(/^https?:\/\//, '')}).
              All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <Link to="/sitemap.xml" target="_blank" rel="noopener" className="hover:text-white">
                XML Sitemap
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
