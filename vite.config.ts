import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {DEFAULT_OG_IMAGE, SITE_DOMAIN} from './src/data/siteConfig';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply(_config, env) {
          return env.command === 'build' && !env.isSsrBuild;
        },
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      // Prerenders every public route using the actual React page components via
      // react-dom/server so static HTML includes full headings, content, internal
      // links, FAQs, images, metadata, canonical tags, and page-specific JSON-LD.
      {
        name: 'prerender-seo-routes',
        apply(_config, env) {
          return env.command === 'build' && !env.isSsrBuild;
        },
        async closeBundle(error?: Error): Promise<void> {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const baseIndexPath = path.resolve(distDir, 'index.html');
          if (!fs.existsSync(baseIndexPath)) {
            return;
          }
          const template = fs.readFileSync(baseIndexPath, 'utf-8');
          if (!template.includes('<div id="root"></div>')) {
            throw new Error(
              'Prerender aborted: dist/index.html does not contain the clean <div id="root"></div> placeholder. Run "npm run clean && npm run build" to avoid reusing already-prerendered HTML.'
            );
          }
          const ssrTempDir = path.resolve(__dirname, '.ssr-prerender');
          const ssrOutFile = path.join(ssrTempDir, 'entry-server.mjs');

          const esc = (str: string) =>
            str
              .replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;');

          const serializeJsonLd = (data: unknown) =>
            JSON.stringify(data).replace(/</g, '\\u003c');

          const applySeoToTemplate = (
            baseHtml: string,
            bodyHtml: string,
            seo: {
              title: string;
              description: string;
              canonicalPath: string;
              ogType?: string;
              ogImage?: string;
              ogImageAlt?: string;
              noindex?: boolean;
              jsonLd?: unknown;
            },
            prerenderPath: string
          ): string => {
            const canonicalUrl = `${SITE_DOMAIN}${
              seo.canonicalPath === '/' ? '/' : seo.canonicalPath
            }`;
            const defaultOgImageAlt =
              'Dark blue private hire saloon parked outside a modern UK airport terminal arrivals area';
            const ogImage = seo.ogImage ?? DEFAULT_OG_IMAGE;
            const ogImageAlt = seo.ogImageAlt ?? defaultOgImageAlt;
            const defaultSchema = {
              '@context': 'https://schema.org',
              '@type': 'WebPage',
              name: seo.title,
              description: seo.description,
              url: canonicalUrl,
              isPartOf: {
                '@type': 'WebSite',
                name: 'GO CAB UK',
                url: `${SITE_DOMAIN}/`,
              },
            };

            let html = baseHtml
              .replace(/<title>.*?<\/title>/s, `<title>${esc(seo.title)}</title>`)
              .replace(
                /<meta\s+name="description"\s+content="[^"]*"\s*\/>/s,
                `<meta name="description" content="${esc(seo.description)}" />`
              )
              .replace(
                /<meta\s+name="robots"\s+content="[^"]*"\s*\/>/s,
                `<meta name="robots" content="${seo.noindex ? 'noindex, nofollow' : 'index, follow'}" />`
              )
              .replace(
                /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/s,
                `<link rel="canonical" href="${canonicalUrl}" />`
              )
              .replace(
                /<meta\s+property="og:type"\s+content="[^"]*"\s*\/>/s,
                `<meta property="og:type" content="${esc(seo.ogType ?? 'website')}" />`
              )
              .replace(
                /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/s,
                `<meta property="og:title" content="${esc(seo.title)}" />`
              )
              .replace(
                /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/s,
                `<meta property="og:description" content="${esc(seo.description)}" />`
              )
              .replace(
                /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/s,
                `<meta property="og:url" content="${canonicalUrl}" />`
              )
              .replace(
                /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/s,
                `<meta property="og:image" content="${esc(ogImage)}" />`
              )
              .replace(
                /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/>/s,
                `<meta property="og:image:alt" content="${esc(ogImageAlt)}" />`
              )
              .replace(
                /<meta\s+name="twitter:card"\s+content="[^"]*"\s*\/>/s,
                `<meta name="twitter:card" content="summary_large_image" />`
              )
              .replace(
                /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/s,
                `<meta name="twitter:title" content="${esc(seo.title)}" />`
              )
              .replace(
                /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/s,
                `<meta name="twitter:description" content="${esc(seo.description)}" />`
              )
              .replace(
                /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/s,
                seo.canonicalPath === '/airport-transfers' ||
                  seo.canonicalPath === '/birmingham-airport-transfers/' ||
                  seo.canonicalPath === '/bristol-airport-transfers/' ||
                  seo.canonicalPath === '/corporate-travel' ||
                  seo.canonicalPath === '/destinations' ||
                  seo.canonicalPath === '/destinations/birmingham' ||
                  seo.canonicalPath === '/destinations/bristol' ||
                  seo.canonicalPath === '/destinations/cambridge' ||
                  seo.canonicalPath === '/edinburgh-airport-transfers/' ||
                  seo.canonicalPath === '/heathrow-airport-transfers/' ||
                  seo.canonicalPath === '/london-city-airport-transfers/'
                  ? `<meta name="twitter:image" content="${esc(ogImage)}" />\n    <meta name="twitter:image:alt" content="${esc(ogImageAlt)}" />`
                  : `<meta name="twitter:image" content="${esc(ogImage)}" />`
              )
              .replace(
                /<script\s+type="application\/ld\+json"\s+id="page-jsonld">[\s\S]*?<\/script>/,
                `<script type="application/ld+json" id="page-jsonld">${serializeJsonLd(
                  seo.jsonLd ?? defaultSchema
                )}</script>`
              )
              .replace(
                '<div id="root"></div>',
                () => `<div id="root" data-prerender-path="${esc(prerenderPath)}">${bodyHtml}</div>`
              );

            const heroPreloadSizes: Record<string, string> = {
              '/': '(max-width: 640px) 100vw, 1024px',
              '/airport-transfers': '(max-width: 1023px) 100vw, 480px',
              '/heathrow-airport-transfers/': '(max-width: 1023px) 100vw, 480px',
              '/birmingham-airport-transfers/': '(max-width: 1023px) 100vw, 480px',
              '/bristol-airport-transfers/': '(max-width: 1023px) 100vw, 480px',
              '/corporate-travel': '(max-width: 1023px) 100vw, 480px',
              '/destinations': '(max-width: 1023px) 100vw, 592px',
              '/destinations/birmingham': '(max-width: 1023px) 100vw, 480px',
              '/destinations/bristol': '(max-width: 1023px) 100vw, 480px',
              '/destinations/cambridge': '(max-width: 1023px) 100vw, 480px',
              '/edinburgh-airport-transfers/': '(max-width: 1023px) 100vw, 480px',
              '/london-city-airport-transfers/': '(max-width: 1023px) 100vw, 480px',
            };
            const preloadSizes = heroPreloadSizes[seo.canonicalPath];
            if (preloadSizes) {
              const preloadTag = `    <link rel="preload" as="image" type="image/avif" imagesrcset="/src/assets/images/hero_uk_transfer_480.avif 480w, /src/assets/images/hero_uk_transfer_720.avif 720w, /src/assets/images/hero_uk_transfer_1200.avif 1200w" imagesizes="${preloadSizes}" fetchpriority="high" />\n`;
              html = html.replace('</head>', `${preloadTag}  </head>`);
            }

            return html;
          };

          try {
            const {build} = await import('esbuild');
            const {pathToFileURL} = await import('url');

            fs.mkdirSync(ssrTempDir, {recursive: true});
            await build({
              entryPoints: [path.resolve(__dirname, 'src/entry-server.tsx')],
              bundle: true,
              format: 'esm',
              platform: 'node',
              jsx: 'automatic',
              packages: 'external',
              outfile: ssrOutFile,
              logLevel: 'silent',
            });

            const ssrModule = (await import(
              `${pathToFileURL(ssrOutFile).href}?t=${Date.now()}`
            )) as {
              getPublicRoutes: () => string[];
              renderRoute: (url: string) => {
                html: string;
                seo: {
                  title: string;
                  description: string;
                  canonicalPath: string;
                  ogType?: string;
                  ogImage?: string;
                  ogImageAlt?: string;
                  noindex?: boolean;
                  jsonLd?: unknown;
                } | null;
              };
            };

            for (const routePath of ssrModule.getPublicRoutes()) {
              const {html: bodyHtml, seo} = ssrModule.renderRoute(routePath);
              if (!seo) {
                throw new Error(`Missing <SeoHead> metadata while prerendering ${routePath}`);
              }
              const pageHtml = applySeoToTemplate(template, bodyHtml, seo, routePath);

              if (routePath === '/') {
                fs.writeFileSync(baseIndexPath, pageHtml, 'utf-8');
              } else {
                const targetDir = path.join(distDir, routePath.replace(/^\/|\/$/g, ''));
                fs.mkdirSync(targetDir, {recursive: true});
                fs.writeFileSync(path.join(targetDir, 'index.html'), pageHtml, 'utf-8');
              }
            }

            // Emit a dedicated static 404.html with noindex, nofollow using the real NotFoundPage
            const notFound = ssrModule.renderRoute('/__not-found__');
            const notFoundHtml = applySeoToTemplate(
              template,
              notFound.html,
              {
                title: notFound.seo?.title ?? 'Page Not Found | GO CAB UK',
                description:
                  notFound.seo?.description ??
                  'The page you requested could not be found on GO CAB UK.',
                canonicalPath: '/404',
                noindex: true,
                jsonLd: notFound.seo?.jsonLd,
              },
              '/__not-found__'
            ).replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/>\s*/s, '');
            fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml, 'utf-8');
          } finally {
            fs.rmSync(ssrTempDir, {recursive: true, force: true});
          }
        },
      },
    ],
    build: {
      emptyOutDir: true,
    },
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
