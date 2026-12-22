# GO CAB UK — SEO Audit, Semantic Clusters & Keyword Map

Domain: `https://gocabuk.co.uk`  
Stack: React + Vite + TypeScript + Tailwind CSS (lightweight prerendered SPA)

## 1. Existing Project SEO Audit

### Already Implemented
- Unique SEO `<title>` and `<meta name="description">` per route via `src/components/SeoHead.tsx`.
- Canonical URLs, Open Graph, and Twitter Card metadata synced dynamically and during build-time static prerendering (`vite.config.ts`).
- Exactly one `<h1>` per page with semantic HTML5 (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`).
- 10 dedicated root-level airport transfer landing pages (`/heathrow-airport-transfers/` through `/glasgow-airport-transfers/`).
- Prerendered static HTML files emitted under `dist/<route>/index.html`.
- `public/robots.txt` (allowing public pages, disallowing `/admin`) and `public/sitemap.xml`.
- Optimised WebP/AVIF hero images (28–103 KB) and lazy-loaded WebP fleet images (11–14 KB) with explicit `width`/`height`.
- Honest trust compliance: zero fake reviews, ratings, addresses, phone numbers, licences, or invented prices.
- `noindex, nofollow` applied to `/admin` and `/404`.

### Added in This SEO Foundation Pass
- Central machine-readable SEO config (`src/seo/seoArchitecture.ts`) with 7 semantic topical clusters, keyword map (anti-cannibalisation), and Yoast-equivalent checklist.
- Verified official outbound references (`src/data/externalReferences.ts`) covering all 10 official UK airport websites, official Heathrow/Gatwick drop-off guidance, and official GOV.UK PHV licensing standards.
- `Organization` schema (without fake address, telephone, or ratings) on root & homepage, plus `BreadcrumbList` JSON-LD across all secondary templates (`Destinations`, `Routes`, `Services`, `Fleet`, `Corporate`, `About`, `Contact`, `AirportHub`).
- Static redirect readiness (`public/_redirects`) issuing `301` redirects from legacy `/airport-transfers/<slug>` URLs to canonical `/<slug>-transfers/` URLs, plus in-app URL normalization (`history.replaceState`).
- Static `dist/404.html` emitted at build time with `noindex, nofollow`.
- Google Search Console verification tag placeholder in `index.html` (commented out until token is supplied).
- Cross-cluster internal linking across Services, Fleet, Airports, Destinations, and Routes.

## 2. Topical Semantic SEO Clusters

1. **A. Airport Transfers** — Hub `/airport-transfers` + 10 airport landing pages.
2. **B. Airport Pickup and Drop-off** — Terminal meeting points, Short Stay car parks, forecourt drop-off fees.
3. **C. UK City-to-City Transfers** — Hub `/destinations` + 13 UK city guides + `/services/city-to-city-transfers`.
4. **D. Private Taxi Services** — `/our-services`, `/services/private-taxi-transfers`, `/book`.
5. **E. Long-Distance Transfers** — `/services/long-distance-transfers` + 5 major route guides.
6. **F. Vehicle and Luggage Categories** — `/our-fleet` + `/services/family-airport-transfers` (Saloon, Estate, MPV 6/7/8).
7. **G. Corporate Travel** — `/corporate-travel` + `/contact-us`.

## 3. Anti-Cannibalisation Rules

- One distinct **primary keyphrase** per URL (see `KEYWORD_MAP` in `src/seo/seoArchitecture.ts`).
- Airport landing pages own `"<airport> transfers"` queries and terminal pickup/drop-off intent.
- Route pages own `"<origin> to <destination> transfer"` queries.
- City destination pages own `"<city> private hire / airport transfer"` queries.
- Service pages own generic service-type intent (`"long-distance taxi UK"`, `"family airport transfers"`).
- Do not publish thin duplicate city/town pages until verified local partner operator coverage exists.

## 4. Pre-Launch Checklist (Manual Actions Required Before Indexing Live Domain)

1. Uncomment and paste your Google Search Console token into `index.html`.
2. Replace pre-launch contact placeholders in `src/data/siteConfig.ts` with verified UK email, phone, and registered business address.
3. Review draft legal policies (`/privacy-policy`, `/terms-and-conditions`, `/cancellation-policy`) with a UK solicitor.
4. Only add `address`, `telephone`, or `sameAs` fields to `Organization` JSON-LD once real details are live.
5. Submit `https://gocabuk.co.uk/sitemap.xml` in Google Search Console after deployment.
6. Run Lighthouse / PageSpeed Insights against the deployed URL to confirm Core Web Vitals targets (LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1).
