#!/usr/bin/env node
/**
 * GO CAB UK — Deterministic 45-Page Existing Content & SEO Manifest Exporter
 *
 * Reads the built prerendered HTML files under `dist/` (read-only) and produces
 * `backend/database/seeds/existing_45_pages_manifest.json` so
 * `backend/scripts/import_existing_pages.php` can register all 45 routes safely
 * with `render_mode = 'prerender_static'` and `content_coverage = 'meta_only'`.
 *
 * Does NOT modify `dist/` or `src/`.
 *
 * Usage:
 *   node backend/scripts/export_existing_pages.mjs
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..', '..');
const distDir = path.join(repoRoot, 'dist');
const outFile = path.join(repoRoot, 'backend', 'database', 'seeds', 'existing_45_pages_manifest.json');

const DOMAIN = 'https://gocabuk.co.uk';

/** Exact component & template mapping aligned with `src/App.tsx` and `src/entry-server.tsx`. */
function classifyRoute(routePath) {
  if (routePath === '/') {
    return { source_component: 'src/pages/HomePage.tsx', template: 'homepage', parent_path: null, is_homepage: true };
  }
  if (routePath === '/about-us') {
    return { source_component: 'src/pages/AboutPage.tsx', template: 'about', parent_path: '/', is_homepage: false };
  }
  if (routePath === '/airport-transfers') {
    return { source_component: 'src/pages/AirportHubPage.tsx', template: 'hub_airports', parent_path: '/', is_homepage: false };
  }
  if (routePath === '/destinations') {
    return { source_component: 'src/pages/DestinationsHubPage.tsx', template: 'hub_destinations', parent_path: '/', is_homepage: false };
  }
  if (routePath === '/our-services') {
    return { source_component: 'src/pages/ServicesHubPage.tsx', template: 'hub_services', parent_path: '/', is_homepage: false };
  }
  if (routePath === '/our-fleet') {
    return { source_component: 'src/pages/FleetPage.tsx', template: 'fleet', parent_path: '/', is_homepage: false };
  }
  if (routePath === '/book') {
    return { source_component: 'src/pages/BookPage.tsx', template: 'booking', parent_path: '/', is_homepage: false };
  }
  if (routePath === '/corporate-travel') {
    return { source_component: 'src/pages/CorporateTravelPage.tsx', template: 'corporate', parent_path: '/', is_homepage: false };
  }
  if (routePath === '/contact-us') {
    return { source_component: 'src/pages/ContactPage.tsx', template: 'contact', parent_path: '/', is_homepage: false };
  }
  if (routePath === '/privacy-policy' || routePath === '/terms-and-conditions' || routePath === '/cancellation-policy') {
    return { source_component: 'src/pages/PolicyPage.tsx', template: 'policy', parent_path: '/', is_homepage: false };
  }
  if (routePath === '/heathrow-airport-transfers/') {
    return { source_component: 'src/pages/HeathrowAirportPage.tsx', template: 'airport_flagship', parent_path: '/airport-transfers', is_homepage: false };
  }
  if (routePath.endsWith('-airport-transfers/')) {
    return { source_component: 'src/pages/AirportDetailPage.tsx', template: 'airport_detail', parent_path: '/airport-transfers', is_homepage: false };
  }
  if (routePath.startsWith('/destinations/')) {
    return { source_component: 'src/pages/DestinationDetailPage.tsx', template: 'destination_detail', parent_path: '/destinations', is_homepage: false };
  }
  if (routePath.startsWith('/routes/')) {
    return { source_component: 'src/pages/RouteDetailPage.tsx', template: 'route_detail', parent_path: '/airport-transfers', is_homepage: false };
  }
  if (routePath.startsWith('/services/')) {
    return { source_component: 'src/pages/ServiceDetailPage.tsx', template: 'service_detail', parent_path: '/our-services', is_homepage: false };
  }
  return { source_component: 'unknown', template: 'default', parent_path: '/', is_homepage: false };
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&middot;/g, '·')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&rsquo;/g, '’')
    .replace(/&lsquo;/g, '‘')
    .replace(/&rdquo;/g, '”')
    .replace(/&ldquo;/g, '“');
}

