import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { SITE_CONFIG } from '../data/siteConfig';

interface RouterContextValue {
  pathname: string;
  search: string;
  hash: string;
  navigate: (to: string) => void;
  getQueryParam: (key: string) => string;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function normalizePathname(raw: string): string {
  if (!raw || raw === '/') return '/';
  const cleaned = raw.replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
}

export function scrollPageToTopInstant(): void {
  if (typeof window === 'undefined') return;
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  if (document.documentElement) document.documentElement.scrollTop = 0;
  if (document.body) document.body.scrollTop = 0;
}

export function RouterProvider({
  children,
  initialUrl,
}: {
  children: React.ReactNode;
  initialUrl?: string;
}) {
  const [locationState, setLocationState] = useState(() => {
    if (initialUrl !== undefined) {
      const parsed = new URL(initialUrl, SITE_CONFIG.domain);
      return {
        pathname: normalizePathname(parsed.pathname),
        search: parsed.search,
        hash: parsed.hash,
      };
    }
    if (typeof window === 'undefined') {
      return { pathname: '/', search: '', hash: '' };
    }
    return {
      pathname: normalizePathname(window.location.pathname),
      search: window.location.search,
      hash: window.location.hash,
    };
  });

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    const onPopState = () => {
      setLocationState({
        pathname: normalizePathname(window.location.pathname),
        search: window.location.search,
        hash: window.location.hash,
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (locationState.hash) {
      const target = document.getElementById(locationState.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    scrollPageToTopInstant();
  }, [locationState.pathname, locationState.search, locationState.hash]);

  const navigate = useCallback((to: string) => {
    if (to.startsWith('http://') || to.startsWith('https://') || to.startsWith('mailto:')) {
      window.location.href = to;
      return;
    }

    const url = new URL(to, window.location.origin);
    const nextPath = normalizePathname(url.pathname);
    const nextSearch = url.search;
    const nextHash = url.hash;

    const currentPath = normalizePathname(window.location.pathname);
    const locationChanged =
      nextPath !== currentPath ||
      nextSearch !== window.location.search ||
      nextHash !== window.location.hash;

    if (locationChanged) {
      window.history.pushState({}, '', `${nextPath}${nextSearch}${nextHash}`);
      setLocationState({ pathname: nextPath, search: nextSearch, hash: nextHash });
    }

    if (nextHash) {
      const target = document.getElementById(nextHash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    scrollPageToTopInstant();
  }, []);

  const getQueryParam = useCallback(
    (key: string) => {
      const params = new URLSearchParams(locationState.search);
      return params.get(key) ?? '';
    },
    [locationState.search]
  );

  return (
    <RouterContext.Provider
      value={{
        pathname: locationState.pathname,
        search: locationState.search,
        hash: locationState.hash,
        navigate,
        getQueryParam,
      }}
    >
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used inside RouterProvider');
  return ctx;
}

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
}

export function Link({ to, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter();

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      rest.target === '_blank'
    ) {
      return;
    }
    event.preventDefault();
    navigate(to);
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
