import { createContext, useContext, useEffect } from 'react';
import type { ReactNode } from 'react';
import { SITE_CONFIG } from '../data/siteConfig';
import type { SeoMeta } from '../types/booking';

export interface SeoCollector {
  meta: SeoMeta | null;
}

const SeoCollectorContext = createContext<SeoCollector | null>(null);

export function SeoCollectorProvider({
  collector,
  children,
}: {
  collector: SeoCollector;
  children: ReactNode;
}) {
  return (
    <SeoCollectorContext.Provider value={collector}>{children}</SeoCollectorContext.Provider>
  );
}

function setMetaTag(attribute: 'name' | 'property', key: string, content: string): void {
  let tag = document.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function toAbsoluteUrl(value: string): string {
  if (/^https?:\/\//i.test(value)) return value;
  const pathPart = value.startsWith('/') ? value : `/${value}`;
  return `${SITE_CONFIG.domain}${pathPart}`;
}

export function SeoHead({
  title,
  description,
  canonicalPath,
  ogType = 'website',
  ogImage = SITE_CONFIG.defaultOgImage,
  ogImageAlt = SITE_CONFIG.defaultOgImageAlt,
  noindex = false,
  jsonLd,
}: SeoMeta) {
  const resolvedOgImage = toAbsoluteUrl(ogImage);
  const collector = useContext(SeoCollectorContext);
  if (collector) {
    collector.meta = {
      title,
      description,
      canonicalPath,
      ogType,
      ogImage: resolvedOgImage,
      ogImageAlt,
      noindex,
      jsonLd,
    };
  }

  useEffect(() => {
    const canonicalUrl = `${SITE_CONFIG.domain}${canonicalPath === '/' ? '/' : canonicalPath}`;

    // Respect server-injected CMS SEO overlay for the current canonical URL
    const overrideEl = document.getElementById('cms-seo-override-json');
    let override: {
      title?: string;
      description?: string;
      canonicalUrl?: string;
      robots?: string;
      ogTitle?: string;
      ogDescription?: string;
      ogImage?: string;
      ogImageAlt?: string;
      hasSchemaOverride?: boolean;
    } | null = null;
    if (overrideEl && overrideEl.textContent) {
      try {
        const parsed = JSON.parse(overrideEl.textContent);
        if (parsed && parsed.canonicalUrl === canonicalUrl) {
          override = parsed;
        }
      } catch {
        override = null;
      }
    }

    const effTitle = override?.title || title;
    const effDesc = override?.description || description;
    const effRobots = override?.robots || (noindex ? 'noindex, nofollow' : 'index, follow');
    const effOgTitle = override?.ogTitle || effTitle;
    const effOgDesc = override?.ogDescription || effDesc;
    const effOgImage = override?.ogImage || resolvedOgImage;
    const effOgImageAlt = override?.ogImageAlt || ogImageAlt;

    document.title = effTitle;
    setMetaTag('name', 'description', effDesc);
    setMetaTag('name', 'robots', effRobots);

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    setMetaTag('property', 'og:type', ogType);
    setMetaTag('property', 'og:title', effOgTitle);
    setMetaTag('property', 'og:description', effOgDesc);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', effOgImage);
    setMetaTag('property', 'og:image:alt', effOgImageAlt);
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', effOgTitle);
    setMetaTag('name', 'twitter:description', effOgDesc);
    setMetaTag('name', 'twitter:image', effOgImage);
    if (
      canonicalPath === '/airport-transfers' ||
      canonicalPath === '/birmingham-airport-transfers/' ||
      canonicalPath === '/bristol-airport-transfers/' ||
      canonicalPath === '/corporate-travel' ||
      canonicalPath === '/destinations' ||
      canonicalPath === '/destinations/birmingham' ||
      canonicalPath === '/destinations/bristol' ||
      canonicalPath === '/destinations/cambridge' ||
      canonicalPath === '/edinburgh-airport-transfers/' ||
      canonicalPath === '/heathrow-airport-transfers/' ||
      canonicalPath === '/london-city-airport-transfers/'
    ) {
      setMetaTag('name', 'twitter:image:alt', effOgImageAlt);
    }

    if (override?.hasSchemaOverride) {
      return;
    }

    const scriptId = 'page-jsonld';
    let jsonLdScript = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!jsonLdScript) {
      jsonLdScript = document.createElement('script');
      jsonLdScript.id = scriptId;
      jsonLdScript.type = 'application/ld+json';
      document.head.appendChild(jsonLdScript);
    }

    const defaultSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: effTitle,
      description: effDesc,
      url: canonicalUrl,
      isPartOf: {
        '@type': 'WebSite',
        name: SITE_CONFIG.brandName,
        url: `${SITE_CONFIG.domain}/`,
      },
    };

    jsonLdScript.textContent = JSON.stringify(jsonLd ?? defaultSchema);
  }, [title, description, canonicalPath, ogType, resolvedOgImage, ogImageAlt, noindex, jsonLd]);

  return null;
}

export function buildOrganizationSchema() {
  return {
    '@type': 'Organization',
    name: SITE_CONFIG.brandName,
    url: `${SITE_CONFIG.domain}/`,
    description:
      'Direct UK private hire taxi and airport transfer company operating its own fleet and drivers, with Heathrow Airport transfers as our primary focus.',
  };
}

export function buildBreadcrumbSchema(items: Array<{ name: string; path?: string }>) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => {
      const entry: { '@type': string; position: number; name: string; item?: string } = {
        '@type': 'ListItem',
        position: idx + 1,
        name: item.name,
      };
      if (item.path) {
        entry.item = `${SITE_CONFIG.domain}${item.path === '/' ? '/' : item.path}`;
      }
      return entry;
    }),
  };
}