function extractMeta(html, attrName, attrVal) {
  const re = new RegExp(`<meta\\s+[^>]*${attrName}=["']${attrVal}["'][^>]*content=["']([^"']*)["'][^>]*>`, 'i');
  const m = html.match(re);
  if (m) return decodeHtmlEntities(m[1]).trim();
  const reRev = new RegExp(`<meta\\s+[^>]*content=["']([^"']*)["'][^>]*${attrName}=["']${attrVal}["'][^>]*>`, 'i');
  const mr = html.match(reRev);
  return mr ? decodeHtmlEntities(mr[1]).trim() : '';
}

function extractTagText(html, tag) {
  const m = html.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  if (!m) return '';
  return decodeHtmlEntities(m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
}

function slugFromPath(routePath) {
  if (routePath === '/') return 'home';
  const trimmed = routePath.replace(/^\/+|\/+$/g, '');
  const parts = trimmed.split('/');
  return parts[parts.length - 1] || 'home';
}

function walkPrerendered(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'assets' || entry.name === 'src') continue;
      walkPrerendered(full, list);
    } else if (entry.name === 'index.html') {
      list.push(full);
    }
  }
  return list;
}

if (!fs.existsSync(distDir)) {
  console.error('Error: dist/ directory not found. Run `npm run build` first.');
  process.exit(1);
}

const sitemapPath = path.join(distDir, 'sitemap.xml');
const sitemapUrls = [];
if (fs.existsSync(sitemapPath)) {
  const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
  for (const m of sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    sitemapUrls.push(m[1].trim());
  }
}
const sitemapSet = new Set(sitemapUrls);

const htmlFiles = walkPrerendered(distDir).sort();
const pages = [];
const warnings = [];

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const checksum = crypto.createHash('sha256').update(html).digest('hex');

  const canonMatch = html.match(/<link\s+[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i);
  const canonicalUrl = canonMatch ? decodeHtmlEntities(canonMatch[1]).trim() : '';

  const relDir = path.relative(distDir, path.dirname(file)).replace(/\\/g, '/');
  let routePath = '/';
  if (relDir !== '') {
    if (canonicalUrl.startsWith(DOMAIN)) {
      routePath = canonicalUrl.slice(DOMAIN.length) || '/';
    } else {
      routePath = '/' + relDir;
      warnings.push(`Missing canonical URL for ${relDir}; inferred ${routePath}`);
    }
  }

  const seoTitle = extractTagText(html, 'title');
  const metaDescription = extractMeta(html, 'name', 'description');
  const robotsRaw = extractMeta(html, 'name', 'robots') || 'index, follow';
  const robotsIndex = /\bnoindex\b/i.test(robotsRaw) ? 'noindex' : 'index';
  const robotsFollow = /\bnofollow\b/i.test(robotsRaw) ? 'nofollow' : 'follow';
  const ogTitle = extractMeta(html, 'property', 'og:title') || seoTitle;
  const ogDescription = extractMeta(html, 'property', 'og:description') || metaDescription;
  const ogImageUrl = extractMeta(html, 'property', 'og:image') || '';

  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const mainHtml = mainMatch ? mainMatch[1] : '';
  const h1 = extractTagText(mainHtml || html, 'h1');
  const title = h1 || seoTitle.replace(/\s*[–—|]\s*GO CAB UK\s*$/i, '').trim();

  // Extract JSON-LD verbatim
  const ldScripts = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  let schemaJson = null;
  let faqSchemaPresent = false;
  let schemaTypes = [];
  let breadcrumbLabel = null;

  if (ldScripts.length > 0) {
    try {
      const parsed = JSON.parse(ldScripts[0][1]);
      schemaJson = parsed;
      const items = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
      schemaTypes = items.map((g) => g['@type']).filter(Boolean);
      faqSchemaPresent = schemaTypes.includes('FAQPage');
      const bc = items.find((g) => g['@type'] === 'BreadcrumbList');
      if (bc && Array.isArray(bc.itemListElement) && bc.itemListElement.length > 0) {
        const last = bc.itemListElement[bc.itemListElement.length - 1];
        if (last && typeof last.name === 'string') {
          breadcrumbLabel = last.name;
        }
      }
      if (ldScripts.length > 1) {
        warnings.push(`${routePath}: found ${ldScripts.length} JSON-LD script blocks; captured first.`);
      }
    } catch (err) {
      warnings.push(`${routePath}: invalid JSON-LD (${err.message})`);
    }
  }

  // Extract image references inside <main> (preserving /src/assets/images/* JPG/WebP/AVIF)
  const imageRefs = [];
  const seenImg = new Set();
  for (const m of mainHtml.matchAll(/<img\b[^>]*>/gi)) {
    const tag = m[0];
    const src = (tag.match(/\bsrc=["']([^"']+)["']/i) || [])[1] || '';
    const alt = decodeHtmlEntities((tag.match(/\balt=["']([^"']*)["']/i) || [])[1] || '');
    if (src && !seenImg.has(src)) {
      seenImg.add(src);
      imageRefs.push({ src, alt });
    }
  }
  const srcsetRefs = [];
  const seenSrcset = new Set();
  for (const m of mainHtml.matchAll(/<source\b[^>]*srcset=["']([^"']+)["'][^>]*>/gi)) {
    const val = m[1].trim();
    if (val && !seenSrcset.has(val)) {
      seenSrcset.add(val);
      srcsetRefs.push(val);
    }
  }

  // Extract unique internal links inside <main> preserving exact trailing slashes
  const internalLinks = [];
  const seenLinks = new Set();
  for (const m of mainHtml.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/gi)) {
    const href = decodeHtmlEntities(m[1]).trim();
    if (href.startsWith('/') && !href.startsWith('//') && !seenLinks.has(href)) {
      seenLinks.add(href);
      internalLinks.push(href);
    }
  }

  const wordCount = mainHtml
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean).length;

  const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
  const h2Count = (mainHtml.match(/<h2[\s>]/gi) || []).length;
  const h3Count = (mainHtml.match(/<h3[\s>]/gi) || []).length;
  const formCount = (mainHtml.match(/<form[\s>]/gi) || []).length;
  const tableCount = (mainHtml.match(/<table[\s>]/gi) || []).length;
  const buttonCount = (mainHtml.match(/<button[\s>]/gi) || []).length;

  const cls = classifyRoute(routePath);
  const hasMeta = Boolean(seoTitle && metaDescription && canonicalUrl && h1);
  const inSitemap = canonicalUrl ? sitemapSet.has(canonicalUrl) : false;
  if (!inSitemap) {
    warnings.push(`${routePath}: canonical URL not found in dist/sitemap.xml`);
  }

  pages.push({
    path: routePath,
    slug: slugFromPath(routePath),
    parent_path: cls.parent_path,
    page_type: 'static_override',
    template: cls.template,
    source_component: cls.source_component,
    is_homepage: cls.is_homepage ? 1 : 0,
    is_locked_system_route: 1,
    status: 'published',
    render_mode: 'prerender_static',
    content_coverage: hasMeta ? 'meta_only' : 'none',
    content_verified_at: null,
    title,
    h1,
    seo: {
      seo_title: seoTitle,
      meta_description: metaDescription,
      canonical_url: canonicalUrl || `${DOMAIN}${routePath}`,
      robots_index: robotsIndex,
      robots_follow: robotsFollow,
      og_title: ogTitle,
      og_description: ogDescription,
      og_image_url: ogImageUrl,
      breadcrumb_label: breadcrumbLabel,
      schema_json: schemaJson,
      internal_links: internalLinks,
      sitemap_include: inSitemap ? 1 : 0,
    },
    media_references: {
      images: imageRefs,
      picture_srcsets: srcsetRefs,
    },
    stats: {
      byte_size: Buffer.byteLength(html, 'utf8'),
      word_count: wordCount,
      h1_count: h1Count,
      h2_count: h2Count,
      h3_count: h3Count,
      img_count: imageRefs.length,
      srcset_count: srcsetRefs.length,
      form_count: formCount,
      table_count: tableCount,
      button_count: buttonCount,
      internal_link_count: internalLinks.length,
      faq_schema_present: faqSchemaPresent,
      schema_types: schemaTypes,
    },
    source_file: path.relative(repoRoot, file).replace(/\\/g, '/'),
    source_checksum: checksum,
  });
}

pages.sort((a, b) => a.path.localeCompare(b.path));

const manifest = {
  schema_version: 1,
  generator: 'backend/scripts/export_existing_pages.mjs',
  domain: DOMAIN,
  route_count: pages.length,
  sitemap_url_count: sitemapUrls.length,
  warnings,
  pages,
};

fs.writeFileSync(outFile, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

console.log(`Exported ${pages.length} routes to ${path.relative(repoRoot, outFile)} (sitemap URLs: ${sitemapUrls.length}, warnings: ${warnings.length}).`);
if (pages.length !== 45) {
  console.warn(`WARNING: Expected 45 routes, found ${pages.length}.`);
}
for (const w of warnings) {
  console.warn(`  [WARN] ${w}`);
}
