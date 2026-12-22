// src/entry-server.tsx
import { renderToString } from "react-dom/server";

// src/components/Layout.tsx
import { useEffect as useEffect2, useState as useState2 } from "react";
import { Menu, X } from "lucide-react";

// src/data/siteConfig.ts
var SITE_DOMAIN = "https://gocabuk.co.uk";
var DEFAULT_OG_IMAGE = `${SITE_DOMAIN}/src/assets/images/hero_uk_transfer_1797707585356.jpg`;
var SITE_CONFIG = {
  brandName: "GO CAB UK",
  domain: SITE_DOMAIN,
  tagline: "Affordable Rides. Across the UK.",
  heroImage: "/src/assets/images/hero_uk_transfer_1797707585356.jpg",
  heroImageWebp: "/src/assets/images/hero_uk_transfer_1200.webp",
  heroImageWebpMobile: "/src/assets/images/hero_uk_transfer_720.webp",
  heroImageAvif: "/src/assets/images/hero_uk_transfer_1200.avif",
  heroImageAvifMobile: "/src/assets/images/hero_uk_transfer_720.avif",
  heroImageAlt: "Dark blue private hire saloon parked outside a modern UK airport terminal arrivals area",
  defaultOgImage: DEFAULT_OG_IMAGE,
  defaultOgImageAlt: "Dark blue private hire saloon parked outside a modern UK airport terminal arrivals area",
  contactPlaceholders: {
    email: "bookings@gocabuk.co.uk",
    corporateEmail: "corporate@gocabuk.co.uk",
    phoneNotice: "UK contact telephone number to be added before launch",
    addressNotice: "Registered UK business address to be published prior to launch",
    hoursNotice: "Booking enquiries reviewed manually during published launch hours"
  },
  navLinks: [
    { label: "Home", path: "/" },
    { label: "Airport Transfers", path: "/airport-transfers" },
    { label: "Destinations", path: "/destinations" },
    { label: "Our Fleet", path: "/our-fleet" },
    { label: "Our Services", path: "/our-services" },
    { label: "Corporate Travel", path: "/corporate-travel" },
    { label: "About Us", path: "/about-us" },
    { label: "Contact Us", path: "/contact-us" }
  ]
};

// src/router/RouterContext.tsx
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { jsx } from "react/jsx-runtime";
var RouterContext = createContext(null);
function normalizePathname(raw) {
  if (!raw || raw === "/") return "/";
  const cleaned = raw.replace(/\/+$/, "");
  return cleaned === "" ? "/" : cleaned;
}
function RouterProvider({
  children,
  initialUrl
}) {
  const [locationState, setLocationState] = useState(() => {
    if (initialUrl !== void 0) {
      const parsed = new URL(initialUrl, SITE_CONFIG.domain);
      return {
        pathname: normalizePathname(parsed.pathname),
        search: parsed.search
      };
    }
    if (typeof window === "undefined") {
      return { pathname: "/", search: "" };
    }
    return {
      pathname: normalizePathname(window.location.pathname),
      search: window.location.search
    };
  });
  useEffect(() => {
    const onPopState = () => {
      setLocationState({
        pathname: normalizePathname(window.location.pathname),
        search: window.location.search
      });
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);
  const navigate = useCallback((to) => {
    if (to.startsWith("http://") || to.startsWith("https://") || to.startsWith("mailto:")) {
      window.location.href = to;
      return;
    }
    const url = new URL(to, window.location.origin);
    const nextPath = normalizePathname(url.pathname);
    const nextSearch = url.search;
    const nextHash = url.hash;
    if (url.pathname !== window.location.pathname || nextSearch !== window.location.search) {
      window.history.pushState({}, "", `${nextPath}${nextSearch}${nextHash}`);
      setLocationState({ pathname: nextPath, search: nextSearch });
    }
    if (nextHash) {
      const target = document.getElementById(nextHash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);
  const getQueryParam = useCallback(
    (key) => {
      const params = new URLSearchParams(locationState.search);
      return params.get(key) ?? "";
    },
    [locationState.search]
  );
  return /* @__PURE__ */ jsx(
    RouterContext.Provider,
    {
      value: {
        pathname: locationState.pathname,
        search: locationState.search,
        navigate,
        getQueryParam
      },
      children
    }
  );
}
function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error("useRouter must be used inside RouterProvider");
  return ctx;
}
function Link({ to, onClick, children, ...rest }) {
  const { navigate } = useRouter();
  const handleClick = (event) => {
    if (onClick) onClick(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || rest.target === "_blank") {
      return;
    }
    event.preventDefault();
    navigate(to);
  };
  return /* @__PURE__ */ jsx("a", { href: to, onClick: handleClick, ...rest, children });
}

// src/components/Layout.tsx
import { jsx as jsx2, jsxs } from "react/jsx-runtime";
function Layout({ children }) {
  const { pathname } = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState2(false);
  const [copyrightYear, setCopyrightYear] = useState2(2026);
  useEffect2(() => {
    const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
    if (currentYear !== 2026) {
      setCopyrightYear(currentYear);
    }
  }, []);
  useEffect2(() => {
    setMobileMenuOpen(false);
  }, [pathname]);
  useEffect2(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);
  return /* @__PURE__ */ jsxs("div", { className: "flex min-h-screen flex-col bg-white text-[#202B38]", children: [
    /* @__PURE__ */ jsx2(
      "a",
      {
        href: "#main-content",
        className: "sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#10243A] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white",
        children: "Skip to main content"
      }
    ),
    /* @__PURE__ */ jsxs("header", { className: "sticky top-0 z-40 border-b border-[#DCE3EA] bg-white/95 backdrop-blur-sm", children: [
      /* @__PURE__ */ jsxs("div", { className: "mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8", children: [
        /* @__PURE__ */ jsxs(
          Link,
          {
            to: "/",
            className: "text-lg font-bold tracking-tight text-[#10243A] whitespace-nowrap shrink-0",
            "aria-label": "GO CAB UK Home",
            children: [
              "GO CAB ",
              /* @__PURE__ */ jsx2("span", { className: "text-[#0F7E69]", children: "UK" })
            ]
          }
        ),
        /* @__PURE__ */ jsx2(
          "nav",
          {
            "aria-label": "Primary navigation",
            className: "hidden xl:flex items-center gap-5 text-[13px] font-medium text-[#202B38]",
            children: SITE_CONFIG.navLinks.map((link) => {
              const isAirportLanding = link.path === "/airport-transfers" && pathname.endsWith("-airport-transfers");
              const isActive = link.path === "/" ? pathname === "/" : isAirportLanding || pathname === link.path || pathname.startsWith(`${link.path}/`);
              return /* @__PURE__ */ jsx2(
                Link,
                {
                  to: link.path,
                  "aria-current": isActive ? "page" : void 0,
                  className: `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${isActive ? "border-[#16A58A] text-[#10243A] font-semibold" : "border-transparent text-[#506072] hover:text-[#10243A] hover:border-[#DCE3EA]"}`,
                  children: link.label
                },
                link.path
              );
            })
          }
        ),
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 shrink-0", children: [
          /* @__PURE__ */ jsx2(
            Link,
            {
              to: "/book",
              className: "rounded-md bg-[#0F7E69] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white hover:bg-[#0C6957] transition-colors whitespace-nowrap shrink-0",
              children: "Book Now"
            }
          ),
          /* @__PURE__ */ jsx2(
            "button",
            {
              type: "button",
              onClick: () => setMobileMenuOpen((prev) => !prev),
              "aria-expanded": mobileMenuOpen,
              "aria-controls": "mobile-navigation",
              "aria-label": mobileMenuOpen ? "Close navigation menu" : "Open navigation menu",
              className: "inline-flex xl:hidden h-10 w-10 items-center justify-center rounded-md border border-[#DCE3EA] text-[#10243A] hover:bg-[#F3F6F8]",
              children: mobileMenuOpen ? /* @__PURE__ */ jsx2(X, { className: "h-5 w-5", "aria-hidden": "true" }) : /* @__PURE__ */ jsx2(Menu, { className: "h-5 w-5", "aria-hidden": "true" })
            }
          )
        ] })
      ] }),
      mobileMenuOpen && /* @__PURE__ */ jsx2(
        "nav",
        {
          id: "mobile-navigation",
          "aria-label": "Mobile navigation",
          className: "xl:hidden border-t border-[#DCE3EA] bg-white px-4 py-3 sm:px-6",
          children: /* @__PURE__ */ jsx2("ul", { className: "space-y-1", children: SITE_CONFIG.navLinks.map((link) => {
            const isAirportLanding = link.path === "/airport-transfers" && pathname.endsWith("-airport-transfers");
            const isActive = link.path === "/" ? pathname === "/" : isAirportLanding || pathname === link.path || pathname.startsWith(`${link.path}/`);
            return /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(
              Link,
              {
                to: link.path,
                className: `block rounded-md px-3 py-2.5 text-sm font-medium ${isActive ? "bg-[#F3F6F8] text-[#10243A] font-semibold" : "text-[#506072] hover:bg-[#F3F6F8] hover:text-[#10243A]"}`,
                children: link.label
              }
            ) }, link.path);
          }) })
        }
      )
    ] }),
    /* @__PURE__ */ jsx2("main", { id: "main-content", className: "flex-1", children }),
    /* @__PURE__ */ jsx2("footer", { className: "border-t border-[#DCE3EA] bg-[#10243A] text-white", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8", children: [
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("p", { className: "text-lg font-bold tracking-tight text-white", children: [
            "GO CAB ",
            /* @__PURE__ */ jsx2("span", { className: "text-[#4FE0C3]", children: "UK" })
          ] }),
          /* @__PURE__ */ jsx2("p", { className: "mt-2 text-sm text-[#C7D3DF]", children: SITE_CONFIG.tagline }),
          /* @__PURE__ */ jsx2("p", { className: "mt-3 text-xs leading-relaxed text-[#9DB1C6]", children: "Our own fleet. Our own drivers. Direct airport transfers across the UK, with Heathrow Airport transfers as our primary focus." })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx2("h2", { className: "text-sm font-semibold text-white", children: "Navigation" }),
          /* @__PURE__ */ jsxs("ul", { className: "mt-3 space-y-2 text-sm text-[#C7D3DF]", children: [
            /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(Link, { to: "/", className: "hover:text-white", children: "Home" }) }),
            /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(Link, { to: "/airport-transfers", className: "hover:text-white", children: "Airport Transfers" }) }),
            /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(Link, { to: "/destinations", className: "hover:text-white", children: "Destinations" }) }),
            /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(Link, { to: "/our-fleet", className: "hover:text-white", children: "Our Fleet" }) }),
            /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(Link, { to: "/our-services", className: "hover:text-white", children: "Our Services" }) }),
            /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(Link, { to: "/corporate-travel", className: "hover:text-white", children: "Corporate Travel" }) })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx2("h2", { className: "text-sm font-semibold text-white", children: "Popular Airports" }),
          /* @__PURE__ */ jsxs("ul", { className: "mt-3 space-y-2 text-sm text-[#C7D3DF]", children: [
            /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(Link, { to: "/heathrow-airport-transfers/", className: "hover:text-white", children: "Heathrow Airport (LHR)" }) }),
            /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(Link, { to: "/gatwick-airport-transfers/", className: "hover:text-white", children: "Gatwick Airport (LGW)" }) }),
            /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(Link, { to: "/luton-airport-transfers/", className: "hover:text-white", children: "Luton Airport (LTN)" }) }),
            /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(Link, { to: "/stansted-airport-transfers/", className: "hover:text-white", children: "Stansted Airport (STN)" }) }),
            /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(Link, { to: "/london-city-airport-transfers/", className: "hover:text-white", children: "London City Airport (LCY)" }) }),
            /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(Link, { to: "/manchester-airport-transfers/", className: "hover:text-white", children: "Manchester Airport (MAN)" }) }),
            /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(Link, { to: "/birmingham-airport-transfers/", className: "hover:text-white", children: "Birmingham Airport (BHX)" }) }),
            /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(Link, { to: "/bristol-airport-transfers/", className: "hover:text-white", children: "Bristol Airport (BRS)" }) }),
            /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(Link, { to: "/edinburgh-airport-transfers/", className: "hover:text-white", children: "Edinburgh Airport (EDI)" }) }),
            /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(Link, { to: "/glasgow-airport-transfers/", className: "hover:text-white", children: "Glasgow Airport (GLA)" }) })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx2("h2", { className: "text-sm font-semibold text-white", children: "Contact & Legal" }),
          /* @__PURE__ */ jsxs("ul", { className: "mt-3 space-y-2 text-sm text-[#C7D3DF]", children: [
            /* @__PURE__ */ jsxs("li", { children: [
              /* @__PURE__ */ jsx2("span", { className: "text-xs text-[#9DB1C6] block", children: "Enquiries (placeholder):" }),
              /* @__PURE__ */ jsx2("a", { href: `mailto:${SITE_CONFIG.contactPlaceholders.email}`, className: "hover:text-white", children: SITE_CONFIG.contactPlaceholders.email })
            ] }),
            /* @__PURE__ */ jsx2("li", { className: "text-xs text-[#9DB1C6]", children: SITE_CONFIG.contactPlaceholders.phoneNotice }),
            /* @__PURE__ */ jsx2("li", { className: "text-xs text-[#9DB1C6]", children: SITE_CONFIG.contactPlaceholders.addressNotice }),
            /* @__PURE__ */ jsx2("li", { className: "pt-2", children: /* @__PURE__ */ jsx2(Link, { to: "/about-us", className: "hover:text-white", children: "About Us" }) }),
            /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(Link, { to: "/contact-us", className: "hover:text-white", children: "Contact Us" }) }),
            /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(Link, { to: "/privacy-policy", className: "hover:text-white", children: "Privacy Policy" }) }),
            /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(Link, { to: "/terms-and-conditions", className: "hover:text-white", children: "Terms & Conditions" }) }),
            /* @__PURE__ */ jsx2("li", { children: /* @__PURE__ */ jsx2(Link, { to: "/cancellation-policy", className: "hover:text-white", children: "Cancellation Policy" }) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "mt-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-white/15 pt-6 text-xs text-[#9DB1C6]", children: [
        /* @__PURE__ */ jsxs("p", { children: [
          "\xA9 ",
          copyrightYear,
          " GO CAB UK (",
          SITE_CONFIG.domain.replace(/^https?:\/\//, ""),
          "). All rights reserved."
        ] }),
        /* @__PURE__ */ jsx2("div", { className: "flex items-center gap-4", children: /* @__PURE__ */ jsx2(Link, { to: "/sitemap.xml", target: "_blank", rel: "noopener", className: "hover:text-white", children: "XML Sitemap" }) })
      ] })
    ] }) })
  ] });
}

// src/components/SeoHead.tsx
import { createContext as createContext2, useContext as useContext2, useEffect as useEffect3 } from "react";
import { jsx as jsx3 } from "react/jsx-runtime";
var SeoCollectorContext = createContext2(null);
function SeoCollectorProvider({
  collector,
  children
}) {
  return /* @__PURE__ */ jsx3(SeoCollectorContext.Provider, { value: collector, children });
}
function setMetaTag(attribute, key, content) {
  let tag = document.querySelector(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}
function toAbsoluteUrl(value) {
  if (/^https?:\/\//i.test(value)) return value;
  const pathPart = value.startsWith("/") ? value : `/${value}`;
  return `${SITE_CONFIG.domain}${pathPart}`;
}
function SeoHead({
  title,
  description,
  canonicalPath,
  ogType = "website",
  ogImage = SITE_CONFIG.defaultOgImage,
  ogImageAlt = SITE_CONFIG.defaultOgImageAlt,
  noindex = false,
  jsonLd
}) {
  const resolvedOgImage = toAbsoluteUrl(ogImage);
  const collector = useContext2(SeoCollectorContext);
  if (collector) {
    collector.meta = {
      title,
      description,
      canonicalPath,
      ogType,
      ogImage: resolvedOgImage,
      ogImageAlt,
      noindex,
      jsonLd
    };
  }
  useEffect3(() => {
    document.title = title;
    setMetaTag("name", "description", description);
    setMetaTag("name", "robots", noindex ? "noindex, nofollow" : "index, follow");
    const canonicalUrl = `${SITE_CONFIG.domain}${canonicalPath === "/" ? "/" : canonicalPath}`;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
    setMetaTag("property", "og:type", ogType);
    setMetaTag("property", "og:title", title);
    setMetaTag("property", "og:description", description);
    setMetaTag("property", "og:url", canonicalUrl);
    setMetaTag("property", "og:image", resolvedOgImage);
    setMetaTag("property", "og:image:alt", ogImageAlt);
    setMetaTag("name", "twitter:card", "summary_large_image");
    setMetaTag("name", "twitter:title", title);
    setMetaTag("name", "twitter:description", description);
    setMetaTag("name", "twitter:image", resolvedOgImage);
    const scriptId = "page-jsonld";
    let jsonLdScript = document.getElementById(scriptId);
    if (!jsonLdScript) {
      jsonLdScript = document.createElement("script");
      jsonLdScript.id = scriptId;
      jsonLdScript.type = "application/ld+json";
      document.head.appendChild(jsonLdScript);
    }
    const defaultSchema = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: title,
      description,
      url: canonicalUrl,
      isPartOf: {
        "@type": "WebSite",
        name: SITE_CONFIG.brandName,
        url: `${SITE_CONFIG.domain}/`
      }
    };
    jsonLdScript.textContent = JSON.stringify(jsonLd ?? defaultSchema);
  }, [title, description, canonicalPath, ogType, resolvedOgImage, ogImageAlt, noindex, jsonLd]);
  return null;
}
function buildOrganizationSchema() {
  return {
    "@type": "Organization",
    name: SITE_CONFIG.brandName,
    url: `${SITE_CONFIG.domain}/`,
    description: "Direct UK private hire taxi and airport transfer company operating its own fleet and drivers, with Heathrow Airport transfers as our primary focus."
  };
}
function buildBreadcrumbSchema(items) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => {
      const entry = {
        "@type": "ListItem",
        position: idx + 1,
        name: item.name
      };
      if (item.path) {
        entry.item = `${SITE_CONFIG.domain}${item.path === "/" ? "/" : item.path}`;
      }
      return entry;
    })
  };
}

// src/data/externalReferences.ts
var GOV_UK_PHV_REFERENCES = [
  {
    label: "GOV.UK: Private hire vehicle licensing guidance note",
    url: "https://www.gov.uk/government/publications/taxi-and-private-hire-vehicle-licensing-best-practice-guidance/private-hire-vehicle-licensing-guidance-note",
    description: "Official Department for Transport guidance explaining how private hire vehicles and operators are licensed in England."
  },
  {
    label: "GOV.UK: Statutory taxi and private hire vehicle standards",
    url: "https://www.gov.uk/government/publications/statutory-taxi-and-private-hire-vehicle-standards",
    description: "Official national safeguarding and licensing standards published for UK licensing authorities."
  }
];
var LONDON_CITY_DROP_OFF_FEE = {
  baseCharge: "\xA38",
  baseMinutes: 5,
  additionalPerMinute: "\xA31",
  maxStayMinutes: 10,
  paymentDeadline: "midnight the day after the visit",
  verifiedDate: "19 December 2026",
  officialUrl: "https://www.londoncityairport.com/parking/drop-off"
};
var AIRPORT_OFFICIAL_REFERENCES = {
  "heathrow-airport": [
    {
      label: "Official Heathrow Airport website",
      url: "https://www.heathrow.com",
      description: "Live flight departures, arrivals, and terminal maps."
    },
    {
      label: "Heathrow Terminal Drop-Off Charge guidance",
      url: "https://www.heathrow.com/transport-and-directions/terminal-drop-off-charge",
      description: "Official rules, fees, and payment deadline for terminal forecourt drop-offs."
    },
    {
      label: "Heathrow Official Parking (Terminal Parking, formerly Short Stay)",
      url: "https://www.heathrow.com/transport-and-directions/heathrow-parking",
      description: "Official parking, arrival pickup car parks, and Terminal 4 updates."
    },
    {
      label: "Heathrow driving & road access directions",
      url: "https://www.heathrow.com/transport-and-directions/by-car",
      description: "Official terminal road approach guidance from the M4 and M25."
    },
    {
      label: "Heathrow transport & directions hub",
      url: "https://www.heathrow.com/transport-and-directions",
      description: "Official overview of public transport, rail, coach, and road options."
    }
  ],
  "gatwick-airport": [
    {
      label: "Official London Gatwick Airport website",
      url: "https://www.gatwickairport.com",
      description: "Live flight status and North/South Terminal passenger guidance."
    },
    {
      label: "Gatwick drop-off charges & forecourt rules",
      url: "https://www.gatwickairport.com/transport-options/drop-off.html",
      description: "Official forecourt drop-off charges, payment rules, and free alternatives."
    },
    {
      label: "Gatwick official parking & arrival pickup",
      url: "https://www.gatwickairport.com/parking.html",
      description: "Official Short Stay and Long Stay car park options for North and South Terminals."
    },
    {
      label: "Gatwick driving & road access information",
      url: "https://www.gatwickairport.com/transport-options/driving.html",
      description: "Official M23/A23 approach directions and terminal access notes."
    },
    {
      label: "Gatwick rail & onward transport links",
      url: "https://www.gatwickairport.com/transport-options/train.html",
      description: "Official Gatwick Airport rail station and public transport guidance."
    },
    {
      label: "Gatwick coach services",
      url: "https://www.gatwickairport.com/business/commuter/coach.html",
      description: "Official coach transport overview serving Gatwick North and South Terminals."
    },
    {
      label: "National Express Gatwick Airport coaches",
      url: "https://www.nationalexpress.com/en/airports/gatwick",
      description: "Direct coach services to Central London, Brighton, Heathrow, and UK towns."
    }
  ],
  "luton-airport": [
    {
      label: "Official London Luton Airport website",
      url: "https://www.london-luton.co.uk",
      description: "Official terminal maps, live arrivals, and passenger updates."
    },
    {
      label: "Luton Airport dropping-off guidance & charges",
      url: "https://www.london-luton.co.uk/to-and-from-lla/dropping-off",
      description: "Official Drop Off & Pick Up zone rules, charges, and free Long Stay alternative."
    },
    {
      label: "Luton Airport picking-up arrangements",
      url: "https://www.london-luton.co.uk/to-and-from-lla/picking-up",
      description: "Official arrival collection areas and car park pickup guidance."
    },
    {
      label: "Luton Airport official parking",
      url: "https://www.london-luton.co.uk/parking",
      description: "Short Stay, Mid Stay, and Long Stay parking information."
    },
    {
      label: "Luton Airport transport options",
      url: "https://www.london-luton.co.uk/to-and-from-lla",
      description: "Official directions, DART rail link, bus, and road transport information."
    },
    {
      label: "Luton DART rail shuttle (London Luton Airport)",
      url: "https://www.london-luton.co.uk/to-and-from-lla/trains/luton-dart",
      description: "Official Luton DART shuttle guidance linking Luton Airport Parkway to the terminal."
    },
    {
      label: "National Express Luton Airport coaches",
      url: "https://www.nationalexpress.com/en/airports/luton",
      description: "Direct coach connections between Luton Airport, Central London, and UK cities."
    }
  ],
  "stansted-airport": [
    {
      label: "Official London Stansted Airport website",
      url: "https://www.stanstedairport.com",
      description: "Official flight updates, terminal information, and passenger guidance."
    },
    {
      label: "Stansted pick-up, drop-off & Express Set Down",
      url: "https://www.stanstedairport.com/getting-to-and-from/pick-up-and-drop-off/",
      description: "Official Express Set Down charges, Short Stay zones, and free Mid Stay alternative."
    },
    {
      label: "Stansted getting to and from the airport",
      url: "https://www.stanstedairport.com/getting-to-and-from/",
      description: "Official road directions off the M11 and onward rail/coach links."
    },
    {
      label: "National Express Stansted Airport coaches",
      url: "https://www.nationalexpress.com/en/airports/stansted",
      description: "Direct coach services linking Stansted with London, Cambridge, and East Anglia."
    }
  ],
  "london-city-airport": [
    {
      label: "Official London City Airport website",
      url: "https://www.londoncityairport.com",
      description: "Official arrivals, departures, and Docklands passenger guidance."
    },
    {
      label: "London City Airport drop-off charges & rules",
      url: "https://www.londoncityairport.com/parking/drop-off",
      description: "Official drop-off fee terms, maximum stay rules, and payment deadline (always verify current charges before travel)."
    },
    {
      label: "London City Airport getting to and from",
      url: "https://www.londoncityairport.com/getting-to-and-from",
      description: "Official DLR, road access, and Docklands transport information."
    },
    {
      label: "Transport for London (TfL) ways to travel",
      url: "https://tfl.gov.uk/help-with-travel/ways-to-travel",
      description: "Official London public transport overview including DLR, Elizabeth line, and bus routes."
    }
  ],
  "manchester-airport": [
    {
      label: "Official Manchester Airport website",
      url: "https://www.manchesterairport.co.uk",
      description: "Official flight status, terminal guidance, and passenger updates."
    },
    {
      label: "Manchester Airport Terminal 1 closure & Ryanair check-in notice",
      url: "https://www.manchesterairport.co.uk/at-the-airport/terminal-1/",
      description: "Official guidance confirming Terminal 1 departures lounge is closed and explaining the Ryanair check-in hall arrangement."
    },
    {
      label: "Manchester Airport: Which terminal?",
      url: "https://www.manchesterairport.co.uk/which-terminal/",
      description: "Check which terminal serves your airline (Terminals 2 and 3)."
    },
    {
      label: "Manchester Airport Terminal 2 guide",
      url: "https://www.manchesterairport.co.uk/at-the-airport/terminal-2/",
      description: "Official Terminal 2 departures, arrivals, and facilities."
    },
    {
      label: "Manchester Airport Terminal 3 guide",
      url: "https://www.manchesterairport.co.uk/at-the-airport/terminal-3/",
      description: "Official Terminal 3 departures, arrivals, and facilities."
    },
    {
      label: "Manchester Airport pick-up & drop-off zones",
      url: "https://www.manchesterairport.co.uk/getting-to-and-from/pick-up-and-drop-off/",
      description: "Official drop-off charges, pickup car parks, and free drop-off alternatives."
    },
    {
      label: "Manchester Airport transport & directions",
      url: "https://www.manchesterairport.co.uk/getting-to-and-from/",
      description: "Official M56 road directions, rail station, Metrolink tram, and bus links."
    },
    {
      label: "National Express Manchester Airport coaches",
      url: "https://www.nationalexpress.com/en/airports/manchester",
      description: "Direct coach routes connecting Manchester Airport across Northern England."
    }
  ],
  "birmingham-airport": [
    {
      label: "Official Birmingham Airport website",
      url: "https://www.birminghamairport.co.uk",
      description: "Official live flight status, terminal facilities, and travel updates."
    },
    {
      label: "Birmingham Airport drop-off & pick-up guidance",
      url: "https://www.birminghamairport.co.uk/parking/drop-off-and-pick-up/",
      description: "Official arrival pickup and departure drop-off options and charges."
    },
    {
      label: "Birmingham Airport Drop Off Car Park",
      url: "https://www.birminghamairport.co.uk/parking/drop-off-car-park/",
      description: "Official Drop Off Car Park location, access rules, and free alternatives."
    },
    {
      label: "National Express Birmingham Airport coaches",
      url: "https://www.nationalexpress.com/en/airports/birmingham",
      description: "Direct coach services connecting Birmingham Airport across the Midlands and UK."
    }
  ],
  "bristol-airport": [
    {
      label: "Official Bristol Airport website",
      url: "https://www.bristolairport.co.uk",
      description: "Official arrivals, departures, and terminal passenger updates."
    },
    {
      label: "Bristol Airport drop-off & pick-up information",
      url: "https://www.bristolairport.co.uk/parking/drop-off-and-pick-up/",
      description: "Official Drop & Go and Short Stay & Pick Up rules and charges."
    },
    {
      label: "Bristol Airport free Waiting Zone",
      url: "https://www.bristolairport.co.uk/parking/waiting-zone/",
      description: "Official free alternative waiting area for drivers collecting passengers."
    },
    {
      label: "National Express Bristol Airport coaches",
      url: "https://www.nationalexpress.com/en/airports/bristol",
      description: "Direct coach routes connecting Bristol Airport with UK cities and towns."
    }
  ],
  "edinburgh-airport": [
    {
      label: "Official Edinburgh Airport website",
      url: "https://www.edinburghairport.com",
      description: "Official flight updates, terminal guidance, and passenger services."
    },
    {
      label: "Edinburgh Airport drop-off & pickup charges",
      url: "https://www.edinburghairport.com/edinburgh-airport-parking/drop-off",
      description: "Official multi-storey Pickup & Dropoff zone rules and current tariffs."
    },
    {
      label: "Edinburgh Airport transport links",
      url: "https://www.edinburghairport.com/transport-links",
      description: "Official tram, bus, taxi, and A8 road access guidance."
    },
    {
      label: "Edinburgh Trams official website",
      url: "https://edinburghtrams.com/",
      description: "Official tram routes, stops, and fare information between the airport and city centre."
    },
    {
      label: "National Express Edinburgh Airport coaches",
      url: "https://www.nationalexpress.com/en/airports/edinburgh",
      description: "Coach services connecting Edinburgh Airport with destinations across Scotland and the UK."
    }
  ],
  "glasgow-airport": [
    {
      label: "Official Glasgow Airport website",
      url: "https://www.glasgowairport.com",
      description: "Official passenger guidance, live flights, and terminal facilities."
    },
    {
      label: "Glasgow Airport pick-up & drop-off information",
      url: "https://www.glasgowairport.com/to-and-from/pick-up-and-drop-off/",
      description: "Official M8 forecourt drop-off, pickup car park rules, and free alternatives."
    },
    {
      label: "Glasgow Airport Express (Service 500) \u2014 First Bus",
      url: "https://www.firstbus.co.uk/greater-glasgow/routes-and-maps/glasgow-airport-express",
      description: "Official express bus service connecting Glasgow Airport with Glasgow city centre."
    },
    {
      label: "National Express Glasgow Airport coaches",
      url: "https://www.nationalexpress.com/en/airports/glasgow",
      description: "Coach connections serving Glasgow Airport and onward UK routes."
    }
  ]
};

// src/data/airports.ts
var AIRPORTS = [
  {
    slug: "heathrow-airport",
    routePath: "/heathrow-airport-transfers/",
    name: "Heathrow Airport",
    iata: "LHR",
    region: "London & South East",
    h1: "Affordable Heathrow Airport Transfers",
    seoTitle: "Heathrow Airport Transfers (LHR) \u2013 Private Hire | GO CAB UK",
    metaDescription: "Request affordable Heathrow Airport transfers for Terminals 2, 3, 4 and 5. Pre-booked private hire quotes to Central London, Gatwick, and UK destinations.",
    cardExcerpt: "Pre-booked transfers across Terminals 2, 3, 4 and 5, with clear pickup car park guidance and M4/M25 access notes.",
    intro: "Book Heathrow Airport transfers in advance for Terminals 2, 3, 4 and 5 with GO CAB UK\u2019s own fleet and drivers. Request a clear written quote for your UK journey.",
    pickupInfo: "Pre-booked arrivals cannot collect on Heathrow forecourts. Terminals 2, 3 and 5 typically use Terminal Parking (formerly Short Stay Parking). Terminal 4 uses alternative pickup areas during redevelopment. GO CAB UK confirms your exact meeting point directly.",
    dropoffInfo: "Departing passengers are dropped outside their terminal on the departures forecourt. Heathrow charges vehicles entering these ramps. Any applicable drop-off or parking charge is set out clearly in your written quote before you confirm.",
    roadAccess: "Terminals 2 and 3 sit in the central area via the M4 Junction 4 tunnel. Terminal 4 uses the A30 and A3044, while Terminal 5 joins M25 Junction 14. Central London trips usually use the M4 and A4.",
    terminals: [
      {
        name: "Heathrow Terminal 2 (The Queen\u2019s Terminal)",
        pickupNote: "Used primarily by Star Alliance carriers and several European and transatlantic airlines. Arrival collections are typically arranged in Terminal Parking (formerly Short Stay Parking) for Terminal 2; GO CAB UK confirms exact meeting instructions directly.",
        dropoffNote: "Departures drop-off sits on the upper forecourt outside Level 5 Departures (check-in zones A\u2013J). Follow the airport\u2019s overhead digital screens to confirm your airline\u2019s exact check-in zone."
      },
      {
        name: "Heathrow Terminal 3",
        pickupNote: "Handles long-haul services to North America, Asia, Australia, and select European destinations. Pre-booked collections are typically coordinated in Terminal Parking (formerly Short Stay Parking) for Terminal 3; GO CAB UK confirms the exact meeting point directly.",
        dropoffNote: "Reached via the same central tunnel as Terminal 2, so allow extra buffer time during busy morning bank arrivals when tunnel traffic slows."
      },
      {
        name: "Heathrow Terminal 4",
        pickupNote: "Serves SkyTeam and international airlines on Heathrow\u2019s southern edge. Due to redevelopment, alternative pickup areas\u2014such as Terminal 4 Park & Ride Zone A or Priority Pick-Up\u2014may apply. GO CAB UK confirms the exact collection point directly.",
        dropoffNote: "Accessed via Southern Perimeter Road and A3044 rather than the central M4 tunnel \u2014 double-check Terminal 4 on your itinerary so your driver follows the current airport approach signage."
      },
      {
        name: "Heathrow Terminal 5",
        pickupNote: "Home primarily to British Airways and Iberia flights. Pre-booked collections are typically arranged in Terminal Parking (formerly Short Stay Parking) for Terminal 5, linked to the ground-floor arrivals hall; GO CAB UK confirms exact bay directions directly.",
        dropoffNote: "Direct motorway entry from M25 Junction 14 serves the upper-level departures forecourt. All T5 main, B, and C gate arrivals clear customs into the main T5 arrivals building."
      }
    ],
    keyTransfers: [
      {
        title: "Heathrow to Central London Transfers",
        distanceNote: "Approx. 15\u201318 road miles",
        corridor: "M4 / A4 Great West Road corridor",
        description: "Direct door-to-door transfers from any Heathrow terminal to Central London hotels, offices, rail termini (Paddington, Euston, St Pancras), or residential postcodes. Central London Congestion Charge and kerbside stopping rules are accounted for inside your written quotation.",
        destinationPrefill: "Central London",
        routeSlug: "heathrow-to-central-london"
      },
      {
        title: "Heathrow to Gatwick Airport Transfers",
        distanceNote: "Approx. 42 road miles",
        corridor: "M25 orbital motorway and M23 spur",
        description: "Avoid dragging suitcases through Central London rail interchanges when connecting between Heathrow and Gatwick North or South Terminals. Always include both terminal numbers and leave a generous buffer for M25 south-west traffic and airport check-in deadlines.",
        destinationPrefill: "Gatwick Airport",
        routeSlug: "heathrow-to-gatwick"
      },
      {
        title: "Heathrow to Other UK Destinations",
        distanceNote: "Direct regional & long-distance",
        corridor: "M40, M4, M1, M6 & M25 corridors",
        description: "Submit enquiries for direct private hire travel from Heathrow to Oxford, Cambridge, Reading, Windsor, Bath, Bristol, Birmingham, Cardiff, Manchester, and university towns across the UK. Rest stops can be requested on longer motorway drives inside the booking notes.",
        destinationPrefill: "Oxford",
        routeSlug: "heathrow-to-manchester"
      }
    ],
    popularDestinations: [
      { name: "Central London", approximateNote: "Approx. 15\u201318 miles east via M4/A4", slug: "london" },
      { name: "Hounslow", approximateNote: "Approx. 3\u20135 miles east via A4 / Great West Road" },
      { name: "Hayes", approximateNote: "Approx. 3\u20134 miles north via A408 / M4 J4" },
      { name: "Slough", approximateNote: "Approx. 8\u201310 miles west via M4 / A4" },
      { name: "Windsor", approximateNote: "Approx. 10\u201312 miles west via M4 / A308" },
      { name: "Gatwick Airport", approximateNote: "Approx. 42 miles south via M25/M23" },
      { name: "Oxford", approximateNote: "Approx. 46 miles north-west via M40", slug: "oxford" },
      { name: "Cambridge", approximateNote: "Approx. 70 miles north-east via M25/M11", slug: "cambridge" },
      { name: "Bristol", approximateNote: "Approx. 102 miles west via M4", slug: "bristol" },
      { name: "Birmingham", approximateNote: "Approx. 110 miles north-west via M40", slug: "birmingham" },
      { name: "Cardiff", approximateNote: "Approx. 136 miles west via M4", slug: "cardiff" },
      { name: "Manchester", approximateNote: "Approx. 195 miles north via M40/M6", slug: "manchester" }
    ],
    relatedRouteSlugs: ["heathrow-to-central-london", "heathrow-to-gatwick", "heathrow-to-manchester"],
    faqs: [
      {
        question: "Which Heathrow terminal should I enter when requesting a quote?",
        answer: "Enter Terminal 2, 3, 4 or 5 alongside your flight number. Terminals 4 and 5 use separate perimeter roads from Terminals 2 and 3. Listing the exact terminal helps our team plan the right approach and pickup car park."
      },
      {
        question: "Do you show instant prices for a Heathrow Airport taxi?",
        answer: "No. We do not display estimated or invented prices. Every enquiry is reviewed manually so our team can confirm fleet availability and send a clear written fixed-fare quotation before you choose to proceed."
      },
      {
        question: "How do Heathrow terminal drop-off and car park fees work?",
        answer: "Heathrow charges vehicles entering the departures forecourt ramp. Arrival collections use designated car parks such as Terminal Parking (formerly Short Stay Parking) or Terminal 4 alternative areas. Applicable charges appear clearly in your written quotation before confirmation."
      },
      {
        question: "Can I request Heathrow Airport transfers to Hounslow, Hayes, Slough, or Windsor?",
        answer: "Yes. You can enquire for Hounslow, Hayes, Slough, Windsor, and nearby Berkshire or West London postcodes. Availability is checked directly across our own fleet before any booking is confirmed."
      },
      {
        question: "How much time should I leave for a Heathrow to Gatwick Airport transfer?",
        answer: "The drive is roughly 42 miles via the M25 and M23. South-west M25 traffic can slow at peak times. Leave generous room for immigration, baggage, and check-in, and include both flight times and terminals."
      },
      {
        question: "How do Heathrow to Central London transfers handle Congestion Charge and hotels?",
        answer: "If your Central London destination postcode falls inside the Congestion Charge zone, your manual quotation will explain how it is handled. Drivers drop off as close to your hotel or office entrance as local kerbside and red-route stopping rules allow."
      },
      {
        question: "What happens if my flight into Heathrow is delayed?",
        answer: "Include your flight number so the GO CAB UK team can plan around your arrival timing. GO CAB UK does not offer a fixed waiting-time guarantee. Exact waiting-time and parking terms are confirmed in writing before you book."
      },
      {
        question: "Which vehicle size should I pick for Heathrow private hire with suitcases?",
        answer: "A Saloon fits 4 passengers and 2 suitcases; an Estate holds 4 passengers and 4 suitcases. MPV 6, 7, or 8 seaters suit larger groups or extra bags. If unsure, choose vehicle recommendation and list bulky items."
      }
    ]
  },
  {
    slug: "gatwick-airport",
    routePath: "/gatwick-airport-transfers/",
    name: "Gatwick Airport",
    iata: "LGW",
    region: "London & South East",
    h1: "Gatwick Airport Transfers",
    seoTitle: "Gatwick Airport Transfers (LGW) \u2013 Quotes | GO CAB UK",
    metaDescription: "Request affordable Gatwick Airport (LGW) private hire quotes for North and South Terminals. Transfers to London, Brighton, Heathrow, Sussex, and Surrey.",
    cardExcerpt: "North and South Terminal private hire guides serving London, Brighton, Heathrow, Surrey, and Sussex.",
    intro: "Located south of London in West Sussex beside Crawley, London Gatwick is one of the UK\u2019s busiest hubs for European leisure flights, charter services, and long-haul routes across its North and South Terminals. Submit your journey details for a direct written quotation from GO CAB UK\u2019s own fleet.",
    pickupInfo: "Pre-booked arrival collections are coordinated through the authorised Short Stay Car Park serving either North Terminal or South Terminal. Because both buildings sit on separate road loops linked inside by a free 24/7 inter-terminal shuttle, always confirm your landing terminal and flight number.",
    dropoffInfo: "Departures set down in the designated North or South Terminal forecourt drop-off zones. As verified on 20 December 2026, Gatwick charges \xA310 for up to 10 minutes, \xA31 per additional minute up to 20 minutes, and \xA330 maximum (30-minute limit), payable by midnight the day after travel. Fees are set by the airport, may change, and are disclosed clearly in your written quotation separately from the transfer fare.",
    roadAccess: "Gatwick links immediately onto M23 Junction 9, giving direct northbound access to M25 Junction 7 for Greater London, Surrey, Kent, and Heathrow, and straight southbound travel along the M23 and A23 towards Crawley, Brighton, and the South Coast.",
    terminals: [
      {
        name: "Gatwick North Terminal",
        pickupNote: "Used by airlines including easyJet (selected routes), Emirates, TUI, and several long-haul carriers. Private hire collections are normally directed to the designated Short Stay car park level beside North Terminal.",
        dropoffNote: "Reached via the northern spur off M23 Junction 9 onto the North Terminal forecourt set-down lane. Check your booking confirmation as some airlines operate from both terminals."
      },
      {
        name: "Gatwick South Terminal",
        pickupNote: "Houses the mainline Gatwick Airport rail station alongside check-in desks for British Airways (selected services), Vueling, and European carriers. Pre-booked cars meet inside South Terminal Short Stay parking.",
        dropoffNote: "Direct loop road access serves the South Terminal departures forecourt outside the upper-level check-in entrance."
      }
    ],
    guideSections: [
      {
        heading: "Airport Charges, Short Stay Parking & Free Alternatives",
        paragraphs: [
          "Gatwick\u2019s designated terminal drop-off zones use Automatic Number Plate Recognition (ANPR) cameras rather than barriers. Charges apply solely to airport access and are separate from GO CAB UK transfer fares \u2014 any applicable drop-off or short-stay car park charge is disclosed clearly inside your manual written quotation before you confirm.",
          "Airport tariffs can change without notice, so passengers dropping off privately can check Gatwick\u2019s official drop-off page for current fees and payment deadlines. Travellers wishing to avoid the forecourt fee altogether may use Gatwick\u2019s Long Stay car park free for up to two hours, with a complimentary shuttle bus to the terminals."
        ]
      },
      {
        heading: "Inter-Terminal Shuttle, Rail & Coach Alternatives",
        paragraphs: [
          "Moving between North and South Terminals landside is straightforward via Gatwick\u2019s free 24/7 automated inter-terminal shuttle. Gatwick Airport railway station sits inside South Terminal, so North Terminal arrivals using rail take the shuttle first."
        ],
        bullets: [
          "Train services \u2014 Thameslink, Southern, and Gatwick Express run direct routes between South Terminal station, Central London, and Brighton. Practical for solo travellers carrying light bags near mainline stations.",
          "Coach services \u2014 National Express and other coach operators run direct connections from both terminals to Brighton, Heathrow, Central London, and regional UK towns.",
          "Pre-booked private hire \u2014 useful for families, groups sharing one vehicle, late-night landings, bulky holiday luggage, or door-to-door addresses across Sussex, Surrey, and Kent."
        ]
      },
      {
        heading: "Nearby Towns & Regional Coverage",
        paragraphs: [
          "Alongside London and coastal runs, passengers regularly request Gatwick private hire quotes for nearby West Sussex and Surrey towns including Crawley, Horley, Redhill, Reigate, Horsham, East Grinstead, and Guildford, as well as Brighton, Hove, Worthing, and Eastbourne.",
          "Availability for every town and postcode is checked manually across our own fleet before confirmation. GO CAB UK does not guarantee coverage or instant dispatch for any location without confirming vehicle availability."
        ]
      },
      {
        heading: "Choosing the Right Vehicle & Booking Process",
        paragraphs: [
          "A Saloon suits up to 4 passengers and 2 suitcases, ideal for short city breaks or solo business flyers. An Estate accommodates up to 4 passengers and 4 suitcases, while MPV 6, 7, and 8 seater vehicles let larger families keep everyone, checked bags, and folding pushchairs together.",
          "Every enquiry is reviewed manually so our team can confirm vehicle space, fleet availability, and any airport charges before emailing your fixed-fare written quotation. No payment is taken on enquiry."
        ]
      }
    ],
    keyTransfers: [
      {
        title: "Gatwick to Heathrow Transfers",
        distanceNote: "Approx. 42 road miles",
        corridor: "M23 northbound & M25 orbital",
        description: "Direct road connection between Gatwick North/South and Heathrow Terminals 2\u20135 without carrying bags through Central London stations.",
        destinationPrefill: "Heathrow Airport",
        routeSlug: "gatwick-to-heathrow"
      },
      {
        title: "Gatwick to Brighton & South Coast",
        distanceNote: "Approx. 28 road miles",
        corridor: "M23 / A23 southbound",
        description: "Popular with seafront hotel guests, Sussex university students, and families heading to Brighton, Hove, Worthing, or Eastbourne.",
        destinationPrefill: "Brighton",
        routeSlug: "gatwick-to-brighton"
      },
      {
        title: "Gatwick to Central London",
        distanceNote: "Approx. 28\u201332 road miles",
        corridor: "A23 / M23 northbound",
        description: "Convenient door-to-door transport into South, Central, or West London for late-night arrivals or luggage-heavy groups.",
        destinationPrefill: "Central London"
      }
    ],
    popularDestinations: [
      { name: "Central London", approximateNote: "Approx. 28\u201332 miles north via A23/M23", slug: "london" },
      { name: "Crawley & Horley", approximateNote: "Local West Sussex & Surrey towns beside LGW" },
      { name: "Redhill & Reigate", approximateNote: "North via M23 / A23 corridor in Surrey" },
      { name: "Brighton", approximateNote: "Approx. 28 miles south via M23/A23" },
      { name: "Heathrow Airport", approximateNote: "Approx. 42 miles north-west via M25" },
      { name: "Oxford", approximateNote: "Approx. 78 miles north-west via M25/M40", slug: "oxford" },
      { name: "Cambridge", approximateNote: "Approx. 92 miles north via M25/M11", slug: "cambridge" },
      { name: "Bristol", approximateNote: "Approx. 135 miles west via M25/M4", slug: "bristol" }
    ],
    relatedRouteSlugs: ["gatwick-to-heathrow", "gatwick-to-brighton", "heathrow-to-gatwick"],
    relatedServiceSlugs: ["airport-transfers", "family-airport-transfers", "long-distance-transfers"],
    faqs: [
      {
        question: "Does it matter whether I land at Gatwick North or South Terminal?",
        answer: "Yes. North and South Terminals use separate road exits and Short Stay car parks. Stating the correct terminal and flight number helps avoid pickup delays. Both terminals are linked landside by a free 24/7 inter-terminal shuttle."
      },
      {
        question: "How is Gatwick\u2019s terminal drop-off charge handled in my quotation?",
        answer: "As checked on 20 December 2026, Gatwick charges \xA310 for up to 10 minutes at the forecourt drop-off zones (\xA31 per extra minute up to 20 minutes, max \xA330 / 30 minutes). Airport charges are separate from our transfer fare and are stated clearly in your written quotation before confirmation."
      },
      {
        question: "Is there a free drop-off alternative at Gatwick Airport?",
        answer: "Yes. Gatwick\u2019s official guidance notes drivers can use Long Stay car parks free for up to two hours and take the complimentary shuttle bus to either terminal. Check Gatwick\u2019s official site for current rules before travel."
      },
      {
        question: "Which Gatwick terminal has the railway station?",
        answer: "Gatwick Airport railway station sits inside South Terminal, serving Thameslink, Southern, and Gatwick Express routes. North Terminal passengers comparing rail first use the free inter-terminal shuttle."
      },
      {
        question: "Do you cover early-morning pickups from Crawley, Horley, Redhill, and Brighton?",
        answer: "Enquiries from Crawley, Horley, Redhill, Horsham, Brighton, Guildford, and surrounding towns are welcome. Fleet availability is checked manually on every request."
      }
    ]
  },
  {
    slug: "luton-airport",
    routePath: "/luton-airport-transfers/",
    name: "Luton Airport",
    iata: "LTN",
    region: "London & South East",
    h1: "Luton Airport Transfers",
    seoTitle: "Luton Airport Transfers (LTN) \u2013 Quotes | GO CAB UK",
    metaDescription: "Pre-book Luton Airport (LTN) private hire taxi enquiries across Bedfordshire, Hertfordshire, Milton Keynes, Cambridge, and North London.",
    cardExcerpt: "Single-terminal private hire guidance off M1 Junction 10 for North London, Bedfordshire, and Cambridge.",
    intro: "London Luton Airport operates a single compact passenger terminal just east of Luton town centre, serving European city breaks, leisure charters, and early-morning departures. A pre-booked private hire transfer takes you directly door-to-door without changing between mainline trains and the Luton DART shuttle.",
    pickupInfo: "Arrival collections are coordinated in the designated car park pickup areas close to the single terminal exit walkway (such as the Drop Off & Pick Up zone or authorised short-stay bays). Exact meeting directions and operator contact details are provided once your booking is confirmed.",
    dropoffInfo: "Departures drop off at the terminal-adjacent Drop Off & Pick Up zone. As verified on 20 December 2026, Luton charges \xA39 for up to 12 minutes, plus \xA31 per additional minute up to a 30-minute maximum stay, using barrier-free ANPR cameras with online payment by midnight the day after travel. Airport fees are separate from GO CAB UK transfer fares and disclosed in your written quote.",
    roadAccess: "Located just off M1 Junction 10 via the A1081 dual carriageway, linking Luton directly to North and West London, St Albans, Watford, Milton Keynes, Bedford, and east along the A505 towards Cambridge.",
    terminals: [
      {
        name: "Luton Single Main Terminal",
        pickupNote: "All commercial arrivals exit through one arrivals hall into a compact forecourt plaza. Private hire pickups use the designated nearby car park zones to keep kerbside lanes clear.",
        dropoffNote: "Follow A1081 signage for the Drop Off & Pick Up zone. Early-morning departure waves and school holidays can create queues, so allow extra buffer time."
      }
    ],
    guideSections: [
      {
        heading: "Drop-Off Charges, Parking & Free Long Stay Option",
        paragraphs: [
          "Luton\u2019s Drop Off & Pick Up area operates cashless ANPR monitoring with no exit barriers. Airport charges can change over time, so drivers and passengers should check the official Luton Airport dropping-off page for current tariffs and deadlines. GO CAB UK separates airport access charges from the vehicle fare and states any applicable fees inside your written quotation.",
          "For passengers wanting to avoid the terminal-zone charge, Luton\u2019s Long Stay Car Park (postcode LU2 9NW) offers free parking for up to two hours with a complimentary shuttle bus to the terminal. Note that shuttle transfers add extra time compared with direct kerbside set-down."
        ]
      },
      {
        heading: "Luton DART, Rail & Coach Alternatives",
        paragraphs: [
          "London Luton Airport does not have a mainline railway station built inside the terminal building. Instead, rail travellers use Luton Airport Parkway station and connect via the Luton DART automated shuttle."
        ],
        bullets: [
          "Luton DART \u2014 links Luton Airport Parkway directly to the terminal. As verified on 20 December 2026, a standalone adult single DART ticket costs \xA34.90 (fares are subject to change; included when purchasing an integrated National Rail ticket to or from Luton Airport).",
          "Coach services \u2014 National Express and other operators run direct coaches between the terminal forecourt, Central London, and regional towns.",
          "Pre-booked private hire \u2014 removes station transfers with checked suitcases, prams, or late-night landings across Bedfordshire, Hertfordshire, Buckinghamshire, and North London."
        ]
      },
      {
        heading: "Nearby Towns & Practical Coverage",
        paragraphs: [
          "Common Luton Airport enquiries cover Luton, Dunstable, Harpenden, St Albans, Watford, Hitchin, Stevenage, Bedford, Milton Keynes, and cross-county journeys toward Cambridge and North/Central London.",
          "Availability across our own fleet is checked manually for every pickup and destination postcode before any booking is confirmed."
        ]
      },
      {
        heading: "Vehicle Categories & Manual Quotation Process",
        paragraphs: [
          "Low-cost European flights often mix light weekend bags with family holiday suitcases. A Saloon fits up to 4 passengers and 2 suitcases; an Estate holds up to 4 passengers and 4 suitcases. MPV 6, 7, and 8 seater vehicles suit families, ski bags, or larger groups travelling together.",
          "Submit your date, flight number, passenger count, and luggage total for a manually reviewed fixed-fare written quotation. No payment is taken on enquiry."
        ]
      }
    ],
    keyTransfers: [
      {
        title: "Luton to North & Central London",
        distanceNote: "Approx. 34 road miles",
        corridor: "M1 / A1 southbound",
        description: "Direct rides to Hampstead, Camden, St Pancras, Wembley, and Central London postcodes \u2014 especially practical after late-night landings.",
        destinationPrefill: "Central London"
      },
      {
        title: "Luton to Cambridge & East Anglia",
        distanceNote: "Approx. 40 road miles",
        corridor: "A505 / M11 eastbound",
        description: "Skip cross-country rail changes by travelling directly across Hertfordshire and Cambridgeshire to colleges, business parks, or home addresses.",
        destinationPrefill: "Cambridge"
      }
    ],
    popularDestinations: [
      { name: "Central London", approximateNote: "Approx. 34 miles south via M1", slug: "london" },
      { name: "St Albans & Harpenden", approximateNote: "South via A1081 / M1 corridor in Hertfordshire" },
      { name: "Milton Keynes & Bedford", approximateNote: "North-west via M1 corridor" },
      { name: "Cambridge", approximateNote: "Approx. 40 miles north-east via A505", slug: "cambridge" },
      { name: "Oxford", approximateNote: "Approx. 52 miles south-west via A418/M40", slug: "oxford" },
      { name: "Birmingham", approximateNote: "Approx. 86 miles north-west via M1/M6", slug: "birmingham" },
      { name: "Nottingham", approximateNote: "Approx. 95 miles north via M1", slug: "nottingham" }
    ],
    relatedServiceSlugs: ["airport-transfers", "family-airport-transfers", "private-taxi-transfers"],
    faqs: [
      {
        question: "How does the Luton DART connect to the railway station?",
        answer: "The Luton DART is an automated shuttle connecting Luton Airport Parkway railway station directly to the airport terminal. As verified on 20 December 2026, a standalone adult single ticket costs \xA34.90 (subject to change), or it is included with integrated rail tickets booked to Luton Airport."
      },
      {
        question: "What is Luton Airport\u2019s Drop Off & Pick Up charge?",
        answer: "As checked on 20 December 2026, Luton\u2019s Drop Off & Pick Up area charges \xA39 for up to 12 minutes, plus \xA31 per additional minute (max stay 30 minutes). Airport charges are separate from transfer fares and clearly stated in your written quotation."
      },
      {
        question: "Is there a free drop-off alternative at Luton Airport?",
        answer: "Yes. Luton Airport\u2019s Long Stay Car Park (postcode LU2 9NW) offers free parking for up to two hours with a complimentary shuttle bus to the terminal. Always check official airport guidance for current rules before travel."
      },
      {
        question: "Can I enquire for late-night arrivals or early departures at Luton?",
        answer: "Yes. Enter your scheduled landing or departure time and flight number so our team can manually confirm fleet availability for overnight or early-morning journeys."
      },
      {
        question: "Which vehicle should I choose for holiday suitcases and pushchairs?",
        answer: "A Saloon suits up to 2 suitcases, while an Estate carries up to 4. Choose an MPV 6, 7, or 8 seater \u2014 or select vehicle recommendation \u2014 if carrying pushchairs, ski gear, or multiple large cases."
      }
    ]
  },
  {
    slug: "stansted-airport",
    routePath: "/stansted-airport-transfers/",
    name: "Stansted Airport",
    iata: "STN",
    region: "London & South East",
    h1: "Stansted Airport Transfers",
    seoTitle: "Stansted Airport Transfers (STN) \u2013 Quotes | GO CAB UK",
    metaDescription: "Request affordable Stansted Airport (STN) private hire quotes across Essex, Cambridge, Suffolk, Hertfordshire, and East London.",
    cardExcerpt: "M11 Junction 8 pickup and drop-off guidance covering Cambridge, Essex, Hertfordshire, and East London.",
    intro: "Situated beside M11 Junction 8 in Essex, London Stansted is a major hub for short-haul European and regional flights through one main passenger terminal. Pre-booking a private hire transfer offers door-to-door convenience for early departures and late arrivals across Cambridge, Essex, Hertfordshire, Suffolk, and East London.",
    pickupInfo: "Pre-booked arrival pickups take place in the official Short Stay car parks (Green and Blue zones) a short walk from the terminal exit, rather than on the Express Set Down forecourt. Exact zone and meeting instructions are issued once your booking is confirmed.",
    dropoffInfo: "Departures drop off at the Express Set Down zone outside the terminal entrance. As verified on 20 December 2026, Stansted charges \xA310 for up to 15 minutes and \xA328 for stays over 15 minutes (30-minute maximum), monitored by ANPR cameras with payment due by midnight the day after travel. Airport fees are separate from GO CAB UK transfer fares and disclosed in your written quote.",
    roadAccess: "Direct slip-road access off M11 Junction 8 and the A120 trunk road links Stansted south towards the M25 and East London, north straight to Cambridge, and east across Essex toward Braintree, Chelmsford, and Colchester.",
    terminals: [
      {
        name: "Stansted Main Terminal",
        pickupNote: "All commercial arrivals clear customs into one spacious concourse with signed pedestrian walkways to the official Short Stay pickup car parks.",
        dropoffNote: "Dedicated M11 slip road leads straight into the Express Set Down loop outside departures check-in. Check live traffic before peak early-morning flight waves."
      }
    ],
    guideSections: [
      {
        heading: "Express Set Down, Short Stay & Free Mid Stay Option",
        paragraphs: [
          "Understanding Stansted\u2019s parking zones avoids unnecessary penalty charges. Express Set Down is designed strictly for rapid drop-off (or brief set-down within its strict 30-minute limit) and uses barrier-free ANPR cameras with online or APCOA AutoPay settlement required by 23:59 the next day.",
          "Short Stay car parks (Green and Blue zones) are used when accompanying passengers inside or waiting for incoming flights, carrying higher hourly rates. Any applicable airport access or parking charge is always distinguished from the transfer fare inside your written quotation. Drivers seeking a free option can use the Mid Stay Car Park free for up to 60 minutes (\xA35 for the second hour, subject to airport tariff changes), linked by a complimentary shuttle bus."
        ]
      },
      {
        heading: "Rail & Coach Alternatives from Stansted",
        paragraphs: [
          "Stansted Airport has a railway station directly beneath the terminal concourse, alongside a busy bus and coach station right outside."
        ],
        bullets: [
          "Train services \u2014 rail links connect Stansted Airport directly to London (Liverpool Street and Tottenham Hale) and north to Cambridge and the Midlands. Convenient for solo light-bag travellers heading near those stations.",
          "Coach services \u2014 National Express and other coach operators serve Central London, Cambridge, Essex, and regional UK destinations directly from the airport coach bays.",
          "Pre-booked private hire \u2014 suited for late-night arrivals after final train departures, families with checked suitcases and buggies, university moves to Cambridge colleges, or door-to-door addresses off rail lines."
        ]
      },
      {
        heading: "Nearby Towns & Eastern Counties Coverage",
        paragraphs: [
          "Regular enquiries come from Bishop\u2019s Stortford, Harlow, Saffron Walden, Braintree, Chelmsford, Colchester, and Cambridge \u2014 including university colleges and surrounding science parks \u2014 as well as East and Central London.",
          "Availability across our own fleet is verified manually for every postcode before confirmation; GO CAB UK does not claim guaranteed coverage without confirming a vehicle."
        ]
      },
      {
        heading: "Vehicle Suitability & Booking Confirmation",
        paragraphs: [
          "Choose a Saloon for up to 4 passengers and 2 suitcases, an Estate for up to 4 passengers and 4 suitcases, or MPV 6, 7, and 8 seater vehicles for groups and extra bags. Note folding pushchairs or oversized luggage inside the enquiry form.",
          "Submitting an enquiry takes no payment. We review your terminal timing, postcode, and luggage count manually before emailing a fixed-fare written quotation."
        ]
      }
    ],
    keyTransfers: [
      {
        title: "Stansted to Cambridge Transfers",
        distanceNote: "Approx. 30 road miles",
        corridor: "M11 northbound",
        description: "Direct motorway route straight to Cambridge city centre, university colleges, and surrounding science parks with space for extra luggage.",
        destinationPrefill: "Cambridge"
      },
      {
        title: "Stansted to East & Central London",
        distanceNote: "Approx. 38\u201342 road miles",
        corridor: "M11 / A12 / A13 southbound",
        description: "Practical alternative for late-night arrivals or family groups travelling to Stratford, Canary Wharf, Liverpool Street, or Central London hotels.",
        destinationPrefill: "Central London"
      }
    ],
    popularDestinations: [
      { name: "Cambridge", approximateNote: "Approx. 30 miles north via M11", slug: "cambridge" },
      { name: "Bishop\u2019s Stortford & Harlow", approximateNote: "Nearby Hertfordshire & Essex towns off M11" },
      { name: "Chelmsford & Colchester", approximateNote: "East across Essex via A120 / A12" },
      { name: "Central London", approximateNote: "Approx. 38\u201342 miles south-west via M11", slug: "london" },
      { name: "Oxford", approximateNote: "Approx. 92 miles west via M11/M25/M40", slug: "oxford" },
      { name: "Nottingham", approximateNote: "Approx. 105 miles north-west via A14/M1", slug: "nottingham" }
    ],
    relatedServiceSlugs: ["airport-transfers", "city-to-city-transfers", "family-airport-transfers"],
    faqs: [
      {
        question: "What is Stansted\u2019s Express Set Down charge and how is it shown in my quote?",
        answer: "As checked on 20 December 2026, Express Set Down costs \xA310 for up to 15 minutes and \xA328 over 15 minutes (max stay 30 minutes). Airport charges are separate from transfer fares and are disclosed clearly in your written quotation before confirmation."
      },
      {
        question: "What is the difference between Express Set Down, Short Stay, and Mid Stay at Stansted?",
        answer: "Express Set Down is for rapid forecourt drop-offs. Short Stay (Green and Blue zones) is for arrival pickups and longer stays at higher hourly rates. Mid Stay offers up to one free hour with a free shuttle bus to the terminal. Always verify current airport tariffs before travel."
      },
      {
        question: "Is Stansted well connected for Cambridge colleges and science parks?",
        answer: "Yes. Stansted sits right beside M11 Junction 8 south of Cambridge, making direct private hire enquiries straightforward for city centre colleges, business parks, and surrounding villages, subject to fleet availability."
      },
      {
        question: "Should I use the train or a private hire car for late-night Stansted landings?",
        answer: "Direct trains from beneath the terminal work well during daytime hours for solo light-bag travellers. After late-night landings or with heavy luggage and children, pre-booked private hire removes station waits and onward connections."
      },
      {
        question: "Which vehicle fits a family of five travelling to Stansted with checked bags?",
        answer: "Choose MPV 6, 7, or 8 Seater (or select vehicle recommendation) and enter exact checked suitcases, hand luggage, and pushchair details so we verify space manually before quoting."
      }
    ]
  },
  {
    slug: "london-city-airport",
    routePath: "/london-city-airport-transfers/",
    name: "London City Airport",
    iata: "LCY",
    region: "London & South East",
    h1: "London City Airport Transfers",
    seoTitle: "London City Airport Transfers (LCY) \u2013 Quotes | GO CAB UK",
    metaDescription: "Get direct London City Airport (LCY) transfer quotes to Canary Wharf, the City of London, Central London, and beyond. Our own fleet and drivers.",
    cardExcerpt: "Royal Docks guide covering drop-off rules, DLR and Elizabeth line links, and direct transfers across London.",
    intro: "Positioned inside London\u2019s Royal Docks east of Canary Wharf, London City Airport serves business travellers and regional UK and European flyers through one compact terminal. While Heathrow Airport transfers remain our primary focus, GO CAB UK operates direct LCY transfers with our own fleet and our own drivers\u2014giving you one point of contact from quote request to drop-off.",
    pickupInfo: "Arrival pickups are handled directly from the designated Pick-Up Area and on-site car park (E16 2PB) outside the single terminal, separate from the rapid drop-off forecourt. Exact meeting instructions and driver contact details from the GO CAB UK team are shared once your booking is confirmed.",
    dropoffInfo: `Departing passengers are dropped off outside the main terminal door. According to London City Airport\u2019s official terms (last checked ${LONDON_CITY_DROP_OFF_FEE.verifiedDate}), the drop-off forecourt charge is ${LONDON_CITY_DROP_OFF_FEE.baseCharge} for up to ${LONDON_CITY_DROP_OFF_FEE.baseMinutes} minutes, plus ${LONDON_CITY_DROP_OFF_FEE.additionalPerMinute} per additional minute up to a maximum stay of ${LONDON_CITY_DROP_OFF_FEE.maxStayMinutes} minutes, payable by ${LONDON_CITY_DROP_OFF_FEE.paymentDeadline}. Because airport charges can change, we check current terms when preparing your direct written quote.`,
    roadAccess: "Accessed via the A1020 and A13 (Newham Way), connecting west toward Canary Wharf, the City of London, and Central London, south across the river crossings toward Greenwich and Kent, and east toward the M25.",
    terminals: [
      {
        name: "London City Single Terminal",
        pickupNote: "One compact arrivals concourse leads straight out to the designated on-site Pick-Up Area and short-stay car park (E16 2PB), keeping walking distances short even with checked suitcases.",
        dropoffNote: "Direct A1020 forecourt access sits right outside check-in desks for departures; the forecourt is monitored by ANPR cameras and strictly for quick drop-offs."
      }
    ],
    guideSections: [
      {
        heading: "Forecourt Drop-Off Charges vs. Passenger Pick-Up Area",
        paragraphs: [
          `London City Airport separates quick departure drop-offs from passenger arrivals. The terminal forecourt uses ANPR cameras and applies the airport\u2019s drop-off charge (${LONDON_CITY_DROP_OFF_FEE.baseCharge} for up to ${LONDON_CITY_DROP_OFF_FEE.baseMinutes} minutes, then ${LONDON_CITY_DROP_OFF_FEE.additionalPerMinute} per extra minute, maximum stay ${LONDON_CITY_DROP_OFF_FEE.maxStayMinutes} minutes, payable by ${LONDON_CITY_DROP_OFF_FEE.paymentDeadline}, as last checked ${LONDON_CITY_DROP_OFF_FEE.verifiedDate}). Drivers collecting arriving flights use the separate on-site Pick-Up Area car park (E16 2PB), where duration-based parking tariffs apply.`,
          "Airport access charges are set independently by London City Airport and may change without notice. When you request a quote directly from GO CAB UK, we factor current airport charges, London Congestion Charge applicability, or river crossing tolls into your written quotation clearly before you decide to confirm."
        ]
      },
      {
        heading: "DLR, Elizabeth Line & Local Bus Connections",
        paragraphs: [
          "London City Airport is well served by East London public transport, making it straightforward to compare rail options against a direct private transfer depending on your luggage and destination."
        ],
        bullets: [
          "Docklands Light Railway (DLR) \u2014 London City Airport has its own dedicated on-site DLR station with step-free access straight to the terminal, ideal for light-bag journeys toward Canning Town, Bank, Tower Gateway, or Woolwich Arsenal.",
          "Elizabeth line \u2014 there is no direct Elizabeth line station at the terminal; travellers alight at Custom House and complete the final stretch on a local TfL bus route (such as 300 or 473).",
          "Direct GO CAB UK transfer \u2014 practical for business travellers carrying presentation equipment, families with suitcases or pushchairs, early-morning departures, late-evening arrivals, or door-to-door addresses without station changes."
        ]
      },
      {
        heading: "Canary Wharf, Central London & Surrounding Areas",
        paragraphs: [
          "Our own drivers cover direct London City Airport journeys to Canary Wharf, the City of London, Shoreditch, Docklands hotels, the West End, Westminster, Kensington, and Paddington, as well as longer UK trips to Cambridge, Oxford, and connections across London.",
          "If your wider itinerary includes West London flights, Heathrow Airport remains our primary service focus alongside our UK-wide coverage. Submit your exact pickup and destination postcodes so our team can confirm vehicle availability manually across our own fleet."
        ]
      },
      {
        heading: "Our Own Fleet, Vehicle Categories & Direct Booking",
        paragraphs: [
          "GO CAB UK operates its own fleet and its own drivers\u2014your booking is handled directly by us from quotation to completion. Choose a Saloon for up to 4 passengers and 2 suitcases, an Estate for up to 4 passengers and 4 suitcases, or an MPV 6, MPV 7, or MPV 8 when travelling with colleagues, family, or extra luggage.",
          "To get your airport transfer quote, enter your flight details, postcode, passenger count, and luggage above. We review every enquiry manually and send a clear written quotation; your booking is only confirmed once you accept the quote and receive confirmation from GO CAB UK. No payment is taken on enquiry."
        ]
      }
    ],
    keyTransfers: [
      {
        title: "London City to Canary Wharf & The City",
        distanceNote: "Approx. 4\u20138 road miles",
        corridor: "A1020 / A13 / Limehouse Link",
        description: "Direct transfers in our own vehicles to Docklands offices, Liverpool Street, Bank, and hotel postcodes without station interchanges.",
        destinationPrefill: "Canary Wharf"
      },
      {
        title: "London City to Central & West London",
        distanceNote: "Approx. 8\u201312 road miles",
        corridor: "A13 / Embankment / A40",
        description: "Door-to-door rides to West End hotels, Paddington, and Kensington, with any applicable Congestion Charge noted clearly in your written quote.",
        destinationPrefill: "Central London"
      }
    ],
    popularDestinations: [
      { name: "Canary Wharf", approximateNote: "Approx. 4 miles west via A1020" },
      { name: "Central London", approximateNote: "Approx. 8\u201310 miles west via A13/Limehouse", slug: "london" },
      { name: "Cambridge", approximateNote: "Approx. 58 miles north via M11", slug: "cambridge" },
      { name: "Oxford", approximateNote: "Approx. 65 miles west via A13/A40/M40", slug: "oxford" }
    ],
    relatedRouteSlugs: ["heathrow-to-central-london"],
    relatedServiceSlugs: ["airport-transfers", "private-taxi-transfers", "city-to-city-transfers"],
    faqs: [
      {
        question: "How does the London City Airport drop-off charge work?",
        answer: `Official airport drop-off terms (checked ${LONDON_CITY_DROP_OFF_FEE.verifiedDate}) charge ${LONDON_CITY_DROP_OFF_FEE.baseCharge} for up to ${LONDON_CITY_DROP_OFF_FEE.baseMinutes} minutes and ${LONDON_CITY_DROP_OFF_FEE.additionalPerMinute} per additional minute, up to a maximum stay of ${LONDON_CITY_DROP_OFF_FEE.maxStayMinutes} minutes. Payment is due by ${LONDON_CITY_DROP_OFF_FEE.paymentDeadline}. Because airport charges can change, we check current terms when issuing your written quote.`
      },
      {
        question: "Where do GO CAB UK drivers meet arriving passengers at London City Airport?",
        answer: "Arrival collections use the designated on-site Pick-Up Area car park (E16 2PB) rather than the rapid drop-off forecourt. Once your written quotation is accepted and your booking is confirmed, GO CAB UK sends clear meeting details directly."
      },
      {
        question: "Does the Elizabeth line go directly to London City Airport?",
        answer: "No. The DLR has an on-site station directly at London City Airport with step-free access to the terminal. Travellers using the Elizabeth line must change at Custom House onto a local TfL bus (such as route 300 or 473) to reach the airport."
      },
      {
        question: "Are London Congestion Charge or river crossing tolls shown in my quote?",
        answer: "Yes. Any route-specific charges such as Congestion Charge, river crossing tolls, or airport access charges are reviewed and stated clearly inside your written quotation before you confirm."
      },
      {
        question: "Does GO CAB UK run London City transfers with its own fleet?",
        answer: "Yes. GO CAB UK operates its own fleet with our own drivers and manages every enquiry, written quote, and confirmed booking directly. Choose from Saloon, Estate, MPV 6, MPV 7, or MPV 8 vehicles according to your passengers and luggage."
      }
    ]
  },
  {
    slug: "manchester-airport",
    routePath: "/manchester-airport-transfers/",
    name: "Manchester Airport",
    iata: "MAN",
    region: "Midlands & North",
    h1: "Manchester Airport Transfers",
    seoTitle: "Manchester Airport Transfers (MAN) \u2013 Quotes | GO CAB UK",
    metaDescription: "Request Manchester Airport (MAN) private hire quotes for Terminals 2 and 3 across Greater Manchester, Liverpool, Leeds, and Sheffield.",
    cardExcerpt: "Terminals 2 and 3 transfer guide off M56 Junction 5 for Manchester, Liverpool, Leeds, and Sheffield.",
    intro: "Manchester Airport is the primary international gateway serving Northern England, operating passenger flights through Terminals 2 and 3. Most airlines use Terminal 2, while Ryanair operates from Terminal 3. Confirm your terminal and check-in arrangements with your airline before travelling.",
    pickupInfo: "Pre-booked private hire pickups are coordinated from the designated multi-storey Pick Up car parks serving Terminals 2 and 3 \u2014 never from rapid drop-off lanes, where pickups incur strict enforcement charges. Confirmed bookings include exact meeting directions directly from GO CAB UK.",
    dropoffInfo: "Outbound passengers use the official drop-off areas for Terminal 2 (M90 5PH) and Terminal 3 (M90 1NN). As verified on 20 December 2026, both charge \xA35.50 for 5 minutes, \xA36.50 for 10 minutes, and \xA325 up to 30 minutes (max stay 30 minutes; online payment by midnight the day after). Airport fees are separate from GO CAB UK transfer fares and disclosed in your written quotation.",
    roadAccess: "Immediately off M56 Junction 5, connecting smoothly to the M60 orbital ring road, the M62 trans-Pennine corridor to Liverpool and Leeds, and the M6 north and south.",
    terminals: [
      {
        name: "Manchester Terminal 2",
        pickupNote: "Main passenger terminal used by most airlines for domestic, European, and long-haul flights. Pre-booked private hire collections use the designated T2 Pick Up multi-storey car park area.",
        dropoffNote: "Dedicated forecourt ramp serves T2 departures directly (M90 5PH). Allow extra time during busy summer school-holiday peaks and confirm your terminal with your airline before travelling."
      },
      {
        name: "Manchester Terminal 3 (and former Terminal 1 check-in for Ryanair)",
        pickupNote: "Terminal 3 serves Ryanair flights. The former Terminal 1 departures lounge is closed and no longer operates as a normal passenger terminal, but its check-in hall remains open for Ryanair passengers only. After clearing security there, Ryanair passengers walk through to access the Terminal 3 Departures Lounge.",
        dropoffNote: "Follow your airline\u2019s latest booking confirmation for exact check-in and drop-off instructions (M90 1NN for T3), especially when flying with Ryanair via the former Terminal 1 check-in hall."
      }
    ],
    guideSections: [
      {
        heading: "Drop-Off Rules, Pick-Up Car Parks & Free JetParks 1 Option",
        paragraphs: [
          "Manchester Airport enforces ANPR camera monitoring across all drop-off zones and applies heavy penalty charges if drivers attempt to collect arriving passengers inside drop-off lanes. Pre-booked arrival collections therefore take place inside designated multi-storey Pick Up areas.",
          "Airport parking and drop-off charges are set independently by Manchester Airport and may change; any applicable fees are clearly separated from the transfer fare inside your written quotation. A free drop-off alternative is available at JetParks 1 (postcode M90 5AZ), linked to the terminals by a 24/7 free shuttle bus."
        ]
      },
      {
        heading: "Metrolink Tram, Rail & Coach Alternatives",
        paragraphs: [
          "Manchester Airport\u2019s integrated ground transport interchange sits centrally between the terminals via covered walkways, uniting rail, tram, and coach services."
        ],
        bullets: [
          "Manchester Metrolink (trams) \u2014 frequent direct tram services run between the airport and Manchester city centre (including Piccadilly) using Bee Network contactless or paper tickets.",
          "National Rail station \u2014 heavy rail links serve destinations across North West England and Yorkshire. Always check live timetables ahead of travel for planned engineering works.",
          "Coach services \u2014 National Express coaches link the airport directly with Northern cities and long-distance routes.",
          "Pre-booked private hire \u2014 ideal for trans-Pennine luggage, families, late-night landings, group travel, or direct addresses outside city centre stations."
        ]
      },
      {
        heading: "Northern England Destinations & Coverage",
        paragraphs: [
          "Enquiries cover Greater Manchester (city centre, Salford Quays, Stockport, Altrincham, Trafford), Cheshire, Merseyside (Liverpool, Warrington), Lancashire, and across the Pennines into Yorkshire (Leeds, Bradford, Sheffield, York).",
          "Availability is verified manually across our own fleet for every postcode before any booking is confirmed."
        ]
      },
      {
        heading: "Vehicle Suitability & Quotation Process",
        paragraphs: [
          "Long-haul and family flights through Manchester often involve extra bags or pushchairs. A Saloon fits up to 4 passengers and 2 suitcases; an Estate holds up to 4 passengers and 4 suitcases. MPV 6, 7, and 8 seater vehicles suit groups sharing a single transfer across the M56 or M62.",
          "Every request is reviewed manually to confirm operator availability, vehicle sizing, and any airport charges before emailing your fixed-fare written quote. No payment is taken on enquiry."
        ]
      }
    ],
    keyTransfers: [
      {
        title: "Manchester Airport to City Centre",
        distanceNote: "Approx. 9\u201311 road miles",
        corridor: "M56 / A5103 Princess Parkway",
        description: "Direct rides to city centre hotels, Piccadilly, Salford Quays, and university campuses across Manchester.",
        destinationPrefill: "Manchester City Centre"
      },
      {
        title: "Manchester Airport to Liverpool & Leeds",
        distanceNote: "Approx. 36\u201353 road miles",
        corridor: "M56 / M62 trans-Pennine corridor",
        description: "Popular regional airport links for families, students, and small groups sharing a saloon, estate, or MPV vehicle.",
        destinationPrefill: "Liverpool"
      }
    ],
    popularDestinations: [
      { name: "Manchester City Centre", approximateNote: "Approx. 9\u201311 miles north via M56/A5103", slug: "manchester" },
      { name: "Stockport & Altrincham", approximateNote: "Nearby South Manchester & Cheshire towns" },
      { name: "Liverpool", approximateNote: "Approx. 36 miles west via M56/M62", slug: "liverpool" },
      { name: "Sheffield", approximateNote: "Approx. 45 miles east via A57/A628", slug: "sheffield" },
      { name: "Leeds", approximateNote: "Approx. 53 miles north-east via M62", slug: "leeds" },
      { name: "Birmingham", approximateNote: "Approx. 82 miles south via M6", slug: "birmingham" }
    ],
    relatedRouteSlugs: ["heathrow-to-manchester"],
    relatedServiceSlugs: ["airport-transfers", "long-distance-transfers", "city-to-city-transfers"],
    faqs: [
      {
        question: "Which Manchester terminal should I add in the enquiry form?",
        answer: "Manchester Airport operates passenger flights through Terminals 2 and 3. Most airlines use Terminal 2, and Ryanair uses Terminal 3. The former Terminal 1 departures lounge is closed, though its check-in hall remains open for Ryanair passengers only. Always confirm your terminal and check-in arrangements with your airline and enter those details alongside your flight number."
      },
      {
        question: "Is Manchester Airport Terminal 1 still open?",
        answer: "No, the former Terminal 1 departures lounge is closed. According to Manchester Airport\u2019s official guidance, the former Terminal 1 check-in hall remains in use for Ryanair passengers only, who walk through after security to reach the Terminal 3 Departures Lounge. Check your airline\u2019s instructions before travelling."
      },
      {
        question: "How do Manchester Airport drop-off charges and the free alternative work?",
        answer: "As checked on 20 December 2026, T2 (M90 5PH) and T3 (M90 1NN) drop-off zones charge \xA35.50 for 5 minutes and \xA36.50 for 10 minutes (max 30 minutes). Drivers can use JetParks 1 (M90 5AZ) free with a 24/7 shuttle bus. Pickups must use designated Pick Up car parks, not drop-off lanes."
      },
      {
        question: "Should I take the Metrolink tram, train, or a private hire car?",
        answer: "The Metrolink tram and rail station sit centrally between the terminals and suit solo light-bag travellers heading to central Manchester. Check live rail updates for engineering works. Private hire suits groups, bulky bags, late arrivals, and direct journeys to Cheshire, Merseyside, or Yorkshire."
      },
      {
        question: "Do you cover long-distance trips from Manchester Airport to Yorkshire?",
        answer: "Yes. Enquiries to Leeds, Bradford, Sheffield, and York are welcomed, subject to verified availability across our own fleet."
      }
    ]
  },
  {
    slug: "birmingham-airport",
    routePath: "/birmingham-airport-transfers/",
    name: "Birmingham Airport",
    iata: "BHX",
    region: "Midlands & North",
    h1: "Birmingham Airport Transfers",
    seoTitle: "Birmingham Airport Transfers (BHX) \u2013 Quotes | GO CAB UK",
    metaDescription: "Request affordable Birmingham Airport (BHX) private hire quotes across the West Midlands, NEC, Coventry, Nottingham, Oxford, and Leicester.",
    cardExcerpt: "M42 Junction 6 and NEC transfer guide serving Birmingham, Coventry, Nottingham, and Oxford.",
    intro: "Located beside the NEC exhibition campus in Solihull, Birmingham Airport serves central England through one unified passenger terminal handling domestic, European, and long-haul flights. Submit your journey details for a manually confirmed written quotation tailored to your passengers and luggage.",
    pickupInfo: "Arrival pickups use the designated short-stay parking areas facing the terminal concourse (Car Parks 1, 2, 3, or 5) rather than rapid drop-off zones. Final meeting instructions and operator contact details are provided once your booking is confirmed.",
    dropoffInfo: "Departing passengers may be set down at the official Drop-Off Car Park (a short walk or shuttle transfer from the terminal) or the Premium Set Down area directly outside the building. Check official Birmingham Airport pages for current tariffs; any applicable access or parking charges are separated from the transfer fare inside your written quotation.",
    roadAccess: "Situated immediately off M42 Junction 6, giving direct motorway links to the M6, M5, and M40 south towards Oxford and London, plus the A45 Coventry Road corridor into central Birmingham and Coventry.",
    terminals: [
      {
        name: "Birmingham Single Main Terminal",
        pickupNote: "Combined international and domestic arrivals exit into one concourse next to the free Air-Rail Link serving Birmingham International Station and the NEC campus.",
        dropoffNote: "Main airport access road branches off M42 Junction 6 and the A45; allow extra time during major NEC trade shows, concerts, and weekday commuter peaks."
      }
    ],
    guideSections: [
      {
        heading: "Drop-Off Zones, Pick-Up Car Parks & Airport Charges",
        paragraphs: [
          "Birmingham Airport distinguishes clearly between quick drop-off areas (Drop-Off Car Park and Premium Set Down) and designated arrival pickup car parks (Car Parks 1, 2, 3, and 5). All drop-off areas operate ticketless ANPR monitoring with strict stay limits and payment deadlines.",
          "Because airport parking tariffs can change without notice, we do not hardcode fixed BHX fee amounts here \u2014 please verify current charges on Birmingham Airport\u2019s official parking pages. GO CAB UK discloses any applicable drop-off or short-stay car park charge separately from the transfer fare inside your written quotation before confirmation."
        ]
      },
      {
        heading: "Air-Rail Link, Train & Coach Alternatives",
        paragraphs: [
          "Birmingham Airport is linked directly to the national rail network through Birmingham International railway station, making public transport easy to compare with pre-booked road travel."
        ],
        bullets: [
          "Free Air-Rail Link \u2014 connects the main terminal upper level directly with Birmingham International railway station and the NEC exhibition campus.",
          "National Rail connections \u2014 trains from Birmingham International serve Birmingham New Street, Coventry, London, and regional Midlands hubs. Practical for solo light-bag travellers heading near rail stations.",
          "Coach services \u2014 National Express runs direct coaches linking Birmingham Airport with Midlands towns and long-distance UK destinations.",
          "Pre-booked private hire \u2014 useful for families, groups sharing one vehicle, late-night landings, bulky exhibition equipment, or door-to-door addresses off rail routes."
        ]
      },
      {
        heading: "Surrounding Midlands Coverage & NEC Travel",
        paragraphs: [
          "Passengers regularly request Birmingham Airport quotes covering Solihull, the NEC and Resorts World venues, central Birmingham, Coventry, Wolverhampton, Walsall, Warwick, Leamington Spa, Leicester, Nottingham, Oxford, and Sheffield.",
          "Operator coverage is checked manually for every pickup and destination postcode before any booking is confirmed."
        ]
      },
      {
        heading: "Choosing a Vehicle & Booking Enquiry Process",
        paragraphs: [
          "A Saloon suits up to 4 passengers and 2 suitcases (business flyers or couples). An Estate provides space for up to 4 passengers and 4 suitcases, while MPV 6, 7, and 8 seater vehicles help families, holiday groups, or exhibition teams keep passengers and luggage together.",
          "No payment is taken when submitting an enquiry. Our team checks fleet availability and vehicle capacity manually before emailing your written fixed-fare quotation."
        ]
      }
    ],
    keyTransfers: [
      {
        title: "BHX to Birmingham City Centre & NEC",
        distanceNote: "Approx. 10 road miles",
        corridor: "A45 Coventry Road corridor",
        description: "Straightforward transfers between BHX, Solihull business parks, NEC hotels, and central Birmingham offices.",
        destinationPrefill: "Birmingham City Centre"
      },
      {
        title: "BHX to Nottingham, Oxford & Leicester",
        distanceNote: "Approx. 35\u201365 road miles",
        corridor: "M42 / A42 / M1 / M40",
        description: "Direct regional links avoiding station interchanges with heavy family or business luggage.",
        destinationPrefill: "Nottingham"
      }
    ],
    popularDestinations: [
      { name: "Birmingham City Centre", approximateNote: "Approx. 10 miles west via A45", slug: "birmingham" },
      { name: "Solihull, NEC & Coventry", approximateNote: "Local West Midlands venues via A45 / M42" },
      { name: "Nottingham", approximateNote: "Approx. 48 miles north-east via M42/A42", slug: "nottingham" },
      { name: "Oxford", approximateNote: "Approx. 65 miles south via M40", slug: "oxford" },
      { name: "Sheffield", approximateNote: "Approx. 76 miles north via M42/M1", slug: "sheffield" },
      { name: "Bristol", approximateNote: "Approx. 95 miles south-west via M5", slug: "bristol" }
    ],
    relatedServiceSlugs: ["airport-transfers", "city-to-city-transfers", "long-distance-transfers"],
    faqs: [
      {
        question: "Where do pre-booked drivers drop off and pick up at Birmingham Airport?",
        answer: "Drop-offs use either the Drop-Off Car Park (walkable or shuttle to the terminal) or Premium Set Down right outside the terminal. Arrival pickups are directed to Car Parks 1, 2, 3, or 5 rather than drop-off zones. Exact meeting instructions are shared after confirmation."
      },
      {
        question: "Are Birmingham Airport parking and drop-off charges included or listed separately?",
        answer: "Because airport tariffs can change, we verify current official charges when reviewing your request. Any applicable drop-off or short-stay car park charge is clearly disclosed separately from the vehicle fare inside your written quotation before confirmation."
      },
      {
        question: "How does the Air-Rail Link connect BHX to the train station?",
        answer: "Birmingham Airport runs a free automated Air-Rail Link connecting the main terminal directly to Birmingham International railway station and the NEC. Check live rail services for Birmingham New Street, Coventry, and wider UK connections."
      },
      {
        question: "Can I book a transfer to the NEC Birmingham or surrounding hotels?",
        answer: "Yes. Enter the NEC hall, Resorts World, or hotel postcode in the booking form. Allow extra time during major exhibitions and concert evenings when M42 Junction 6 traffic can build."
      },
      {
        question: "Do you cover Wolverhampton, Coventry, Solihull, and Leicester?",
        answer: "Enquiries across the West and East Midlands are welcome. Submit your exact postcode so our team can manually check availability across our own fleet before quoting."
      }
    ]
  },
  {
    slug: "bristol-airport",
    routePath: "/bristol-airport-transfers/",
    name: "Bristol Airport",
    iata: "BRS",
    region: "South West & Wales",
    h1: "Bristol Airport Transfers",
    seoTitle: "Bristol Airport Transfers (BRS) \u2013 Quotes | GO CAB UK",
    metaDescription: "Request direct Bristol Airport (BRS) transfer quotes for Bristol, Bath, Cardiff, Newport, and Somerset. GO CAB UK operates its own fleet and drivers.",
    cardExcerpt: "A38 hilltop airport guide covering Drop & Go, Waiting Zone, Airport Flyer coaches, and direct transfers.",
    intro: "Located south-west of the city off the A38, Bristol Airport serves South West England and South Wales with no direct rail station at the terminal doors. Alongside our primary focus on Heathrow Airport transfers, GO CAB UK provides direct BRS transfers across the UK using our own fleet and our own drivers.",
    pickupInfo: "Arrival pickups are arranged directly using Bristol Airport\u2019s Short Stay & Pick Up car park or the Drop Off & Pick Up (Drop & Go) area on the Transport Interchange. Exact meeting instructions and direct contact details from the GO CAB UK team are confirmed in writing after you accept your quote.",
    dropoffInfo: "Outbound passengers are dropped off at the Drop & Go zone beside the Transport Interchange, a short walk from departures. Bristol Airport\u2019s ANPR-monitored drop-off charges may change, so please check the airport\u2019s official parking pages; any applicable airport charges are noted clearly inside your written quotation.",
    roadAccess: "Direct access to the A38 Bridgwater Road linking north into central Bristol, south-west via the M5 toward Somerset and Devon, east toward Bath, and across the M4 Prince of Wales Bridge into Newport and Cardiff.",
    terminals: [
      {
        name: "Bristol Single Main Terminal",
        pickupNote: "All arrivals exit into one ground-floor concourse a short walk across the plaza to the Transport Interchange, Short Stay & Pick Up car park, and coach bays.",
        dropoffNote: "Single hilltop approach off the A38; allow extra margin during foggy winter mornings, roadworks, or busy school-holiday departure waves."
      }
    ],
    guideSections: [
      {
        heading: "Drop & Go, Short Stay & Free Waiting Zone Rules",
        paragraphs: [
          "Bristol Airport manages vehicle access with cashless, ticketless ANPR cameras. The Drop Off & Pick Up (Drop & Go) zone sits on the Transport Interchange for quick set-downs and collections, while Short Stay & Pick Up suits slightly longer arrival meetings within walking distance of the terminal.",
          "A free Waiting Zone offers up to one hour of parking before collecting arriving passengers, connected via shuttle bus to the terminal area (check official Bristol Airport pages for any temporary site relocations and current tariffs). GO CAB UK discloses any applicable airport access or parking charge separately inside your direct written quotation."
        ]
      },
      {
        heading: "Airport Flyer & Coach Connections",
        paragraphs: [
          "Because Bristol Airport has no direct railway station, road and coach links carry all terminal traffic. Understanding the official bus options makes it easy to decide between public transport and a direct private transfer."
        ],
        bullets: [
          "Airport Flyer A1 (Bristol) \u2014 links Bristol Airport with Bedminster, Bristol Temple Meads railway station, and Bristol Bus Station.",
          "Airport Flyer A2, A3 & A4 \u2014 regional routes serving Portishead, Clevedon, Nailsea and Backwell (A2), Weston-super-Mare (A3), and Bath, Saltford and Keynsham (A4).",
          "National Express coaches \u2014 connect Bristol Airport with UK cities and long-distance routes.",
          "Direct GO CAB UK transfer \u2014 convenient for families, cross-Severn journeys to Cardiff or Newport, late-night arrivals, heavy holiday luggage, or addresses away from coach stops."
        ]
      },
      {
        heading: "Bristol City Centre, Bath & Cardiff Journeys",
        paragraphs: [
          "We handle direct quote enquiries covering Clifton, Harbourside, Temple Meads, Bristol hotels, Bath, Weston-super-Mare, Newport, Cardiff, Oxford, and Birmingham, as well as longer UK connections including Heathrow Airport.",
          "Every request is checked manually against availability across our own fleet for your postcode\u2014we do not guarantee availability at every location until our team reviews and confirms your booking."
        ]
      },
      {
        heading: "Our Own Fleet, Vehicle Categories & Booking Process",
        paragraphs: [
          "GO CAB UK is a direct transport company operating its own vehicles and drivers, managing every booking and customer conversation ourselves. Select a Saloon (up to 4 passengers, 2 suitcases), an Estate (up to 4 passengers, 4 suitcases), or an MPV 6, MPV 7, or MPV 8 for larger families and groups.",
          "Use the enquiry form to book your airport transfer directly: share your flight number, postcode, passenger count, and luggage details. We send a written quotation after manual review, and your journey is confirmed only once you accept our quote and receive confirmation from GO CAB UK."
        ]
      }
    ],
    keyTransfers: [
      {
        title: "Bristol Airport to Bristol & Bath",
        distanceNote: "Approx. 8\u201319 road miles",
        corridor: "A38 / A37 / A368",
        description: "Direct rides in our own fleet to Clifton, Temple Meads, Bristol hotels, and Bath addresses without changing buses with suitcases.",
        destinationPrefill: "Bristol City Centre"
      },
      {
        title: "Bristol Airport to Cardiff & South Wales",
        distanceNote: "Approx. 52 road miles",
        corridor: "M5 / M4 via Prince of Wales Bridge",
        description: "Cross-Severn private transfers linking Newport and Cardiff directly with Bristol Airport departures and late-night landings.",
        destinationPrefill: "Cardiff"
      }
    ],
    popularDestinations: [
      { name: "Bristol City Centre", approximateNote: "Approx. 8\u201310 miles north via A38", slug: "bristol" },
      { name: "Cardiff", approximateNote: "Approx. 52 miles north-west via M5/M4", slug: "cardiff" },
      { name: "Oxford", approximateNote: "Approx. 78 miles east via M4/A420", slug: "oxford" },
      { name: "Birmingham", approximateNote: "Approx. 98 miles north via M5", slug: "birmingham" }
    ],
    relatedServiceSlugs: ["airport-transfers", "family-airport-transfers", "long-distance-transfers"],
    faqs: [
      {
        question: "Where do GO CAB UK drivers drop off and pick up at Bristol Airport?",
        answer: "Departures use the Drop & Go area on the Transport Interchange beside the terminal. Arrival pickups are arranged at Short Stay & Pick Up or Drop & Go, with exact instructions sent directly by GO CAB UK once your booking is confirmed."
      },
      {
        question: "Is there a free waiting area at Bristol Airport?",
        answer: "Bristol Airport provides a free Waiting Zone allowing up to one hour of parking before driving to collect arriving passengers, connected by shuttle bus. Check the official Bristol Airport website before travel for any temporary site updates."
      },
      {
        question: "How do Airport Flyer coaches compare to a direct GO CAB UK transfer?",
        answer: "The A1 links Bristol Temple Meads and the city centre, while A2, A3, and A4 serve nearby towns and Bath. These suit light-bag solo flyers near bus stops, whereas a direct GO CAB UK transfer avoids interchanges for families, groups, bulky bags, or South Wales addresses."
      },
      {
        question: "Do you cover Bristol Airport journeys to Bath, Cardiff, and Newport?",
        answer: "Yes. Enter your Bath, Newport, or Cardiff postcode in the enquiry form. GO CAB UK checks availability directly across our own fleet before issuing your written quotation."
      },
      {
        question: "Which vehicle size should I choose for Bristol Airport holiday luggage?",
        answer: "Choose a Saloon for up to 4 passengers and 2 suitcases, an Estate for up to 4 passengers and 4 suitcases, or an MPV 6, MPV 7, or MPV 8 when travelling with a family group, pushchairs, or extra checked bags."
      }
    ]
  },
  {
    slug: "edinburgh-airport",
    routePath: "/edinburgh-airport-transfers/",
    name: "Edinburgh Airport",
    iata: "EDI",
    region: "Scotland",
    h1: "Edinburgh Airport Transfers",
    seoTitle: "Edinburgh Airport Transfers (EDI) \u2013 Quotes | GO CAB UK",
    metaDescription: "Get direct Edinburgh Airport (EDI) transfer quotes to Edinburgh city centre, Haymarket, Waverley, Glasgow, and Fife. Our own fleet and drivers.",
    cardExcerpt: "Ingliston terminal guide covering parking, Edinburgh Trams, Airlink 100, and direct Scottish transfers.",
    intro: "Sitting west of the city at Ingliston, Edinburgh Airport is Scotland\u2019s busiest hub for domestic, European, and transatlantic travel. While Heathrow Airport transfers are our primary focus, GO CAB UK provides direct Edinburgh Airport transfers with our own fleet and our own drivers for tourists, families, business flyers, and golf groups.",
    pickupInfo: "Arrival collections use the designated Pick Up Zone on the ground floor of the multi-storey car park facing the terminal. Clear meeting details and direct contact information from GO CAB UK are issued after your quote is accepted and your booking is confirmed.",
    dropoffInfo: "Outbound passengers use the official Pickup & Dropoff multi-storey zone adjacent to the terminal walkway. Edinburgh Airport parking tariffs are cashless and can change\u2014verify current fees on the official airport page, and we will detail any applicable airport charges inside your written quotation.",
    roadAccess: "Direct access onto the A8 Glasgow Road linking into Haymarket and central Edinburgh, the M8 westbound toward Glasgow, the M9 toward Stirling, and the M90 north across the Queensferry Crossing into Fife and St Andrews.",
    terminals: [
      {
        name: "Edinburgh Single Main Terminal",
        pickupNote: "One unified arrivals concourse feeds straight across the plaza to the multi-storey Pick Up Zone, tram stop, and airport bus stances.",
        dropoffNote: "Follow A8 terminal approach signs; allow extra travel margin during August festival weeks, Christmas markets, and major rugby fixtures at Murrayfield."
      }
    ],
    guideSections: [
      {
        heading: "Multi-Storey Pickup & Dropoff & Free Long Stay Option",
        paragraphs: [
          "Edinburgh Airport\u2019s main Pickup & Dropoff area sits on the ground floor of the multi-storey car park directly opposite the terminal, operating cashless exit barriers and pay stations for card and contactless payment.",
          "For drivers seeking a free alternative, official Edinburgh Airport guidance provides up to 30 minutes free inside the Long Stay car park, linked to the terminal by a pedestrian walkway with no shuttle bus. Because airport tariffs may change, check official airport pages for current rates; GO CAB UK separates any applicable airport access fee clearly inside your written quotation."
        ]
      },
      {
        heading: "Edinburgh Trams, Airlink 100 & Coach Connections",
        paragraphs: [
          "Edinburgh Airport connects directly to central Edinburgh by tram and express bus, making it easy to compare public transit with a direct door-to-door transfer."
        ],
        bullets: [
          "Edinburgh Trams \u2014 the tram stop sits right beside the terminal via a covered walkway, serving west Edinburgh, Haymarket, and Princes Street / St Andrew Square in the city centre.",
          "Airlink 100 express bus \u2014 stops outside the terminal and links Edinburgh Airport directly with the city centre near Waverley Bridge.",
          "National Express coaches \u2014 connect the airport with wider destinations across Scotland and the UK.",
          "Direct GO CAB UK transfer \u2014 well suited for families with suitcases, golf groups carrying bulky bags, business travellers heading straight to offices, or journeys beyond tram and bus routes."
        ]
      },
      {
        heading: "City Centre, Haymarket, Waverley & Scottish Destinations",
        paragraphs: [
          "We handle direct enquiries to Old Town, New Town, Haymarket, Waverley, Leith, Murrayfield, and university accommodation, plus intercity routes to Glasgow and journeys across Fife to St Andrews. Heathrow Airport remains our core focus, while EDI forms part of our wider UK-wide service.",
          "Because we review every request manually, please submit your exact postcode and flight details so GO CAB UK can confirm availability directly across our own fleet."
        ]
      },
      {
        heading: "Our Own Fleet, Vehicle Categories & Direct Booking",
        paragraphs: [
          "When you contact GO CAB UK, you deal directly with us\u2014our own vehicles, our own drivers, and our own customer support team. Select a Saloon (up to 4 passengers, 2 suitcases), an Estate (up to 4 passengers, 4 suitcases\u2014helpful for golf bags or ski gear), or an MPV 6, MPV 7, or MPV 8 for families and touring groups.",
          "Submit your journey details to get your airport transfer quote. There is no payment taken on enquiry and no automated instant pricing; our team reviews your details manually and sends a written quote, confirming your booking only after you accept."
        ]
      }
    ],
    keyTransfers: [
      {
        title: "Edinburgh Airport to City Centre",
        distanceNote: "Approx. 8 road miles",
        corridor: "A8 / Corstorphine Road",
        description: "Direct rides in our own fleet to Haymarket, Old Town, New Town, Waverley area hotels, and university halls with luggage assistance.",
        destinationPrefill: "Edinburgh City Centre"
      },
      {
        title: "Edinburgh Airport to Glasgow & St Andrews",
        distanceNote: "Approx. 40\u201348 road miles",
        corridor: "M8 westbound / M90 northbound",
        description: "Estate and MPV transfers suited for golf groups travelling to Fife or direct cross-Central Belt journeys without rail changes.",
        destinationPrefill: "Glasgow"
      }
    ],
    popularDestinations: [
      { name: "Edinburgh City Centre", approximateNote: "Approx. 8 miles east via A8", slug: "edinburgh" },
      { name: "Glasgow", approximateNote: "Approx. 40 miles west via M8", slug: "glasgow" },
      { name: "St Andrews / Fife", approximateNote: "Approx. 48 miles north-east via M90" }
    ],
    relatedServiceSlugs: ["airport-transfers", "long-distance-transfers", "city-to-city-transfers"],
    faqs: [
      {
        question: "Where do GO CAB UK drivers meet passengers at Edinburgh Airport?",
        answer: "Arrival collections use the designated Pick Up Zone on the ground floor of the multi-storey car park facing the terminal. Exact meeting instructions are provided directly by GO CAB UK once your booking is confirmed."
      },
      {
        question: "Is there a free drop-off or pick-up option at Edinburgh Airport?",
        answer: "Official Edinburgh Airport guidance offers up to 30 minutes free parking in the Long Stay car park, connected to the terminal by a pedestrian walkway with no shuttle bus. Always verify current airport terms before travelling."
      },
      {
        question: "Should I take the tram, Airlink 100 bus, or a direct GO CAB UK transfer?",
        answer: "Edinburgh Trams serve Haymarket and central stops, and Airlink 100 serves the Waverley Bridge area. Both work well for solo travellers with light bags; a direct GO CAB UK transfer suits families, groups, golf bags, late arrivals, and door-to-door hotels."
      },
      {
        question: "Can we book an Estate or MPV for golf bags from Edinburgh Airport?",
        answer: "Yes. List the exact count of golf bags alongside standard suitcases in the booking form so GO CAB UK quotes the right vehicle from our own fleet\u2014such as an Estate, MPV 6, MPV 7, or MPV 8."
      },
      {
        question: "How does booking confirmation work for Edinburgh Airport transfers?",
        answer: "You submit an enquiry directly to GO CAB UK with your flight, postcode, and luggage details. Our team checks availability manually and emails a written quotation; your booking is confirmed only after you accept the quote and receive our confirmation."
      }
    ]
  },
  {
    slug: "glasgow-airport",
    routePath: "/glasgow-airport-transfers/",
    name: "Glasgow Airport",
    iata: "GLA",
    region: "Scotland",
    h1: "Glasgow Airport Transfers",
    seoTitle: "Glasgow Airport Transfers (GLA) \u2013 Quotes | GO CAB UK",
    metaDescription: "Request direct Glasgow Airport (GLA) transfer quotes to Glasgow city centre, Paisley, Edinburgh, and Loch Lomond. GO CAB UK operates its own fleet.",
    cardExcerpt: "M8 Junction 28 guide covering Express Pick-Up, Long Stay shuttle, Express 500 bus, and direct transfers.",
    intro: "Positioned in Paisley just west of the city, Glasgow Airport serves west-central Scotland with domestic, European, and long-haul flights and no railway station inside the terminal. While Heathrow Airport transfers are our main focus, GO CAB UK operates direct Glasgow Airport transfers using our own fleet and our own drivers.",
    pickupInfo: "Arrival pickups use the designated Pickup & Drop Off car park opposite the main terminal exit. Final meeting instructions and direct contact details from the GO CAB UK team are issued once your written quotation is accepted and confirmed.",
    dropoffInfo: "Departing passengers are dropped off at the official Express Pick-Up and Drop-Off forecourt right outside the main terminal, operating cashless exit barriers. Because Glasgow Airport tariffs can change, check the official airport page for current charges; any applicable fees are clearly noted in your written quote.",
    roadAccess: "Situated directly beside M8 Junction 28, giving fast eastbound links into central Glasgow and onward toward Edinburgh, westbound routes to Paisley, Greenock, and Ayrshire, and northbound access via the Erskine Bridge toward Loch Lomond.",
    terminals: [
      {
        name: "Glasgow Main Terminal",
        pickupNote: "One convenient arrivals hall exits straight toward the official Pickup & Drop Off area, multi-storey car park, and outside bus stances.",
        dropoffNote: "Immediate slip road access off M8 Junction 28; allow a small extra buffer during weekday peak traffic approaching the Kingston Bridge into central Glasgow."
      }
    ],
    guideSections: [
      {
        heading: "Express Pick-Up and Drop-Off & Free Long Stay Option",
        paragraphs: [
          "Glasgow Airport\u2019s Express Pick-Up and Drop-Off zone sits right outside the main terminal building for quick forecourt access and uses cashless card or contactless payment at exit barriers.",
          "Drivers looking for a free alternative can use the Long Stay car park, which allows up to one hour free parking with a free shuttle bus connecting to the terminal (check official Glasgow Airport pages for current terms and stay limits). GO CAB UK discloses any applicable airport access or parking charge clearly inside your direct written quotation."
        ]
      },
      {
        heading: "Glasgow Airport Express 500, Paisley Rail Link & Coach Options",
        paragraphs: [
          "Although no railway line runs directly into Glasgow Airport, dedicated bus services link the terminal with central Glasgow and nearby rail stations."
        ],
        bullets: [
          "Glasgow Airport Express (Service 500) \u2014 operated by First Bus from Stance 1, linking the terminal directly with Glasgow city centre (including stops serving Glasgow Central Station, Queen Street Station, and Buchanan Bus Station).",
          "Paisley Gilmour Street rail connection \u2014 the nearest railway station lies just over a mile away, linked by local bus service (McGill\u2019s 757 from Stance 7) for onward rail travel toward Ayrshire or Inverclyde.",
          "National Express coaches \u2014 serve wider UK coach connections from Glasgow Airport.",
          "Direct GO CAB UK transfer \u2014 ideal for families, cruise passengers, groups with luggage, late arrivals, or direct door-to-door trips to West End hotels, Paisley, Edinburgh, or Loch Lomond."
        ]
      },
      {
        heading: "Glasgow City Centre, Paisley & West-Central Scotland",
        paragraphs: [
          "GO CAB UK welcomes direct enquiries covering central Glasgow, the West End, SEC Campus, Paisley and Renfrewshire, Greenock, Ayrshire, Edinburgh, and Loch Lomond accommodation. Our primary marketing and operational focus remains Heathrow Airport, alongside direct UK-wide airport coverage.",
          "Every enquiry is checked manually for vehicle availability across our own fleet before we issue a written quotation\u2014we never promise guaranteed availability without verifying your exact postcode and schedule."
        ]
      },
      {
        heading: "Our Own Fleet, Vehicle Categories & Direct Booking",
        paragraphs: [
          "Your Glasgow Airport transfer is arranged directly with GO CAB UK\u2014our own fleet, our own drivers, and direct customer communication from enquiry to arrival. Choose a Saloon (up to 4 passengers, 2 suitcases), an Estate (up to 4 passengers, 4 suitcases), or an MPV 6, MPV 7, or MPV 8 for families and larger groups.",
          "To request your written quote, submit your pickup, destination, flight details, passenger count, and luggage in the form above. Your booking is confirmed once you accept our written quote and receive confirmation directly from GO CAB UK."
        ]
      }
    ],
    keyTransfers: [
      {
        title: "Glasgow Airport to City Centre",
        distanceNote: "Approx. 9 road miles",
        corridor: "M8 eastbound",
        description: "Direct rides in our own vehicles to city centre hotels, Central Station, SEC Campus, and West End addresses with full luggage space.",
        destinationPrefill: "Glasgow City Centre"
      },
      {
        title: "Glasgow Airport to Edinburgh & Loch Lomond",
        distanceNote: "Approx. 22\u201355 road miles",
        corridor: "M8 eastbound / A82 northbound",
        description: "Pre-booked direct transfers linking Glasgow Airport with Edinburgh hotels or scenic Loch Lomond stays without public transport changes.",
        destinationPrefill: "Edinburgh"
      }
    ],
    popularDestinations: [
      { name: "Glasgow City Centre", approximateNote: "Approx. 9 miles east via M8", slug: "glasgow" },
      { name: "Paisley & Renfrewshire", approximateNote: "Approx. 2\u20135 miles south via A726" },
      { name: "Edinburgh", approximateNote: "Approx. 55 miles east via M8", slug: "edinburgh" }
    ],
    relatedServiceSlugs: ["airport-transfers", "family-airport-transfers", "long-distance-transfers"],
    faqs: [
      {
        question: "Where do GO CAB UK drivers drop off and pick up at Glasgow Airport?",
        answer: "Departures use the Express Pick-Up and Drop-Off forecourt outside the main terminal, while arrival collections use the designated Pickup & Drop Off car park area. Exact meeting details are sent directly by GO CAB UK upon booking confirmation."
      },
      {
        question: "Is there a free drop-off or pick-up alternative at Glasgow Airport?",
        answer: "Official Glasgow Airport guidance offers up to one hour free parking in the Long Stay car park, connected to the terminal by a free shuttle bus. Verify current parking rules on the official airport website before travel."
      },
      {
        question: "Is there a train station at Glasgow Airport?",
        answer: "No. The nearest rail station is Paisley Gilmour Street, connected by local bus (McGill\u2019s 757 from Stance 7). For direct city centre access by bus, First Bus runs the Glasgow Airport Express (Service 500) from Stance 1."
      },
      {
        question: "Do you cover Glasgow Airport trips to Paisley, Edinburgh, and Loch Lomond?",
        answer: "Yes. Enter your Paisley, Edinburgh, or Loch Lomond postcode in the booking enquiry form so GO CAB UK can check availability directly across our own fleet and prepare a written quotation."
      },
      {
        question: "Which vehicles are available for families and groups travelling through Glasgow?",
        answer: "GO CAB UK operates its own fleet across five categories: Saloon, Estate, MPV 6, MPV 7, and MPV 8. Let us know your passenger numbers, suitcases, and any pushchairs or bulky bags so we recommend the right fit."
      }
    ]
  }
];

// src/data/destinations.ts
var DESTINATIONS = [
  {
    slug: "london",
    city: "London",
    region: "Greater London",
    h1: "Private Hire Taxi Transfers in London",
    seoTitle: "London Airport Transfers & Heathrow Taxis | GO CAB UK",
    metaDescription: "Direct London private hire and Heathrow Airport transfers with the GO CAB UK fleet. Covering Central London, Mayfair & Canary Wharf. Request a quote.",
    intro: "London connects five major airports with distinct hotel districts, financial hubs, and mainline rail termini. GO CAB UK operates its own fleet and drivers for direct private hire journeys across Greater London, with Heathrow Airport transfers as our primary focus. Pre-booking gives you a confirmed vehicle category, exact postcode pickup details, and a clear written quotation before you travel.",
    travelContext: "Journeys through Central London must allow for Transport for London (TfL) Congestion Charge hours, Ultra Low Emission Zone (ULEZ) compliance, red-route stopping limits, and weekday commuter congestion. Our team factors known zone rules into your manual written quote before you confirm.",
    nearbyAirportSlugs: ["heathrow-airport", "gatwick-airport", "luton-airport", "stansted-airport", "london-city-airport"],
    commonJourneyTypes: [
      "Direct Heathrow Terminals 2, 3, 4 and 5 transfers to Zone 1 postcodes",
      "Inter-airport road connections to Gatwick, Luton, Stansted, and London City",
      "Paddington, Euston, King\u2019s Cross, and St Pancras rail station collections",
      "Hotel, corporate office, and long-distance UK city transfers"
    ],
    guideSections: [
      {
        heading: "Heathrow Airport Transfers Across Central London",
        paragraphs: [
          "Heathrow Airport is the busiest gateway serving Central London and sits at the heart of the GO CAB UK operation. Travelling directly from Heathrow Terminals 2, 3, 4, or 5 with our own drivers avoids Underground stairs, station interchanges, and carrying heavy luggage across crowded platforms.",
          "While rail options such as the Elizabeth line, Heathrow Express, and Piccadilly line work well for solo travellers heading near major stations with cabin bags, a pre-booked private hire vehicle suits families, late-night landings, multi-bag trips, and direct hotel drop-offs along the M4 and A4 corridors."
        ]
      },
      {
        heading: "Westminster, Soho, Mayfair, the City & Canary Wharf",
        paragraphs: [
          "London travel demand varies sharply by neighbourhood, street layout, and kerbside stopping rules. Our team reviews your exact postcode or hotel entrance before quoting so pickup and drop-off plans stay realistic."
        ],
        bullets: [
          "Westminster & Victoria (SW1) \u2014 government offices, theatres, and hotel clusters near Victoria station.",
          "Soho, Mayfair & the West End (W1) \u2014 tight one-way streets and busy evening kerbside restrictions where drivers stop as close as rules allow.",
          "City of London (EC1\u2013EC4) \u2014 weekday financial and legal district journeys with early-morning airport departures.",
          "Canary Wharf & Docklands (E14) \u2014 corporate towers, serviced apartments, and convenient road links east toward London City Airport."
        ]
      },
      {
        heading: "Other London Airport Connections",
        paragraphs: [
          "Alongside Heathrow, GO CAB UK handles direct enquiries linking London addresses with Gatwick, Luton, Stansted, and London City Airport. Multi-airport travellers connecting between long-haul and short-haul flights can request a direct road transfer rather than routing suitcases across Zone 1.",
          "Specify your exact terminal, airline, and flight number when requesting a quote so our team can plan arrival meeting instructions directly."
        ]
      },
      {
        heading: "Business, Family & Tourist Vehicle Selection",
        paragraphs: [
          "A Saloon suits couples and solo business travellers with up to two checked suitcases, while an Estate provides extended boot room for extra bags or a folding pushchair. Groups travelling together to hotels or cruise departures can choose an MPV 6, 7, or 8 Seater to keep passengers and suitcases in one vehicle from the GO CAB UK fleet.",
          "Add child seat notes, bulky equipment, or exact suitcase counts in the enquiry form so our team recommends the most practical vehicle inside your written quote."
        ]
      }
    ],
    relatedServiceSlugs: ["airport-transfers", "private-taxi-transfers", "family-airport-transfers"],
    relatedRouteSlugs: ["heathrow-to-central-london", "heathrow-to-gatwick", "gatwick-to-heathrow"],
    includeCorporateLink: true,
    officialReferences: [
      {
        label: "TfL Congestion Charge",
        url: "https://tfl.gov.uk/modes/driving/congestion-charge",
        description: "Official charging hours, Zone 1 map, and payment rules for Central London."
      },
      {
        label: "TfL Ultra Low Emission Zone (ULEZ)",
        url: "https://tfl.gov.uk/modes/driving/ultra-low-emission-zone",
        description: "Official Greater London emissions zone guidance."
      }
    ],
    faqs: [
      {
        question: "Which London airports can I travel between?",
        answer: "We accept direct enquiries covering Heathrow, Gatwick, Luton, Stansted, and London City Airport, with Heathrow Airport as our primary focus."
      },
      {
        question: "Is the Congestion Charge discussed before I confirm a Central London trip?",
        answer: "Yes. When your pickup or drop-off falls inside the TfL Congestion Charge zone during operating hours, our manual written quote explains how any applicable charge is handled before you decide."
      },
      {
        question: "Can GO CAB UK pick up directly from Central London hotels and offices?",
        answer: "Our drivers stop as close to your hotel, office, or apartment entrance as local red-route, pedestrianised street, and stopping regulations permit. Include any access notes when enquiring."
      }
    ]
  },
  {
    slug: "manchester",
    city: "Manchester",
    region: "North West England",
    h1: "Manchester Private Hire & Airport Transfers",
    seoTitle: "Manchester Airport & Heathrow Transfers | GO CAB UK",
    metaDescription: "Request direct Manchester private hire quotes for Heathrow Airport, Manchester Airport, Salford, Trafford & MediaCity. Our own fleet and drivers.",
    intro: "Greater Manchester brings together international business districts, major universities, sporting venues, and busy residential suburbs. GO CAB UK operates its own fleet and drivers for direct airport transfers and long-distance journeys, with Heathrow Airport connections alongside Manchester Airport and UK-wide road travel.",
    travelContext: "Common enquiries cover Heathrow-to-Manchester and Manchester-to-Heathrow runs, early departures to Manchester Airport, and cross-Pennine trips along the M6, M56, and M62 corridors. Building sensible departure buffers around peak motorway periods is recommended when planning flights.",
    nearbyAirportSlugs: ["heathrow-airport", "manchester-airport", "birmingham-airport"],
    commonJourneyTypes: [
      "Direct Heathrow-to-Manchester and Manchester-to-Heathrow journeys",
      "Manchester Airport Terminals 2 and 3 (check Ryanair T1 check-in arrangements)",
      "Salford Quays, MediaCity, Trafford, and city centre hotel collections",
      "University term-time moves and cross-Pennine travel to Leeds or Sheffield"
    ],
    guideSections: [
      {
        heading: "Heathrow to Manchester & Long-Distance Airport Travel",
        paragraphs: [
          "For passengers flying long-haul through Heathrow Airport, direct road travel between Manchester and Heathrow avoids carrying heavy suitcases across central London rail stations or making late-night train connections. GO CAB UK reviews your full itinerary manually so your written quote reflects your exact pickup postcode, Heathrow terminal, and luggage count.",
          "Long-distance journeys run directly in a vehicle from our own fleet, giving families, corporate travellers, and visiting academics one continuous door-to-door trip without unscheduled stops or vehicle changes."
        ]
      },
      {
        heading: "Manchester Airport & Local Rail Connections",
        paragraphs: [
          "Closer to home, Manchester Airport serves regional and international departures across the North West. Remember to confirm your airline\u2019s terminal allocation before travel, particularly where check-in arrangements span Terminals 2 and 3 or T1.",
          "Public transport offers fast direct National Rail trains to Manchester Piccadilly, while Bee Network Metrolink trams serve the Manchester Airport to Victoria line (requiring a central interchange such as Cornbrook, Deansgate-Castlefield, or St Peter\u2019s Square for Piccadilly). Pre-booked private hire stays practical when travelling early, late, or with multiple suitcases."
        ]
      },
      {
        heading: "City Centre, Salford, Trafford & MediaCity Areas",
        paragraphs: [
          "Our Manchester transfer enquiries cover central hotels, commercial estates, campuses, and suburban addresses across Greater Manchester:"
        ],
        bullets: [
          "Manchester city centre & Piccadilly \u2014 business hotels, offices, and rail connections.",
          "Salford Quays & MediaCity \u2014 broadcast studios, waterfront apartments, and conference venues.",
          "Trafford \u2014 sporting fixtures, event travel, and surrounding residential postcodes.",
          "South Manchester & university corridors \u2014 Didsbury, Fallowfield, and campus accommodation."
        ]
      },
      {
        heading: "Student, Business & Group Vehicle Choices",
        paragraphs: [
          "Students arriving with trunks and cabin bags often find an Estate more practical than a standard Saloon, while travelling families and project teams frequently request an MPV 6, 7, or 8 Seater to share one vehicle. Always list your exact number of large suitcases and hand luggage pieces when submitting your enquiry.",
          "Early-morning football or concert weekends can tighten motorway access around Trafford and Salford Quays, so sharing hotel check-out or flight check-in details helps our team suggest practical pickup timing when planning your trip.",
          "Because we do not offer instant automated estimates, every Manchester request is reviewed directly by our team to confirm fleet availability and issue a clear fixed-fare quote before booking."
        ]
      }
    ],
    relatedServiceSlugs: ["airport-transfers", "long-distance-transfers", "city-to-city-transfers"],
    relatedRouteSlugs: ["heathrow-to-manchester"],
    includeCorporateLink: true,
    faqs: [
      {
        question: "Can groups request an 8-seater MPV in Manchester?",
        answer: "Yes. Select MPV 8 Seater and enter your passenger and suitcase count so our team can confirm vehicle availability across our own fleet."
      },
      {
        question: "Do you handle direct transfers between Manchester and Heathrow Airport?",
        answer: "Yes. Long-distance Heathrow-to-Manchester and Manchester-to-Heathrow journeys are a core part of our service. Submit your postcode, terminal, and date for a direct written quotation."
      },
      {
        question: "Which Manchester suburbs and business districts are covered?",
        answer: "Enquiries cover Manchester city centre, Salford, MediaCity, Trafford, South Manchester, and surrounding postcodes, subject to availability across our own fleet."
      }
    ]
  },
  {
    slug: "birmingham",
    city: "Birmingham",
    region: "West Midlands",
    h1: "Birmingham Private Hire & Airport Transfers",
    seoTitle: "Birmingham Airport & Heathrow Transfers | GO CAB UK",
    metaDescription: "Pre-book direct Birmingham private hire transfers for Heathrow Airport, BHX, NEC events & Solihull with the GO CAB UK own fleet. Request a written quote.",
    intro: "Located at the crossroads of the M40, M42, and M6, Birmingham generates constant demand for exhibition, corporate, family, and long-haul airport travel. GO CAB UK provides direct private hire journeys using its own fleet and drivers, with Heathrow Airport transfers prioritised alongside Birmingham Airport (BHX) and Midlands connections.",
    travelContext: "Peak weekday traffic around M6 and M42 junctions and busy exhibition calendars at the NEC can slow local approaches. Birmingham\u2019s Clean Air Zone covers central roads inside the A4540 Middleway Ring Road, while the NEC, Birmingham International station, Birmingham Airport, M42, and M40 sit outside the zone.",
    nearbyAirportSlugs: ["heathrow-airport", "birmingham-airport", "manchester-airport"],
    commonJourneyTypes: [
      "Direct Heathrow-to-Birmingham and Birmingham-to-Heathrow transfers",
      "NEC exhibition hall, Resorts World, and Birmingham International collections",
      "Birmingham Airport (BHX) departures and arrivals",
      "Solihull, city centre, and UK city-to-city corporate travel"
    ],
    guideSections: [
      {
        heading: "Heathrow Connections from Birmingham & the West Midlands",
        paragraphs: [
          "Travellers flying internationally from Heathrow Airport often prefer direct private hire transport via the M40 rather than routing luggage through London Euston and Paddington. GO CAB UK operates every journey directly with our own vehicles, supporting solo executives, families, and multi-bag groups heading to Terminals 2, 3, 4, or 5.",
          "Return flight enquiries can be submitted together in a single request so our team confirms availability across our own fleet for both outbound and landing legs."
        ]
      },
      {
        heading: "NEC, Birmingham International, City Centre & Solihull",
        paragraphs: [
          "Birmingham\u2019s business and event hubs spread across both central streets and the eastern M42 corridor. Share your exact venue entrance, hotel name, or residential postcode when requesting a quote:"
        ],
        bullets: [
          "NEC & Birmingham International \u2014 trade shows, conferences, and direct rail-to-road pickups near the M42.",
          "Birmingham city centre \u2014 Colmore Row offices, New Street station, and central hotels inside the Middleway ring road.",
          "Solihull & surrounding suburbs \u2014 family homes, business parks, and early-morning airport departures.",
          "University & residential districts \u2014 Edgbaston and campus accommodation requiring extra boot space for term-time luggage."
        ]
      },
      {
        heading: "Birmingham Airport (BHX) & Regional Links",
        paragraphs: [
          "For European and regional flights through Birmingham Airport (BHX), door-to-door private hire removes parking transfers and works well outside normal daytime rail timetables. Where passengers travel onward to Manchester Airport or other UK cities, our team prepares a bespoke written quote tailored to the exact route.",
          "If your journey starts or ends near Birmingham New Street, Moor Street, or Snow Hill stations, include the closest accessible pick-up street so our driver plans around central traffic restrictions smoothly."
        ]
      },
      {
        heading: "Choosing Vehicles for Exhibition & Group Travel",
        paragraphs: [
          "Exhibitors travelling with display cases, banners, and sample bags should select an Estate or MPV rather than a standard Saloon. Larger families and corporate teams can request an MPV 6, 7, or 8 Seater so colleagues and suitcases travel together comfortably in one vehicle from our own fleet.",
          "Provide full dimensions or item notes in the additional requirements field so GO CAB UK confirms a genuinely suitable vehicle before issuing your written quote."
        ]
      }
    ],
    relatedServiceSlugs: ["airport-transfers", "long-distance-transfers", "family-airport-transfers"],
    relatedRouteSlugs: ["heathrow-to-central-london"],
    includeCorporateLink: true,
    officialReferences: [
      {
        label: "GOV.UK Clean Air Zones",
        url: "https://www.gov.uk/clean-air-zones",
        description: "Official vehicle compliance checker and Clean Air Zone rules for Birmingham."
      },
      {
        label: "NEC Birmingham",
        url: "https://www.thenec.co.uk/",
        description: "Official venue, event calendar, and visitor access information for the NEC."
      }
    ],
    faqs: [
      {
        question: "Do you cover Solihull, Sutton Coldfield, and nearby towns?",
        answer: "Enter your exact postcode in the booking enquiry form and our team will confirm availability across our own fleet."
      },
      {
        question: "Are the NEC and Birmingham Airport inside the Birmingham Clean Air Zone?",
        answer: "No. The Clean Air Zone applies inside the A4540 Middleway Ring Road in central Birmingham. The NEC, Birmingham International station, Birmingham Airport, M42, and M40 sit outside the charging zone."
      },
      {
        question: "Can business teams request quotes for NEC to Heathrow Airport transfers?",
        answer: "Yes. Share your event end time, venue hall, passenger count, and any exhibition equipment so our team can confirm a suitable vehicle and send a direct written quotation."
      }
    ]
  },
  {
    slug: "liverpool",
    city: "Liverpool",
    region: "North West England",
    h1: "Liverpool Private Hire & Airport Transfers",
    seoTitle: "Liverpool to Heathrow & Airport Transfers | GO CAB UK",
    metaDescription: "Direct Liverpool private hire transfers to Heathrow, Manchester Airport & Albert Dock. Our own fleet and drivers for UK journeys. Request a quote.",
    intro: "Liverpool combines a busy cruise terminal, major universities, commercial waterfront districts, and strong long-haul travel demand across Merseyside. GO CAB UK operates its own fleet and drivers for direct private hire journeys, prioritising Heathrow Airport transfers alongside Manchester Airport, Liverpool John Lennon Airport, and longer-distance UK travel.",
    travelContext: "Eastbound journeys toward Manchester Airport typically use the M62 and M56 corridors, while southbound Heathrow Airport transfers connect via the M6 toward London. Pre-booking lets you agree a practical departure window ahead of early flights, cruise embarkations, or weekday commuter peaks.",
    nearbyAirportSlugs: ["heathrow-airport", "manchester-airport", "birmingham-airport"],
    commonJourneyTypes: [
      "Direct Heathrow to Liverpool and Liverpool to Heathrow transfers",
      "Manchester Airport and Liverpool John Lennon Airport collections",
      "Royal Albert Dock, cruise terminal, and Liverpool Lime Street pickups",
      "University term-time moves and long-distance UK city journeys"
    ],
    guideSections: [
      {
        heading: "Heathrow to Liverpool & Long-Haul Airport Travel",
        paragraphs: [
          "For international departures and arrivals via Heathrow Airport, travelling directly by road between Liverpool and Heathrow removes the hassle of carrying heavy suitcases across central London rail interchanges. GO CAB UK operates every journey directly with our own vehicles and drivers, covering Terminals 2, 3, 4, and 5.",
          "Whether travelling for work, returning from a long-haul holiday, or coordinating a family pickup, you receive a manually prepared written quotation before deciding to book."
        ]
      },
      {
        heading: "Manchester Airport & Liverpool John Lennon Connections",
        paragraphs: [
          "Closer to Merseyside, Manchester Airport handles extensive European and long-haul schedules, while Liverpool John Lennon Airport in Speke serves regional and short-haul routes via the A561 and Knowsley Expressway. Mention your exact airline, terminal, and flight number when requesting a quote so our team prepares clear meeting details.",
          "Pre-booked private hire is particularly useful for early-morning check-ins, late landings, and cruise passengers connecting straight between airports and Liverpool\u2019s waterfront piers."
        ]
      },
      {
        heading: "Albert Dock, Lime Street, City Centre & Merseyside Areas",
        paragraphs: [
          "Include exact building entrances, hotel names, or residential postcodes so collections stay straightforward across Liverpool:"
        ],
        bullets: [
          "Royal Albert Dock & waterfront hotels \u2014 visitor accommodation, event venues, and cruise terminal access.",
          "Liverpool Lime Street & city centre \u2014 mainline rail connections, offices, and central apartments.",
          "University districts \u2014 student halls and shared accommodation requiring generous boot space for trunks and boxes.",
          "Surrounding Merseyside & Wirral postcodes \u2014 submit your full address so our team confirms availability across our own fleet."
        ]
      },
      {
        heading: "Choosing Vehicles for Families, Students & Groups",
        paragraphs: [
          "A standard Saloon handles solo travellers and couples with light bags, while an Estate provides extra room for cruise luggage or term-time packing. Larger families and corporate parties can request an MPV 6, 7, or 8 Seater to stay together in one GO CAB UK vehicle.",
          "Note child seats, mobility aids, or bulky suitcases in the enquiry form so our team recommends the right vehicle inside your written quotation. Return flights and multi-leg trips can be submitted together in a single request."
        ]
      }
    ],
    relatedServiceSlugs: ["airport-transfers", "long-distance-transfers", "family-airport-transfers"],
    relatedRouteSlugs: ["heathrow-to-manchester"],
    includeCorporateLink: true,
    faqs: [
      {
        question: "How early should I enquire for Liverpool to Manchester Airport?",
        answer: "Requesting your quote at least 48 hours ahead gives us time to confirm vehicle availability across our own fleet and account for M62 traffic."
      },
      {
        question: "Do you cover direct Liverpool to Heathrow Airport private hire transfers?",
        answer: "Yes. Heathrow to Liverpool and Liverpool to Heathrow journeys are a core focus of GO CAB UK. Enter your exact postcode, terminal, and travel date for a direct written quotation."
      },
      {
        question: "Can GO CAB UK collect from Royal Albert Dock hotels and Lime Street station?",
        answer: "Yes. Drivers stop as close to your hotel entrance, cruise terminal drop-off, or station pickup point as local access rules permit. Add any meeting notes in your enquiry."
      }
    ]
  },
  {
    slug: "leeds",
    city: "Leeds",
    region: "Yorkshire",
    h1: "Leeds Private Hire & Airport Transfers",
    seoTitle: "Leeds to Heathrow & Airport Transfers | GO CAB UK",
    metaDescription: "Request direct Leeds private hire quotes for Heathrow, Manchester Airport & Leeds Bradford. Serving Headingley & city centre with our own fleet.",
    intro: "As a major financial, legal, and university centre in West Yorkshire, Leeds sees steady demand for both regional airport runs and long-haul transfers. GO CAB UK operates its own fleet and drivers directly for Leeds journeys, prioritising Heathrow Airport transfers alongside Manchester Airport and Leeds Bradford Airport connections.",
    travelContext: "Journeys heading south toward Heathrow Airport follow the M1 corridor, while trans-Pennine trips to Manchester Airport cross the M62 over Saddleworth Moor. Seasonal weather, roadworks, and rush-hour congestion mean sensible departure buffers are always recommended before flight check-in.",
    nearbyAirportSlugs: ["heathrow-airport", "manchester-airport", "birmingham-airport"],
    commonJourneyTypes: [
      "Direct Heathrow to Leeds and Leeds to Heathrow transfers",
      "Manchester Airport and Leeds Bradford Airport connections",
      "Leeds city centre, university areas, and Headingley pickups",
      "Corporate travel across West Yorkshire and UK city-to-city journeys"
    ],
    guideSections: [
      {
        heading: "Heathrow to Leeds & Direct Long-Distance Travel",
        paragraphs: [
          "Travelling internationally through Heathrow Airport from Yorkshire often means awkward luggage transfers across London rail termini if relying on trains. Booking directly with GO CAB UK keeps the whole journey in one vehicle from our own fleet, travelling straight between your Leeds address and Heathrow Terminals 2, 3, 4, or 5.",
          "Every enquiry is reviewed manually so your written quotation reflects your exact postcode, date, passenger numbers, and luggage count with no automated guesswork."
        ]
      },
      {
        heading: "Manchester Airport & Leeds Bradford Airport Links",
        paragraphs: [
          "For regional and European departures, Leeds passengers frequently combine enquiries for Leeds Bradford Airport and Manchester Airport. Specify your airline, terminal, and return flight details inside the booking form so our team confirms pickup planning directly.",
          "Direct private hire removes the need for multi-bus airport connections when travelling early, late, or with heavy checked suitcases."
        ]
      },
      {
        heading: "City Centre, University Areas & Headingley",
        paragraphs: [
          "Our Leeds enquiries serve commercial offices, campuses, sporting venues, and residential suburbs:"
        ],
        bullets: [
          "Leeds city centre \u2014 financial offices, hotels, and Leeds railway station collections.",
          "University districts \u2014 term-time arrivals and departures for students and visiting academics.",
          "Headingley \u2014 residential streets, stadium event travel, and nearby guest accommodation.",
          "Outer West Yorkshire postcodes \u2014 provide your full postcode so our team confirms availability across our own fleet."
        ]
      },
      {
        heading: "Vehicle & Luggage Planning for Groups & Students",
        paragraphs: [
          "Solo executives with cabin bags typically choose a Saloon, whereas students moving halls or families packing for long-haul flights benefit from an Estate\u2019s deeper boot. For teams, sports groups, and larger families, an MPV 6, 7, or 8 Seater keeps everyone and their suitcases together in a single vehicle.",
          "Adding notes about oversized boxes, pushchairs, or extra hand luggage helps GO CAB UK quote an accurately sized vehicle from the outset. Early advance requests are especially sensible during graduation weeks, major Headingley fixtures, and holiday travel peaks.",
          "When coordinating outbound and return flights together, enter both travel dates in a single return enquiry so our team reviews fleet availability and issues one clear written quotation with no payment taken up front."
        ]
      }
    ],
    relatedServiceSlugs: ["airport-transfers", "long-distance-transfers", "city-to-city-transfers"],
    relatedRouteSlugs: ["heathrow-to-manchester"],
    includeCorporateLink: true,
    officialReferences: [
      {
        label: "Visit Leeds",
        url: "https://www.visitleeds.co.uk/",
        description: "Official visitor, event, and city information for Leeds."
      }
    ],
    faqs: [
      {
        question: "Can I book a return journey from Leeds to Manchester Airport?",
        answer: "Yes. Select Return in the booking form and add both departure and landing dates and times."
      },
      {
        question: "Does GO CAB UK provide direct Leeds to Heathrow Airport transfers?",
        answer: "Yes. Heathrow to Leeds and Leeds to Heathrow journeys are handled directly using our own fleet and drivers. Submit your postcode and flight details for a written quotation."
      },
      {
        question: "Which vehicle suits student luggage moving from Headingley or university halls?",
        answer: 'If you carry more than two large suitcases or boxes, choose an Estate or select "Recommend the right vehicle" so our team matches a suitable car from our own fleet.'
      }
    ]
  },
  {
    slug: "bristol",
    city: "Bristol",
    region: "South West England",
    h1: "Bristol Private Hire & Airport Transfers",
    seoTitle: "Bristol to Heathrow & BRS Airport Transfers | GO CAB UK",
    metaDescription: "Direct Bristol private hire transfers to Heathrow, Bristol Airport & Bath. Serving Clifton, Temple Meads & groups with the GO CAB UK own fleet.",
    intro: "As the commercial and cultural gateway to South West England, Bristol connects directly along the M4 toward Heathrow Airport and south via the A38 to Bristol Airport (BRS). GO CAB UK operates its own fleet and drivers to deliver straightforward, door-to-door private hire transfers with clear written quotations before travel.",
    travelContext: "Central journeys near Temple Meads and sections of the A4 Bath Road touch Bristol\u2019s Clean Air Zone boundary, whereas the M4 and M32 motorways remain outside the zone. Pre-booking removes uncertainty over urban access rules and luggage handling for early or late departures.",
    nearbyAirportSlugs: ["heathrow-airport", "bristol-airport", "gatwick-airport"],
    commonJourneyTypes: [
      "Direct Heathrow Airport transfers along the M4 corridor",
      "Bristol Airport (BRS) pickups and departures via the A38",
      "Bristol Temple Meads, Clifton, and harbourside hotel collections",
      "Onward private hire journeys to Bath, Cardiff, and the South West"
    ],
    guideSections: [
      {
        heading: "Heathrow Airport Transfers Along the M4",
        paragraphs: [
          "For long-haul and international flights leaving London, Heathrow Airport is GO CAB UK\u2019s primary focus for Bristol passengers. Travelling directly along the M4 in a pre-booked vehicle avoids dragging suitcases across rail connections at Paddington and keeps families or colleagues together from doorstep to terminal.",
          "Submit your flight number and Heathrow terminal (2, 3, 4, or 5) inside the enquiry form so our team confirms pickup instructions and vehicle availability directly."
        ]
      },
      {
        heading: "Clifton, Temple Meads, Bath & Surrounding Areas",
        paragraphs: [
          "Bristol\u2019s hilly streets, historic terraces, and surrounding towns make exact postcode details especially helpful when planning pickups:"
        ],
        bullets: [
          "Clifton & Redland \u2014 university areas, Georgian crescents, and boutique hotels with tighter street parking.",
          "Bristol Temple Meads & Harbourside \u2014 mainline rail connections, offices, and central visitor accommodation.",
          "Bath connections \u2014 direct transfers linking neighbouring Bath hotels, universities, and homes with Heathrow or Bristol Airport.",
          "North Bristol & M4/M5 corridor \u2014 business parks, commuter suburbs, and cross-Severn travel toward Cardiff."
        ]
      },
      {
        heading: "Bristol Airport (BRS) & Gatwick Alternatives",
        paragraphs: [
          "Alongside Heathrow, GO CAB UK handles enquiries connecting Bristol and Bath with Bristol Airport south along the A38 and with Gatwick Airport for holiday and long-haul flights. Pre-booked cars are especially practical when early check-in times fall before regular coach or rail connections.",
          "Where travellers arrive at Bristol Temple Meads by rail before continuing onward to the airport or surrounding Somerset towns, include your expected train arrival time and platform side notes inside the enquiry form."
        ]
      },
      {
        heading: "Practical Vehicle Choices for Luggage & Groups",
        paragraphs: [
          "Holidaymakers, university students, and business teams often underestimate suitcase space when booking standard cars. Choose a Saloon for light luggage, an Estate for extra suitcases or a pushchair, or an MPV 6, 7, or 8 Seater to keep the whole party in one GO CAB UK vehicle.",
          "Direct enquiries are reviewed manually by our team, who check fleet availability, note any relevant urban zone access rules, and return a clear written quotation before you commit.",
          "If you are unsure which category fits best, select the option for our team to recommend a vehicle and include accurate passenger, suitcase, and hand-luggage counts."
        ]
      }
    ],
    relatedServiceSlugs: ["airport-transfers", "long-distance-transfers", "family-airport-transfers"],
    relatedRouteSlugs: ["heathrow-to-gatwick"],
    includeCorporateLink: true,
    officialReferences: [
      {
        label: "GOV.UK Clean Air Zones",
        url: "https://www.gov.uk/clean-air-zones",
        description: "Official UK portal for checking Bristol Clean Air Zone rules and vehicle compliance."
      }
    ],
    faqs: [
      {
        question: "Do you cover nearby Bath or Weston-super-Mare enquiries?",
        answer: "Yes, submit your exact pickup postcode so our team can confirm availability across our own fleet in your town."
      },
      {
        question: "Does the Bristol Clean Air Zone affect M4 journeys to Heathrow?",
        answer: "The M4 and M32 motorways are outside Bristol\u2019s Clean Air Zone, though central roads near Temple Meads and parts of the A4 fall inside the boundary. Our written quote considers your exact pickup address before you confirm."
      },
      {
        question: "Can families book a single MPV from Bristol to Heathrow Airport?",
        answer: "Yes. Request an MPV 6, 7, or 8 Seater and enter exact passenger and suitcase numbers so our team can match a suitable vehicle from our own fleet."
      }
    ]
  },
  {
    slug: "oxford",
    city: "Oxford",
    region: "South East England",
    h1: "Oxford Private Hire & Airport Transfers",
    seoTitle: "Oxford to Heathrow Airport Transfers | GO CAB UK",
    metaDescription: "Direct Oxford private hire transfers to and from Heathrow, Gatwick & regional airports. Student, academic & business travel with the GO CAB UK fleet.",
    intro: "Home to historic university colleges, research campuses, and international visitors, Oxford relies heavily on direct road links to Heathrow Airport along the M40 corridor. GO CAB UK operates its own fleet and drivers to handle student, academic, corporate, and tourist airport transfers with clear written quotations.",
    travelContext: "Parts of central Oxford fall within the Zero Emission Zone (including streets around Cornmarket Street, Queen Street, and Bonn Square), alongside pedestrianised college lanes where vehicle access is restricted. Sharing your exact college lodge, hotel entrance, or street postcode helps our team confirm practical pickup points.",
    nearbyAirportSlugs: ["heathrow-airport", "gatwick-airport", "luton-airport", "birmingham-airport"],
    commonJourneyTypes: [
      "Direct Heathrow Terminals 2, 3, 4 and 5 transfers via the M40",
      "University term-start arrivals and student luggage moves",
      "Academic conference, hotel, and visiting speaker collections",
      "Gatwick, Luton, and Birmingham Airport connections"
    ],
    guideSections: [
      {
        heading: "Oxford to Heathrow Airport Transfers",
        paragraphs: [
          "Heathrow is the primary international airport serving Oxford and the central focus of GO CAB UK. While scheduled coach services such as The Airline operate frequent links from Gloucester Green and Thornhill Park & Ride to Heathrow and Gatwick, a pre-booked private hire vehicle removes the need to haul suitcases to a coach stop or wait outdoors in early-morning weather.",
          "Our own drivers collect directly from accessible addresses across Oxford and drop off straight at your Heathrow terminal, or coordinate meeting instructions for your return arrival."
        ]
      },
      {
        heading: "City Centre, Colleges, Hotels & Surrounding Areas",
        paragraphs: [
          "Because central Oxford balances medieval street patterns with modern science and business estates, accurate address notes keep pickups smooth:"
        ],
        bullets: [
          "University colleges & city centre \u2014 specify the nearest accessible porter\u2019s lodge or loading bay for narrow or restricted streets.",
          "Hotels & conference venues \u2014 direct collections for visiting academics, tourists, and wedding guests.",
          "Research & business campuses \u2014 Headington, Cowley, and science parks serving weekday corporate departures.",
          "Surrounding Oxfordshire towns \u2014 submit any outer postcode so our team can confirm availability across our own fleet."
        ]
      },
      {
        heading: "Gatwick, Luton & Birmingham Airport Links",
        paragraphs: [
          "In addition to Heathrow, Oxford travellers frequently request direct transfers to Gatwick Airport, Luton Airport, and Birmingham Airport via the A34 and M40 corridors. Combining two legs into a return enquiry allows our team to review both dates together in one written quotation.",
          "Advance enquiries are particularly helpful during university matriculation, graduation weeks, and summer conference periods when demand for larger Estate and MPV vehicles rises across Oxfordshire."
        ]
      },
      {
        heading: "Luggage Planning for Students & Visiting Families",
        paragraphs: [
          "International students moving into Oxford halls often travel with oversized trunks, garment bags, and cabin cases that exceed a standard Saloon boot. An Estate handles extra checked luggage comfortably for up to four passengers, while visiting families can book an MPV 6, 7, or 8 Seater to stay together in one vehicle.",
          "Always note extra boxes, musical instruments, or folding pushchairs when requesting your direct written quote from GO CAB UK. No payment is taken until you review and accept the quotation."
        ]
      }
    ],
    relatedServiceSlugs: ["airport-transfers", "family-airport-transfers", "private-taxi-transfers"],
    relatedRouteSlugs: ["heathrow-to-gatwick", "gatwick-to-heathrow"],
    includeCorporateLink: true,
    officialReferences: [
      {
        label: "The Airline (Oxford Bus Company)",
        url: "https://www.theairline.co.uk/",
        description: "Official scheduled coach information linking Oxford with Heathrow and Gatwick airports."
      }
    ],
    faqs: [
      {
        question: "Is an Estate or MPV better for university luggage from Oxford?",
        answer: 'If you have more than two large suitcases or boxes, choosing Estate or selecting "Recommend the right vehicle" helps us quote a practical car.'
      },
      {
        question: "Can GO CAB UK collect from Oxford university colleges?",
        answer: "Drivers stop at the nearest permitted point to your college lodge, hall, or hotel entrance, taking pedestrianised lanes and Oxford Zero Emission Zone rules into account. Add lodge details in your enquiry."
      },
      {
        question: "Do you cover Heathrow Airport return pickups back to Oxford?",
        answer: "Yes. Choose Return on the enquiry form and enter both flight dates, times, and flight numbers so our team can confirm both journeys in writing."
      }
    ]
  },
  {
    slug: "cambridge",
    city: "Cambridge",
    region: "East of England",
    h1: "Cambridge Private Hire & Airport Transfers",
    seoTitle: "Cambridge to Heathrow & Stansted Transfers | GO CAB UK",
    metaDescription: "Request direct Cambridge private hire quotes for Heathrow, Stansted & Luton airports. University, business & family travel with the GO CAB UK fleet.",
    intro: "Cambridge combines world-leading research parks, historic university colleges, and a steady calendar of international conferences and family visits. GO CAB UK operates its own fleet and drivers for direct airport transfers across the UK, giving priority to Heathrow Airport connections alongside Stansted, Luton, and Gatwick.",
    travelContext: "Restricted historic streets in central Cambridge mean exact pickup postcodes or hotel loading points matter when arranging collections. Pre-booked private hire helps academic guests, overseas students, and executives travel straight from doorstep to airport terminal without navigating busy station interchanges.",
    nearbyAirportSlugs: ["heathrow-airport", "stansted-airport", "luton-airport", "gatwick-airport"],
    commonJourneyTypes: [
      "Direct Heathrow Airport long-haul transfers from Cambridge",
      "Stansted Airport journeys along the M11 corridor",
      "Luton Airport connections via the A505",
      "Corporate trips, university arrivals, and Central London travel"
    ],
    guideSections: [
      {
        heading: "Heathrow Airport Transfers from Cambridge",
        paragraphs: [
          "For intercontinental flights, Heathrow Airport is GO CAB UK\u2019s primary focus for Cambridge travellers. Because there is no direct rail route from Cambridge straight to Heathrow without changing inside London, passengers carrying luggage otherwise have to rely on station transfers or scheduled coach services from Cambridge Parkside.",
          "A direct private hire car from the GO CAB UK fleet eliminates transfers altogether, collecting straight from your home, college, hotel, or office and travelling directly to Terminals 2, 3, 4, or 5."
        ]
      },
      {
        heading: "Comparing Direct Private Hire with Public Transport",
        paragraphs: [
          "Public transport works well for light-packing solo travellers heading north-south on specific corridors: Cambridge railway station runs direct trains to Stansted Airport (note that the Stansted Express itself operates between London and Stansted), while National Express coaches connect Cambridge with Heathrow terminals.",
          "Pre-booked private hire becomes the more practical choice when departing at unsociable hours, travelling with children or colleagues, managing multiple large suitcases, or starting at residential addresses and science parks away from the city centre."
        ]
      },
      {
        heading: "University Areas, Hotels & Technology Campuses",
        paragraphs: [
          "Cambridge transfer enquiries regularly serve distinct pockets across the city and surrounding villages:"
        ],
        bullets: [
          "Historic centre & colleges \u2014 note the closest vehicle-accessible street or porter\u2019s lodge where bollard restrictions apply.",
          "Science & business parks \u2014 direct weekday pickups for corporate visitors and research teams.",
          "Station area & hotels \u2014 convenient collections for business travellers and tourists staying near central transport links.",
          "Suburban residential areas \u2014 door-to-door early-morning runs without relying on local connecting buses."
        ]
      },
      {
        heading: "Vehicles for Academic, Business & Family Journeys",
        paragraphs: [
          "Select a Saloon for light business bags, an Estate for extra term-time suitcases, or an MPV 6, 7, or 8 Seater for family groups and conference teams sharing one vehicle from our own fleet. Every request receives a manual review and clear written quotation before confirmation.",
          "When travelling during busy university arrival weekends, May Week, or international symposiums, share your preferred pickup window and flight details early so our team can check vehicle availability across our own fleet.",
          "Include child seat notes, extra luggage counts, and return flight numbers in a single enquiry when booking both outbound and landing legs together."
        ]
      }
    ],
    relatedServiceSlugs: ["airport-transfers", "long-distance-transfers", "city-to-city-transfers"],
    relatedRouteSlugs: ["heathrow-to-central-london", "heathrow-to-gatwick"],
    includeCorporateLink: true,
    faqs: [
      {
        question: "Which airports are closest to Cambridge?",
        answer: "Stansted Airport is typically the closest major airport along the M11, followed by Luton Airport via the A505. For long-haul flights, GO CAB UK also provides direct Heathrow Airport transfers with our own fleet."
      },
      {
        question: "Is there a direct train from Cambridge straight to Heathrow Airport?",
        answer: "No. Rail journeys from Cambridge to Heathrow require changing stations in London, though direct trains run to Stansted Airport and coaches serve Heathrow. A pre-booked private hire transfer provides one direct door-to-door journey."
      },
      {
        question: "Can colleagues travelling from Cambridge science parks share an MPV?",
        answer: "Yes. Request an MPV 6, 7, or 8 Seater and enter passenger and suitcase counts so our team can confirm fleet availability and prepare a single written quotation."
      }
    ]
  },
  {
    slug: "nottingham",
    city: "Nottingham",
    region: "East Midlands",
    h1: "Nottingham Private Hire & Airport Transfers",
    seoTitle: "Nottingham to Heathrow & Airport Transfers | GO CAB UK",
    metaDescription: "Direct Nottingham private hire quotes for Heathrow, East Midlands & Birmingham Airport. Serving Beeston, campuses & city centre with our own fleet.",
    intro: "Positioned close to the M1 motorway in the East Midlands, Nottingham links easily with both regional airports and London\u2019s major hubs. GO CAB UK operates its own fleet and drivers for direct private hire journeys across the UK, placing Heathrow Airport transfers first alongside East Midlands Airport and Birmingham Airport travel.",
    travelContext: "Enquiries from Nottingham regularly include long-haul M1 runs to Heathrow Airport, term-time student luggage collections, and business trips across the Midlands. Because motorway junctions near Derby and Leicester can build up at peak periods, allowing a sensible buffer ahead of flight check-in is recommended.",
    nearbyAirportSlugs: ["heathrow-airport", "birmingham-airport", "manchester-airport", "luton-airport"],
    commonJourneyTypes: [
      "Direct Heathrow to Nottingham and Nottingham to Heathrow journeys",
      "East Midlands Airport and Birmingham Airport transfers",
      "University campuses, Beeston, and Nottingham city centre pickups",
      "Long-distance family and corporate travel along the M1 corridor"
    ],
    guideSections: [
      {
        heading: "Heathrow to Nottingham Airport Transfers",
        paragraphs: [
          "For international flights operating through Heathrow Airport, direct private hire between Nottingham and Terminals 2, 3, 4, or 5 avoids transferring suitcases across central London rail stations. Travelling straight from door to terminal in a GO CAB UK vehicle suits families, business passengers, and returning students alike.",
          "Our team reviews each enquiry manually and replies with a written quotation rather than instant automated pricing, ensuring your vehicle size and pickup details are confirmed up front."
        ]
      },
      {
        heading: "East Midlands Airport & Birmingham Airport Links",
        paragraphs: [
          "Alongside Heathrow, Nottingham travellers regularly request rides to East Midlands Airport for short-haul and holiday routes, as well as Birmingham Airport and Manchester Airport for wider flight schedules. Sharing your airline and flight number helps our team plan your departure or arrival smoothly.",
          "Pre-booked private hire stays practical when early flights or late returns fall outside regular bus and train timetables."
        ]
      },
      {
        heading: "City Centre, University Campuses & Beeston",
        paragraphs: [
          "Our Nottingham enquiries cover central hotels, academic campuses, business parks, and surrounding towns:"
        ],
        bullets: [
          "Nottingham city centre \u2014 commercial offices, visitor hotels, and rail station connections.",
          "University campuses \u2014 student accommodation and halls with heavy seasonal suitcase loads.",
          "Beeston & West Bridgford \u2014 residential postcodes, family homes, and early-morning airport starts.",
          "Wider Nottinghamshire \u2014 submit your exact postcode so our team confirms fleet availability for your area."
        ]
      },
      {
        heading: "Vehicle Guidance for Student, Family & Group Trips",
        paragraphs: [
          "A Saloon suits one to four passengers travelling light, while an Estate accommodates extra suitcases for extended stays or university moves. Families and colleagues travelling together frequently select an MPV 6, 7, or 8 Seater so everyone shares a single vehicle from the GO CAB UK fleet.",
          "Submitting accurate passenger, checked-suitcase, and hand-luggage totals allows our team to confirm the right category inside your written quotation. Advance enquiries are especially helpful during September arrivals, graduation weekends, and school holiday departures.",
          "If your group is travelling from multiple addresses in Nottingham or Beeston, mention each pickup postcode inside the additional notes box so our team plans the route and confirms vehicle availability accurately."
        ]
      }
    ],
    relatedServiceSlugs: ["airport-transfers", "long-distance-transfers", "family-airport-transfers"],
    relatedRouteSlugs: ["heathrow-to-central-london"],
    includeCorporateLink: true,
    officialReferences: [
      {
        label: "East Midlands Airport",
        url: "https://www.eastmidlandsairport.com/",
        description: "Official terminal, airline, and passenger access information for East Midlands Airport."
      }
    ],
    faqs: [
      {
        question: "Do you handle group enquiries from Nottingham?",
        answer: "Yes. Request an MPV 6, 7 or 8 Seater and share exact luggage counts for an accurate manual quotation."
      },
      {
        question: "Can I request a direct Nottingham to Heathrow Airport transfer?",
        answer: "Yes. Heathrow to Nottingham and Nottingham to Heathrow transfers are a primary focus of GO CAB UK using our own fleet and drivers. Submit your exact postcode and flight details for a written quote."
      },
      {
        question: "Do you cover university campuses and Beeston pickups?",
        answer: "Enter your exact hall, campus building, or Beeston postcode in the enquiry form so our team can confirm availability across our own fleet."
      }
    ]
  },
  {
    slug: "sheffield",
    city: "Sheffield",
    region: "South Yorkshire",
    h1: "Sheffield Private Hire & Airport Transfers",
    seoTitle: "Sheffield to Heathrow & Airport Transfers | GO CAB UK",
    metaDescription: "Direct Sheffield private hire transfers to Heathrow, Manchester & East Midlands Airport. Covering Meadowhall & city centre with our own fleet.",
    intro: "Sitting alongside the Peak District and the M1 corridor, Sheffield connects South Yorkshire travellers directly south toward London airports and west across the hills to Manchester. GO CAB UK operates its own fleet and drivers for direct private hire journeys, with Heathrow Airport transfers at the heart of our service.",
    travelContext: "Cross-Peak routes via the Woodhead and Snake Pass roads can be affected by winter weather and seasonal roadworks, while central Sheffield operates a Class C Clean Air Zone inside the inner ring road covering certain commercial vehicles, taxis, and private hire vehicles. Sharing your exact postcode helps our team plan and quote accurately.",
    nearbyAirportSlugs: ["heathrow-airport", "manchester-airport", "birmingham-airport"],
    commonJourneyTypes: [
      "Direct Heathrow to Sheffield and Sheffield to Heathrow transfers",
      "Manchester Airport trans-Pennine and East Midlands Airport trips",
      "Sheffield city centre, university areas, and Meadowhall pickups",
      "Group, family, and corporate travel across Yorkshire and the UK"
    ],
    guideSections: [
      {
        heading: "Heathrow to Sheffield Private Hire Transfers",
        paragraphs: [
          "For long-haul flights departing from or landing at Heathrow Airport, direct road travel via the M1 corridor gives Sheffield passengers a continuous door-to-terminal journey without changing trains inside London. GO CAB UK uses its own fleet and drivers, serving Heathrow Terminals 2, 3, 4, and 5.",
          "Every enquiry receives a manual review and clear written quotation before you commit, with no instant automated pricing or upfront enquiry charge."
        ]
      },
      {
        heading: "Manchester Airport & East Midlands Connections",
        paragraphs: [
          "Regional enquiries from Sheffield often focus on Manchester Airport over the Pennines or East Midlands Airport south along the M1, with Birmingham Airport also available for wider itineraries. Providing your flight number, terminal, and departure time helps our team suggest a practical pickup buffer.",
          "During autumn and winter months, extra planning margin is advisable across high-ground trans-Pennine crossings."
        ]
      },
      {
        heading: "City Centre, University Areas & Meadowhall",
        paragraphs: [
          "Accurate pickup notes keep collections straightforward across Sheffield\u2019s hills, retail hubs, and campuses:"
        ],
        bullets: [
          "Sheffield city centre \u2014 hotels, business addresses, and Sheffield railway station inside the inner ring road.",
          "University districts \u2014 term-time arrivals, academic conferences, and international student luggage.",
          "Meadowhall & Lower Don Valley \u2014 shopping, rail interchange, and commercial park pickups close to the M1.",
          "Residential suburbs & surrounding towns \u2014 add your full postcode so our team confirms fleet availability."
        ]
      },
      {
        heading: "Selecting the Right Vehicle for Luggage & Groups",
        paragraphs: [
          "Choose a Saloon for light business or couple travel, or an Estate when carrying extra suitcases, folding buggies, or student boxes. Larger families, sports parties, and travelling colleagues can request an MPV 6, 7, or 8 Seater to keep passengers and checked bags together in one vehicle from our own fleet.",
          "Let our team know about return flights or oversized items inside the enquiry form so your direct written quote covers everything clearly. No card payment is taken on enquiry, and confirmed pickups come directly from GO CAB UK with clear meeting instructions."
        ]
      }
    ],
    relatedServiceSlugs: ["airport-transfers", "long-distance-transfers", "city-to-city-transfers"],
    relatedRouteSlugs: ["heathrow-to-manchester"],
    includeCorporateLink: true,
    officialReferences: [
      {
        label: "GOV.UK Clean Air Zones",
        url: "https://www.gov.uk/clean-air-zones",
        description: "Official vehicle compliance checker and Sheffield Class C Clean Air Zone information."
      },
      {
        label: "East Midlands Airport",
        url: "https://www.eastmidlandsairport.com/",
        description: "Official terminal and travel access information for East Midlands Airport."
      }
    ],
    faqs: [
      {
        question: "Are winter travel times allowed for over the Peak District?",
        answer: "Yes. Note your flight departure time in the form so our team can suggest a practical pickup buffer when quoting."
      },
      {
        question: "Does GO CAB UK handle direct Sheffield to Heathrow Airport journeys?",
        answer: "Yes. Heathrow to Sheffield and Sheffield to Heathrow transfers are a primary focus using our own fleet and drivers. Submit your postcode and travel dates for a direct written quotation."
      },
      {
        question: "Does Sheffield have a Clean Air Zone affecting private hire pickups?",
        answer: "Sheffield operates a Class C Clean Air Zone inside the inner ring road covering taxis, private hire vehicles, and certain commercial vehicles. Any relevant access considerations are checked before issuing your written quote."
      }
    ]
  },
  {
    slug: "cardiff",
    city: "Cardiff",
    region: "Wales",
    h1: "Cardiff Private Hire & Airport Transfers",
    seoTitle: "Cardiff to Heathrow & Airport Transfers | GO CAB UK",
    metaDescription: "Direct Cardiff private hire transfers to Heathrow, Bristol Airport & Cardiff Bay. Wales-to-England journeys with the GO CAB UK own fleet.",
    intro: "Connecting South Wales directly along the M4 corridor, Cardiff generates consistent demand for cross-border airport transfers into England. GO CAB UK operates its own fleet and drivers for direct private hire journeys, placing Heathrow Airport transfers first alongside Bristol Airport, Gatwick, and longer-distance UK travel.",
    travelContext: "Eastbound journeys cross the toll-free M4 Prince of Wales Bridge before branching toward Bristol Airport or continuing straight east to Heathrow Airport. Because major stadium events and city-centre road closures can restrict kerbside access near Cardiff Central, providing exact pickup details helps our team plan smoothly.",
    nearbyAirportSlugs: ["heathrow-airport", "bristol-airport", "gatwick-airport"],
    commonJourneyTypes: [
      "Direct Heathrow to Cardiff and Cardiff to Heathrow transfers",
      "Cardiff to Bristol Airport cross-Severn journeys",
      "Cardiff city centre, Cardiff Bay, and Cardiff Central pickups",
      "Long-distance private hire journeys between Wales and England"
    ],
    guideSections: [
      {
        heading: "Heathrow to Cardiff Transfers Across the M4",
        paragraphs: [
          "For international flights leaving London, Heathrow Airport is GO CAB UK\u2019s primary focus for Cardiff passengers. Direct road travel along the M4 avoids hauling heavy suitcases across Paddington rail connections and brings families, students, and executives straight from South Wales to Terminals 2, 3, 4, or 5.",
          "Each enquiry is reviewed manually by our team, who confirm availability across our own fleet and send a clear written quotation before you decide to book."
        ]
      },
      {
        heading: "Bristol Airport & Regional Connections",
        paragraphs: [
          "Travellers using Bristol Airport regularly book direct road transfers across the Prince of Wales Bridge and onward via the M49 and A4/A370 corridors, while Gatwick Airport enquiries support wider long-haul and holiday schedules. Include your airline, terminal, and return flight details so both legs are reviewed together.",
          "Door-to-door private hire is especially useful for early check-ins where public transport links require multiple changes or early coach station waits."
        ]
      },
      {
        heading: "Cardiff City Centre, Cardiff Bay & Cardiff Central",
        paragraphs: [
          "Our Cardiff transfer enquiries span commercial hubs, waterfront venues, campuses, and suburban addresses:"
        ],
        bullets: [
          "Cardiff city centre \u2014 hotels, business offices, and match-day or concert venue collections.",
          "Cardiff Bay \u2014 waterfront apartments, government buildings, and visitor accommodation.",
          "Cardiff Central \u2014 mainline rail station connections for onward travel across South Wales.",
          "University areas & surrounding towns \u2014 add exact hall, street, or outer South Wales postcodes for a manual availability check."
        ]
      },
      {
        heading: "Vehicle Choices for Cross-Border & Group Travel",
        paragraphs: [
          "Standard Saloon cars suit solo travellers and couples travelling with light bags, while an Estate accommodates extra suitcases for extended trips or university terms. Groups, families, and corporate teams can select an MPV 6, 7, or 8 Seater to travel together in one vehicle from our own fleet.",
          "Note child seats, extra boxes, or stadium event timings in your enquiry form so GO CAB UK quotes an accurately matched vehicle with no hidden guesswork. Return Wales-to-England itineraries can be submitted in one request so both travel dates are confirmed in writing together."
        ]
      }
    ],
    relatedServiceSlugs: ["airport-transfers", "long-distance-transfers", "city-to-city-transfers"],
    relatedRouteSlugs: ["heathrow-to-gatwick"],
    includeCorporateLink: true,
    officialReferences: [
      {
        label: "Cardiff Airport",
        url: "https://www.cardiff-airport.com/",
        description: "Official terminal and passenger travel information for South Wales."
      },
      {
        label: "Visit Cardiff",
        url: "https://www.visitcardiff.com/",
        description: "Official visitor, event, and city access guidance for Cardiff and Cardiff Bay."
      }
    ],
    faqs: [
      {
        question: "Can I book a Cardiff to Heathrow return trip?",
        answer: "Yes. Choose Return on the enquiry form and enter both flight dates and times."
      },
      {
        question: "Are there tolls on the M4 Prince of Wales Bridge between Cardiff and England?",
        answer: "No. Tolls on both the Prince of Wales Bridge and the M48 Severn Bridge were permanently abolished, so crossing the estuary into England carries no bridge toll."
      },
      {
        question: "Do you cover pickups in Cardiff Bay as well as Cardiff Central?",
        answer: "Yes. Enter your exact Cardiff Bay hotel, apartment, or station-side postcode so our team can confirm availability across our own fleet and issue a written quotation."
      }
    ]
  },
  {
    slug: "edinburgh",
    city: "Edinburgh",
    region: "Scotland",
    h1: "Edinburgh Private Hire & Airport Transfers",
    seoTitle: "Edinburgh to Heathrow & Airport Transfers | GO CAB UK",
    metaDescription: "Direct Edinburgh private hire quotes for Heathrow, Edinburgh Airport & Glasgow Airport. Old Town, New Town & Waverley with our own fleet.",
    intro: "Edinburgh welcomes international tourists, students, conference delegates, and corporate visitors throughout the year. GO CAB UK operates its own fleet and drivers for direct private hire journeys across the UK, supporting Heathrow Airport long-distance transfers alongside Edinburgh Airport (EDI) and Glasgow Airport (GLA) connections.",
    travelContext: "Central Edinburgh enforces a Low Emission Zone affecting non-compliant vehicles including taxis and private hire cars, while narrow cobbled lanes in the Old Town and summer festival road closures restrict kerbside stopping. Sharing your exact hotel or street postcode keeps pickup planning realistic.",
    nearbyAirportSlugs: ["heathrow-airport", "edinburgh-airport", "glasgow-airport"],
    commonJourneyTypes: [
      "Direct Heathrow to Edinburgh and Edinburgh to Heathrow enquiries",
      "Edinburgh Airport (EDI) door-to-door transfers",
      "Old Town, New Town, Haymarket, and Waverley collections",
      "Glasgow Airport (GLA) connections along the M8 and golf group travel"
    ],
    guideSections: [
      {
        heading: "Heathrow to Edinburgh Long-Distance Enquiries",
        paragraphs: [
          "For passengers connecting between Scotland and long-haul international flights via Heathrow Airport, GO CAB UK accepts direct enquiries for long-distance private hire between Edinburgh and Heathrow Terminals 2, 3, 4, and 5 using our own fleet and drivers.",
          "Because every request is checked manually rather than priced automatically, our team confirms fleet availability and returns a clear written quotation before you choose to proceed."
        ]
      },
      {
        heading: "Edinburgh Airport & Glasgow Airport Connections",
        paragraphs: [
          "Closer to home, Edinburgh Airport sits west of the city off the A8, with Edinburgh Trams offering fixed-route public transport into central stops such as Haymarket and Princes Street. Pre-booked private hire stays practical for families, late-night landings, golf parties, and direct hotel drop-offs without dragging suitcases from tram stops.",
          "Our team also handles cross-country enquiries linking Edinburgh with Glasgow Airport along the M8 corridor."
        ]
      },
      {
        heading: "Old Town, New Town, Haymarket & Waverley",
        paragraphs: [
          "Accurate pickup addresses matter in a historic capital combining steep hills, pedestrianised streets, and busy rail termini:"
        ],
        bullets: [
          "Old Town \u2014 Royal Mile hotels and historic lanes where drivers stop at the closest permitted access point.",
          "New Town \u2014 Georgian squares, corporate offices, and boutique accommodation.",
          "Waverley & Haymarket \u2014 mainline rail stations linking arrivals across Scotland and northern England.",
          "University quarters & surrounding areas \u2014 term-time moves and family airport runs; add your full postcode for availability."
        ]
      },
      {
        heading: "Vehicle Guidance for Luggage, Festivals & Groups",
        paragraphs: [
          "A Saloon suits solo travellers and couples with cabin bags or light luggage, while an Estate provides welcome boot depth for extra suitcases or academic trunks. Visiting families, wedding guests, and golf groups carrying clubs frequently select an MPV 6, 7, or 8 Seater to travel together in one GO CAB UK vehicle.",
          "During peak summer festival periods and holiday weekends, submitting enquiries well ahead helps our team review availability across our own fleet.",
          "Include exact counts for checked suitcases, golf bags, and hand luggage\u2014along with return flight numbers if needed\u2014so your direct written quotation reflects a vehicle that fits everything comfortably."
        ]
      }
    ],
    relatedServiceSlugs: ["airport-transfers", "long-distance-transfers", "family-airport-transfers"],
    includeCorporateLink: true,
    officialReferences: [
      {
        label: "Edinburgh Trams",
        url: "https://www.edinburghtrams.com/",
        description: "Official tram route and ticketing information connecting Edinburgh Airport with the city centre."
      }
    ],
    faqs: [
      {
        question: "Should I book early during Edinburgh festival season?",
        answer: "Yes. Advance enquiries are strongly recommended during busy summer and holiday periods."
      },
      {
        question: "Do you cover Old Town, New Town, Haymarket, and Waverley pickups?",
        answer: "Yes. Drivers stop as close to your hotel, office, or station entrance as pedestrianised lanes and Edinburgh Low Emission Zone rules allow. Include any access notes when requesting your quote."
      },
      {
        question: "Can groups request an MPV for golf bags or Heathrow long-distance enquiries?",
        answer: "Yes. Select MPV 6, 7, or 8 Seater and note golf clubs, suitcases, and your exact destination (including Heathrow Airport) so our team can check fleet availability and send a written quotation."
      }
    ]
  },
  {
    slug: "glasgow",
    city: "Glasgow",
    region: "Scotland",
    h1: "Glasgow Private Hire & Airport Transfers",
    seoTitle: "Glasgow to Heathrow & Airport Transfers | GO CAB UK",
    metaDescription: "Direct Glasgow private hire transfers for Heathrow, Glasgow Airport & Edinburgh Airport. West End, Paisley & Scotland with our own fleet.",
    intro: "Serving west-central Scotland along the M8 corridor, Glasgow sees steady demand from business travellers, students, families, and visitors heading across Scotland or south to London airports. GO CAB UK operates its own fleet and drivers directly, featuring Heathrow Airport enquiries alongside Glasgow Airport (GLA) and Edinburgh Airport (EDI) transfers.",
    travelContext: "Central Glasgow operates a Low Emission Zone affecting non-compliant vehicles including taxis and private hire cars. Pre-booking removes the hassle of carrying luggage through Glasgow Central or Queen Street stations during early check-ins or wet Scottish weather.",
    nearbyAirportSlugs: ["heathrow-airport", "glasgow-airport", "edinburgh-airport"],
    commonJourneyTypes: [
      "Direct Heathrow to Glasgow and Glasgow to Heathrow enquiries",
      "Glasgow Airport (GLA) transfers to city centre, West End, and Paisley",
      "Cross-country M8 journeys to Edinburgh Airport (EDI)",
      "Longer-distance private hire trips across Scotland and the UK"
    ],
    guideSections: [
      {
        heading: "Heathrow to Glasgow Long-Distance Enquiries",
        paragraphs: [
          "Travellers needing direct road transport between Glasgow and Heathrow Airport can request a tailored written quotation directly from GO CAB UK. Operated with our own fleet and drivers, direct private hire avoids transferring suitcases through London rail stations when travelling with groups, families, or bulky equipment.",
          "All enquiries are reviewed manually\u2014share your pickup postcode, Heathrow terminal, date, and passenger count so our team confirms availability before quoting."
        ]
      },
      {
        heading: "Glasgow Airport & Edinburgh Airport Links",
        paragraphs: [
          "Glasgow Airport in Paisley connects smoothly to the city via the M8 motorway, while eastbound flights through Edinburgh Airport follow the same Central Belt artery. Specify your terminal, airline, and return flight details so both outbound and landing legs are planned together.",
          "Direct collections are especially convenient outside standard daytime bus schedules or when travelling with children and multiple checked bags."
        ]
      },
      {
        heading: "City Centre, West End, Paisley & Surrounding Areas",
        paragraphs: [
          "Include full postcodes and building entrances for straightforward pickups across Greater Glasgow:"
        ],
        bullets: [
          "Glasgow city centre \u2014 commercial offices, Central and Queen Street stations, and visitor hotels.",
          "West End \u2014 university campuses, student accommodation, and residential streets around Byres Road and Kelvingrove.",
          "Paisley \u2014 residential addresses, hotels, and rapid links beside Glasgow Airport.",
          "Wider Central Belt & Scotland \u2014 Ayrshire, Loch Lomond, and longer-distance touring enquiries reviewed directly by our team."
        ]
      },
      {
        heading: "Vehicle Selection for Families, Students & Touring",
        paragraphs: [
          "A Saloon fits couples and solo executives with light cabin luggage, while an Estate provides extra boot capacity for student trunks or extended stays. Larger families, concert visitors, and touring parties can book an MPV 6, 7, or 8 Seater to share one vehicle from the GO CAB UK fleet.",
          "Adding child seat notes, sports equipment, or exact suitcase totals in the enquiry form helps our team prepare an accurate written quote before confirmation.",
          "If you are unsure which category best suits your party, select the option for our team to recommend a vehicle and share your pickup postcode, airport terminal, and luggage list directly."
        ]
      }
    ],
    relatedServiceSlugs: ["airport-transfers", "long-distance-transfers", "city-to-city-transfers"],
    includeCorporateLink: true,
    faqs: [
      {
        question: "Do you cover pickups in Paisley and Greater Glasgow?",
        answer: "Enter your exact postcode in the enquiry form so our team can check availability across our own fleet for your area."
      },
      {
        question: "Can I enquire about Glasgow to Heathrow Airport private hire transfers?",
        answer: "Yes. Submit your exact Glasgow postcode, Heathrow terminal, passenger count, and travel date so GO CAB UK can confirm fleet availability and issue a direct written quotation."
      },
      {
        question: "Do you handle transfers from Glasgow West End to Edinburgh Airport?",
        answer: "Yes. Include your West End street or campus postcode alongside your Edinburgh Airport flight number and departure time for a manually confirmed fixed-fare quote."
      }
    ]
  }
];

// src/data/routes.ts
var ROUTES = [
  {
    slug: "heathrow-to-central-london",
    from: "Heathrow Airport",
    to: "Central London",
    h1: "Heathrow to Central London Taxi Transfers",
    seoTitle: "Heathrow to Central London Transfer Quotes | GO CAB UK",
    metaDescription: "Pre-booked private hire transfers from Heathrow T2\u2013T5 to Central London postcodes. Compare rail options, Congestion Charge notes, and request a quote.",
    approximateDistance: "Approx. 15\u201318 road miles (varies by London postcode)",
    roadCorridor: "M4 / A4 Great West Road corridor",
    intro: "Travelling straight from Heathrow arrivals to a Central London hotel, flat, or office with heavy luggage is far simpler when a licensed private hire vehicle is pre-booked to meet you. This route guide covers Central London areas, terminal pickup arrangements, road considerations, and how private hire compares with rail.",
    planningNotes: [
      "Specify your exact Heathrow terminal (2, 3, 4 or 5), airline, and flight number when enquiring.",
      "Include the full destination postcode or hotel name so our team can confirm fleet availability and route-specific charges.",
      "Weekday morning and evening rush hours on the M4 and A4 can noticeably lengthen travel into Zone 1."
    ],
    sections: [
      {
        heading: "Central London Areas & Postcodes Covered",
        paragraphs: [
          "Enquiries cover addresses across Zone 1 and surrounding inner London neighbourhoods, subject to availability across our own fleet. Common drop-off areas include hotels, corporate offices, residential flats, and mainline rail termini."
        ],
        bullets: [
          "West End & Covent Garden (W1, WC2) \u2014 busy kerbside streets where drivers drop off as close as stopping rules allow.",
          "Kensington, Knightsbridge & Chelsea (SW3, SW7, W8) \u2014 well placed off the A4 corridor entering west Central London.",
          "Paddington, Bayswater & Marylebone (W2, NW1) \u2014 popular for hotel clusters and onward rail connections.",
          "Victoria, Westminster & South Bank (SW1, SE1) \u2014 government, theatre, and riverside hotel districts.",
          "Euston, King\u2019s Cross & St Pancras (NW1, WC1) \u2014 mainline and Eurostar station transfers.",
          "City of London & Clerkenwell (EC1\u2013EC4) \u2014 financial offices and business hotels across the eastern side of the centre."
        ]
      },
      {
        heading: "Heathrow Terminals & Arrival Pickups",
        paragraphs: [
          "Pre-booked private hire arrival collections at Heathrow cannot stop directly on the terminal forecourts. For Terminals 2, 3 and 5, collections are typically arranged in Terminal Parking (formerly called Short Stay Parking).",
          "Terminal 4 sits on the southern perimeter road and currently has redevelopment-related parking changes, so alternative pickup zones may apply. Exact meeting instructions are always confirmed directly by GO CAB UK before arrival."
        ]
      },
      {
        heading: "Road Route, Congestion Charge & Driving Rules",
        paragraphs: [
          "Most Central London journeys travel east along the M4 or A4 Great West Road corridor before splitting towards the West End, Embankment, or Euston Road. Peak weekday congestion, local roadworks, and hotel street restrictions can all affect drop-off timing.",
          "Heathrow Airport lies outside the Central London Congestion Charge zone, though journeys into Zone 1 enter charging hours set by Transport for London (TfL). Always check the current TfL Congestion Charge and ULEZ rules before travelling; any known zone charge is explained inside your manual written quote."
        ]
      },
      {
        heading: "Private Hire vs Rail Alternatives",
        paragraphs: [
          "Solo travellers with light cabin bags often find London\u2019s rail links quicker or cheaper into specific stations. A pre-booked private hire car is usually more practical for families, groups sharing one vehicle, late-night arrivals, oversized suitcases, or hotels away from step-free stations."
        ],
        bullets: [
          "Elizabeth line \u2014 modern rail line connecting Terminals 2 & 3, Terminal 4, and Terminal 5 through Paddington, Bond Street, Tottenham Court Road, Farringdon, and Liverpool Street.",
          "Heathrow Express \u2014 non-stop service between Heathrow Terminals 2 & 3 (plus onward service to Terminal 5) and London Paddington only; onward travel is still needed from Paddington to your final address.",
          "Piccadilly line (London Underground) \u2014 the lower-cost Tube option reaching all Heathrow terminals, though trains take longer and can be crowded during commuter peaks."
        ]
      },
      {
        heading: "Choosing a Vehicle for Your London Journey",
        paragraphs: [
          "As a general guide, a Saloon suits up to 4 passengers with 2 suitcases, while an Estate accommodates up to 4 passengers with 4 suitcases. MPV 6, 7, and 8 seater vehicles help families and small groups keep everyone and all checked luggage together in one vehicle.",
          "All journeys are operated directly with the GO CAB UK fleet following a manual review of your enquiry. Nothing is charged when you request a quote."
        ]
      }
    ],
    relatedAirportSlug: "heathrow-airport",
    relatedAirportSlugs: ["heathrow-airport"],
    relatedDestinationSlugs: ["london"],
    relatedServiceSlugs: ["airport-transfers", "private-taxi-transfers"],
    relatedRouteSlugs: ["heathrow-to-gatwick"],
    officialReferences: [
      {
        label: "Heathrow rail & train options",
        url: "https://www.heathrow.com/transport-and-directions/by-rail-or-train",
        description: "Official overview of the Elizabeth line, Heathrow Express, and Underground."
      },
      {
        label: "Heathrow Express",
        url: "https://www.heathrow.com/transport-and-directions/by-rail-or-train/heathrow-express",
        description: "Official Heathrow Express information for Paddington connections."
      },
      {
        label: "TfL Congestion Charge",
        url: "https://tfl.gov.uk/modes/driving/congestion-charge",
        description: "Official hours, zone map, and payment rules for driving in Central London."
      },
      {
        label: "TfL Ultra Low Emission Zone (ULEZ)",
        url: "https://tfl.gov.uk/modes/driving/ultra-low-emission-zone",
        description: "Official emissions zone information across Greater London."
      }
    ],
    faqs: [
      {
        question: "Where will my driver meet me after landing at Heathrow?",
        answer: "Private hire vehicles cannot collect on the terminal forecourts. Pickups for Terminals 2, 3 and 5 typically use Terminal Parking (formerly Short Stay Parking), while Terminal 4 may use alternative redevelopment pickup areas. GO CAB UK confirms exact meeting details directly before arrival."
      },
      {
        question: "How is the Central London Congestion Charge handled in my quote?",
        answer: "If your destination postcode falls inside the TfL Congestion Charge zone during charging hours, your manual written quotation explains how any applicable charge is handled before you choose to confirm."
      },
      {
        question: "Should I take the Elizabeth line, Heathrow Express, Piccadilly line, or a private hire car?",
        answer: "Rail options work well for solo travellers heading near stations such as Paddington, Bond Street, or King\u2019s Cross with light bags. Pre-booked private hire is often easier with heavy suitcases, children, late-night landings, or door-to-door hotel addresses."
      },
      {
        question: "Can drivers stop directly outside Central London hotels and red-route addresses?",
        answer: "Drivers drop off as close to your hotel or office entrance as local red-route, pedestrianised street, and kerbside stopping rules permit. Add any hotel drop-off notes when submitting your enquiry."
      },
      {
        question: "Do I get an instant price or a manually confirmed quotation?",
        answer: "GO CAB UK does not display instant automated prices. We review your terminal, London postcode, date, and luggage details manually to confirm fleet availability and email a written fixed-fare quote before confirmation."
      }
    ]
  },
  {
    slug: "heathrow-to-gatwick",
    from: "Heathrow Airport",
    to: "Gatwick Airport",
    h1: "Heathrow to Gatwick Transfer",
    seoTitle: "Heathrow to Gatwick Private Hire Transfer | GO CAB UK",
    metaDescription: "Direct private hire transfers, coach, and rail options from Heathrow (T2\u2013T5) to Gatwick North or South. Plan M25 buffers and request a written quote.",
    approximateDistance: "Approx. 42 road miles",
    roadCorridor: "M25 orbital motorway and M23 spur",
    intro: "Connecting from an arrival at Heathrow to an onward departure at Gatwick is one of the most common inter-airport journeys in the UK. Because there is no direct train linking both airports, many passengers prefer a pre-booked private hire vehicle to travel door-to-door around the M25 without station changes.",
    planningNotes: [
      "List both your arriving Heathrow terminal (2, 3, 4 or 5) and departing Gatwick terminal (North or South).",
      "Include your arriving flight number and onward Gatwick check-in deadline so we can review timing carefully.",
      "Never rely on a tight flight connection \u2014 always leave a generous buffer for immigration, baggage claim, motorway traffic, and security."
    ],
    sections: [
      {
        heading: "Why Terminal-Specific Pickup & Drop-Off Details Matter",
        paragraphs: [
          "Heathrow and Gatwick both operate multiple terminals on separate road layouts. At Heathrow, pre-booked arrival collections cannot stop on forecourts: Terminals 2, 3 and 5 typically use Terminal Parking (formerly Short Stay Parking), while Terminal 4 has redevelopment-related alternative pickup zones.",
          "At Gatwick, North Terminal and South Terminal sit on separate approach spurs off M23 Junction 9. Naming your exact departing Gatwick terminal ensures your driver heads straight to the right forecourt drop-off lane, where any applicable airport drop-off charge is clearly noted in your written quote."
        ]
      },
      {
        heading: "M25 Traffic, Disruption & Flight Connection Buffers",
        paragraphs: [
          "The standard road corridor follows the south-west quadrant of the M25 orbital motorway before turning south onto the M23 spur into Gatwick. This stretch carries heavy commuter and freight traffic and can slow sharply during weekday peaks, roadworks, or unexpected incidents.",
          "GO CAB UK cannot guarantee that a passenger will make a connecting flight. Before travelling, check National Highways for live incidents or planned M25/M23 closures and allow realistic extra time for passport control, checked bags, road delays, and Gatwick bag-drop cut-offs."
        ]
      },
      {
        heading: "Private Hire vs Coach & Rail Alternatives",
        paragraphs: [
          "Passengers comparing budget and reliability have two main public transport choices alongside pre-booked private hire cars. Note that no direct train connects Heathrow and Gatwick without changing stations inside London."
        ],
        bullets: [
          "Direct coach (e.g. National Express) \u2014 serves Heathrow Central Bus Station (T2/T3), T4, and T5 directly to both Gatwick North and South Terminals. Good for solo budget travellers, though coaches share the same M25/M23 road traffic as cars.",
          "Rail via Farringdon \u2014 take the Elizabeth line from Heathrow to Farringdon, then switch to a southbound Thameslink train to Gatwick Airport station (South Terminal). Bypasses motorway jams, though involves changing platforms with luggage.",
          "Rail via Victoria \u2014 travel via Heathrow Express or Elizabeth line to Paddington, Underground to Victoria, then Gatwick Express or Southern to Gatwick. Practical if avoiding roads, but involves multiple transfers and station walks.",
          "Pre-booked private hire \u2014 keeps your group, luggage, and children together from Heathrow pickup car park straight to the departing Gatwick terminal door, subject to road conditions."
        ]
      },
      {
        heading: "Vehicle Suitability for Connecting Travellers",
        paragraphs: [
          "Inter-airport flyers often carry full long-haul baggage allowances. A Saloon fits light luggage for up to 4 passengers (2 suitcases), while an Estate handles up to 4 passengers and 4 suitcases more comfortably. Families or groups should select MPV 6, 7, or 8 seater categories and note pushchairs or oversized bags.",
          "Every enquiry is reviewed manually so our team can confirm fleet availability and email a written quotation stating known parking or drop-off fees before you commit."
        ]
      }
    ],
    reverseRouteSlug: "gatwick-to-heathrow",
    relatedAirportSlug: "heathrow-airport",
    relatedAirportSlugs: ["heathrow-airport", "gatwick-airport"],
    relatedServiceSlugs: ["long-distance-transfers", "airport-transfers"],
    officialReferences: [
      {
        label: "Heathrow: Travelling between airports",
        url: "https://www.heathrow.com/transport-and-directions/travel-between-airports",
        description: "Official Heathrow guidance on coach and rail links to Gatwick Airport."
      },
      {
        label: "National Express Heathrow Airport coaches",
        url: "https://www.nationalexpress.com/en/airports/heathrow",
        description: "Official coach operator information serving Heathrow terminals."
      },
      {
        label: "Gatwick drop-off charges & forecourt rules",
        url: "https://www.gatwickairport.com/transport-options/drop-off.html",
        description: "Official Gatwick terminal forecourt drop-off rules and alternatives."
      },
      {
        label: "National Highways live travel updates",
        url: "https://nationalhighways.co.uk/roads-and-travel/live-travel-updates/",
        description: "Official live traffic incidents and roadworks updates for the M25 and M23."
      }
    ],
    faqs: [
      {
        question: "Is there a direct train from Heathrow to Gatwick?",
        answer: "No. There is no direct rail link between Heathrow and Gatwick. Train passengers must travel through London \u2014 typically taking the Elizabeth line to Farringdon for Thameslink, or changing via Paddington and Victoria."
      },
      {
        question: "Can GO CAB UK guarantee I will make my onward flight from Gatwick?",
        answer: "No. We cannot guarantee flight connections because immigration queues, baggage reclaim, and M25 motorway disruption are outside our control. Always leave a generous buffer between flights and share both flight times in your enquiry."
      },
      {
        question: "How does pickup differ if I land at Heathrow Terminal 4?",
        answer: "Terminal 4 sits south of the central campus and has redevelopment-related parking changes, so alternative pickup areas may apply rather than the standard Terminal Parking used at Terminals 2, 3 and 5. GO CAB UK confirms exact pickup instructions directly."
      },
      {
        question: "When is a private hire car better than a direct Heathrow-to-Gatwick coach?",
        answer: "Coaches are economical for solo passengers with standard bags. A private hire car suits families, larger groups splitting one vehicle, travellers with bulky or multiple suitcases, or anyone wanting direct collection without waiting for scheduled coach bays."
      },
      {
        question: "What happens if my arriving Heathrow flight is delayed?",
        answer: "Add your flight number so the GO CAB UK team can plan around your arrival timing. GO CAB UK does not publish a blanket free waiting-time guarantee; exact waiting-time and car park terms are confirmed in writing before booking."
      }
    ]
  },
  {
    slug: "gatwick-to-heathrow",
    from: "Gatwick Airport",
    to: "Heathrow Airport",
    h1: "Gatwick to Heathrow Transfer",
    seoTitle: "Gatwick to Heathrow Private Hire Transfer | GO CAB UK",
    metaDescription: "Direct private hire transfers from Gatwick North or South to Heathrow T2\u2013T5. Terminal pickup notes, approach roads, rail/coach options, and quotes.",
    approximateDistance: "Approx. 42 road miles",
    roadCorridor: "M23 northbound and M25 orbital motorway",
    intro: "Landing at Gatwick and travelling north-west to catch a departure at Heathrow requires careful planning on both ends. This direction-specific guide explains Gatwick terminal pickups, why your departing Heathrow terminal sets the motorway exit, and how pre-booked road travel compares with coach and rail.",
    planningNotes: [
      "Confirm whether your arriving flight uses Gatwick North Terminal or South Terminal.",
      "Check your departing Heathrow terminal (2, 3, 4 or 5) on your airline confirmation so the driver selects the right perimeter approach.",
      "Allow ample extra time for luggage reclaim, M23/M25 traffic, and Heathrow bag-drop queues \u2014 flight connections cannot be guaranteed."
    ],
    sections: [
      {
        heading: "Departing from Gatwick North or South Terminal",
        paragraphs: [
          "Arrival collections at Gatwick are coordinated through the authorised Short Stay car park serving your landing terminal. Because North and South Terminals sit on separate road loops, stating the correct terminal avoids drivers staging in the wrong car park.",
          "If you need to move between Gatwick buildings landside \u2014 for example, to reach the main rail station at South Terminal \u2014 Gatwick operates a free 24/7 inter-terminal shuttle between North and South Terminals. Confirmed bookings include exact meeting point directions directly from GO CAB UK."
        ]
      },
      {
        heading: "Approaching Heathrow & Confirming Your Departure Terminal",
        paragraphs: [
          "Unlike single-terminal airports, each Heathrow departure building sits off a different approach road. Terminal 5 connects directly from M25 Junction 14, Terminals 2 and 3 sit inside the central campus tunnel reached from the M4, and Terminal 4 is approached via the southern perimeter road and A3044.",
          "Heathrow operates a forecourt terminal drop-off charge for vehicles entering its departure ramps. Any applicable drop-off fee or Gatwick short-stay car park charge is stated transparently inside your written quotation before you confirm."
        ]
      },
      {
        heading: "M23 Northbound & M25 Road Considerations",
        paragraphs: [
          "Travelling northbound leaves Gatwick via M23 Junction 9 onto the M25 heading west and north towards Heathrow. Congestion regularly builds during weekday morning and afternoon peaks or when incidents affect junctions approaching the M3 and M4.",
          "Check National Highways live travel updates before setting off if you are heading to a tight check-in window, and factor in time for immigration and baggage collection after landing at Gatwick."
        ]
      },
      {
        heading: "Public Transport Alternatives from Gatwick",
        paragraphs: [
          "Solo flyers with minimal luggage can weigh up coach and rail routes before booking a private car. Remember that Gatwick Airport rail station is inside South Terminal, so North Terminal arrivals must take the inter-terminal shuttle first."
        ],
        bullets: [
          "Direct coach (e.g. National Express) \u2014 boards from Gatwick North Terminal lower level (outside International Arrivals) and South Terminal lower forecourt, running direct to Heathrow terminals along the M23/M25.",
          "Rail via Farringdon \u2014 catch a northbound Thameslink train from Gatwick Airport station to Farringdon, then change onto a westbound Elizabeth line service to Heathrow (T2/T3, T4, or T5).",
          "Rail via Victoria & Paddington \u2014 take Gatwick Express or Southern to London Victoria, Underground to Paddington, and Heathrow Express or Elizabeth line onwards. Involves multiple bag transfers."
        ]
      },
      {
        heading: "Choosing a Vehicle for Onward International Flights",
        paragraphs: [
          "Long-haul departures from Heathrow frequently involve larger suitcases, cabin bags, or family pushchairs. A Saloon fits up to 4 passengers and 2 suitcases, an Estate handles up to 4 passengers and 4 suitcases, and MPV 6, 7, or 8 seater categories suit bigger groups.",
          "Submit your journey details to request a manual availability check and written fixed-fare quotation directly from GO CAB UK. No payment is taken on enquiry."
        ]
      }
    ],
    reverseRouteSlug: "heathrow-to-gatwick",
    relatedAirportSlug: "gatwick-airport",
    relatedAirportSlugs: ["gatwick-airport", "heathrow-airport"],
    relatedServiceSlugs: ["long-distance-transfers", "airport-transfers"],
    officialReferences: [
      {
        label: "Gatwick train & rail station links",
        url: "https://www.gatwickairport.com/transport-options/train.html",
        description: "Official South Terminal rail station guidance for Thameslink, Southern, and Gatwick Express."
      },
      {
        label: "National Express Gatwick Airport coaches",
        url: "https://www.nationalexpress.com/en/airports/gatwick",
        description: "Official coach operator information serving Gatwick North and South Terminals."
      },
      {
        label: "Heathrow Terminal Drop-Off Charge guidance",
        url: "https://www.heathrow.com/transport-and-directions/terminal-drop-off-charge",
        description: "Official rules and payment information for Heathrow departures forecourts."
      },
      {
        label: "National Highways live travel updates",
        url: "https://nationalhighways.co.uk/roads-and-travel/live-travel-updates/",
        description: "Official live traffic incidents and roadworks updates for the M23 and M25."
      }
    ],
    faqs: [
      {
        question: "My flight lands at Gatwick North Terminal \u2014 where is the rail station if comparing options?",
        answer: "Gatwick Airport railway station is attached to South Terminal. North Terminal passengers comparing rail must first take the free 24/7 inter-terminal shuttle across to South Terminal before boarding northbound trains."
      },
      {
        question: "Why does my departing Heathrow terminal affect the road route from Gatwick?",
        answer: "Each Heathrow terminal uses a distinct road entrance: Terminal 5 joins directly off M25 Junction 14, Terminals 2 and 3 use the central M4 tunnel, and Terminal 4 sits on the southern perimeter road. Providing the right terminal ensures accurate drop-off planning."
      },
      {
        question: "Will Heathrow\u2019s departures drop-off charge be shown in my quote?",
        answer: "Yes. Any known airport parking charge at Gatwick and forecourt drop-off charge at Heathrow are stated clearly inside your manual written quotation before you decide to confirm."
      },
      {
        question: "Is a pre-booked car practical after a late-night landing into Gatwick?",
        answer: "Yes, subject to fleet availability. Enter your scheduled landing time and flight number so our team can confirm overnight pickup availability and provide a clear written quote before travel."
      },
      {
        question: "What if we have extra suitcases for an onward long-haul flight from Heathrow?",
        answer: 'Enter the exact number of checked suitcases, hand bags, and any bulky items in the enquiry form, or choose "Recommend the right vehicle" so we quote an Estate or MPV category with enough space.'
      }
    ]
  },
  {
    slug: "heathrow-to-manchester",
    from: "Heathrow Airport",
    to: "Manchester",
    h1: "Heathrow to Manchester Private Hire Transfer",
    seoTitle: "Heathrow to Manchester Taxi Transfer Quotes | GO CAB UK",
    metaDescription: "Long-distance private hire transfers from Heathrow to Manchester city centre or Manchester Airport. M40/M42/M6 route notes, rail comparison, and quotes.",
    approximateDistance: "Approx. 195\u2013205 road miles",
    roadCorridor: "M40 / M42 / M6 motorway corridor (or M1 / M6)",
    intro: "Travelling north from Heathrow straight to Manchester is a substantial cross-country motorway journey. For families, students with extra suitcases, or small groups who want to skip dragging luggage across London Underground and Euston station, a pre-booked private hire car offers direct door-to-door travel.",
    planningNotes: [
      "Provide your exact Manchester destination postcode (city centre, Salford Quays, suburb, university hall, or Manchester Airport).",
      "List accurate suitcase, hand-luggage, and box counts so we quote an appropriately comfortable vehicle for the long drive.",
      "Mention any preferred comfort or rest stops inside the additional requirements box when submitting your enquiry."
    ],
    sections: [
      {
        heading: "Long-Distance Journey Overview",
        paragraphs: [
          "Enquiries on this route commonly come from international families arriving at Heathrow with multiple large bags, overseas students heading to Manchester university accommodation, corporate travellers avoiding multiple rail changes, and small groups travelling together.",
          "Availability for both pickup and drop-off postcodes is checked manually across our own fleet before any booking is confirmed. Exact travel durations depend on traffic, weather, and planned stops, so allow sensible flexibility in your schedule."
        ]
      },
      {
        heading: "M40 / M42 / M6 Motorway Corridor & Rest Stops",
        paragraphs: [
          "Drivers heading from Heathrow to Greater Manchester typically follow the M25 north onto the M40 through Oxfordshire and Warwickshire, then link across the M42 onto the M6 northbound past Birmingham and Staffordshire towards Cheshire and Manchester. Depending on live roadworks or incidents, the M1/M6 corridor may be used instead.",
          "Long-distance private hire passengers can request a short comfort or refreshment break at a motorway service area along the route. Add your preference in the enquiry notes so the operator can plan timings accordingly."
        ]
      },
      {
        heading: "Connecting Onward to Manchester Airport",
        paragraphs: [
          "If your final stop is Manchester Airport (MAN) rather than the city centre, confirm your airline\u2019s terminal before travelling. Manchester Airport currently operates passenger flights through Terminals 2 and 3: most airlines use Terminal 2, while Ryanair uses Terminal 3.",
          "The former Terminal 1 departures lounge is closed and no longer operates as a normal passenger terminal, though its check-in hall remains open for Ryanair passengers only (walking through after security to the Terminal 3 Departures Lounge). Always double-check your airline\u2019s check-in instructions."
        ]
      },
      {
        heading: "Private Hire vs Rail (Avanti West Coast)",
        paragraphs: [
          "For solo travellers carrying a single suitcase to central Manchester, rail is often the quicker choice once you reach Central London. However, rail does not start directly at Heathrow terminals."
        ],
        bullets: [
          "Rail route \u2014 travel first from Heathrow into Central London (via the Elizabeth line, Heathrow Express to Paddington, or Piccadilly line) and connect to London Euston. From Euston, Avanti West Coast runs direct mainline services to Manchester Piccadilly.",
          "Onward travel \u2014 Manchester Piccadilly passengers still need a tram, local train, or taxi to reach Salford Quays, South Manchester suburbs, or Manchester Airport.",
          "Pre-booked private hire \u2014 removes London station transfers and luggage lifting, taking passengers straight from Heathrow Terminal Parking (or T4 alternative pickup area) to the final Manchester door."
        ]
      },
      {
        heading: "Vehicle Comfort & Luggage Capacity",
        paragraphs: [
          "Space matters noticeably on a roughly 200-mile drive. A Saloon fits 1\u20134 passengers with up to 2 suitcases, though 2\u20133 passengers with lighter bags generally ride more comfortably over long motorway distances. Choose an Estate for extra suitcase space, or MPV 6, 7, and 8 seater vehicles for groups, families, and university move-in luggage.",
          "Submit your journey details to request a manual fixed-fare written quotation with no payment taken upfront."
        ]
      }
    ],
    relatedAirportSlug: "heathrow-airport",
    relatedAirportSlugs: ["heathrow-airport", "manchester-airport"],
    relatedDestinationSlugs: ["manchester"],
    relatedServiceSlugs: ["long-distance-transfers", "city-to-city-transfers"],
    officialReferences: [
      {
        label: "Avanti West Coast: London Euston to Manchester Piccadilly",
        url: "https://www.avantiwestcoast.co.uk/travel-information/train-times/london-euston/manchester-piccadilly",
        description: "Official mainline rail timetable and service information between Euston and Manchester."
      },
      {
        label: "Manchester Airport Terminal 1 closure notice",
        url: "https://www.manchesterairport.co.uk/at-the-airport/terminal-1/",
        description: "Official notice confirming T1 departures lounge closure and Ryanair check-in hall arrangements."
      },
      {
        label: "Manchester Airport: Which terminal?",
        url: "https://www.manchesterairport.co.uk/which-terminal/",
        description: "Official airline lookup for Terminals 2 and 3."
      },
      {
        label: "National Highways live travel updates",
        url: "https://nationalhighways.co.uk/roads-and-travel/live-travel-updates/",
        description: "Official traffic and roadworks updates covering the M40, M42, M1, and M6."
      }
    ],
    faqs: [
      {
        question: "Can we request a coffee or comfort stop during the drive to Manchester?",
        answer: "Yes. Note any planned comfort stop inside the additional requirements box on the enquiry form so our team can allow for it in your route plan and quotation."
      },
      {
        question: "What should I know if heading straight to Manchester Airport?",
        answer: "Manchester operates passenger flights through Terminals 2 and 3 (most airlines use T2; Ryanair uses T3). The former Terminal 1 departures lounge is closed, though its check-in hall stays open for Ryanair passengers only. Confirm exact check-in arrangements with your airline and enter them in your enquiry."
      },
      {
        question: "How does Avanti West Coast rail compare with a direct private hire car?",
        answer: "Avanti West Coast runs direct trains from London Euston to Manchester Piccadilly, which suits solo travellers with light bags. However, you still have to travel from Heathrow to Euston first and transfer onwards in Manchester, making direct private hire simpler for families, groups, or heavy luggage."
      },
      {
        question: "Is an Estate or MPV recommended for student moves with boxes?",
        answer: 'Yes. Standard Saloon boots hold up to two suitcases. If travelling with extra bags, storage boxes, or bedding from Heathrow to Manchester halls, select Estate, an MPV category, or "Recommend the right vehicle" and list approximate items.'
      },
      {
        question: "Can I request a return quote from Manchester back to Heathrow?",
        answer: "Yes. Select Return in the booking form and add both dates and times. Every enquiry is reviewed manually so our team can confirm fleet availability and send a written fixed-fare quotation before confirmation."
      }
    ]
  },
  {
    slug: "gatwick-to-brighton",
    from: "Gatwick Airport",
    to: "Brighton",
    h1: "Gatwick to Brighton Taxi Transfer",
    seoTitle: "Gatwick to Brighton Private Hire Transfer | GO CAB UK",
    metaDescription: "Pre-booked private hire transfers from Gatwick to Brighton, Hove, seafront hotels, or University of Sussex. Rail/coach comparisons and written quotes.",
    approximateDistance: "Approx. 28 road miles",
    roadCorridor: "M23 / A23 southbound towards the coast",
    intro: "Brighton and Hove lie directly south of Gatwick Airport along the M23 and A23 corridor. Whether heading to seafront hotels, conference venues, family homes, or university campuses, a pre-booked private hire car offers a straightforward door-to-door journey without changing trains or carrying bags across coastal streets.",
    planningNotes: [
      "Specify whether your arrival is at Gatwick North Terminal or South Terminal alongside your flight number.",
      "Include the full destination postcode \u2014 Brighton, Hove, seafront hotel, Brighton Centre, or University of Sussex (Falmer).",
      "Return journeys back to Gatwick can be requested in the same enquiry form."
    ],
    sections: [
      {
        heading: "Brighton, Hove & Sussex Destinations Covered",
        paragraphs: [
          "Enquiries cover central Brighton postcodes and surrounding East Sussex areas, subject to fleet availability. Popular destinations include both leisure stays and academic or conference venues."
        ],
        bullets: [
          "Central Brighton & Seafront \u2014 hotels, guesthouses, and The Lanes near Kings Road and the seafront promenade.",
          "Brighton Centre \u2014 conference, exhibition, and concert venue on the central seafront.",
          "Hove \u2014 residential streets, seafront apartments, and hotels west of central Brighton.",
          "University of Sussex (Falmer campus) \u2014 positioned roughly four miles north-east of central Brighton off the A27.",
          "Brighton Marina & Kemptown \u2014 coastal residential, leisure, and hotel districts east of the pier."
        ]
      },
      {
        heading: "Gatwick Pickup & M23 / A23 Road Considerations",
        paragraphs: [
          "Pre-booked arrival collections at Gatwick take place in the designated Short Stay car park beside your arriving terminal (North or South). Confirmed bookings provide exact meeting instructions and contact details directly from GO CAB UK.",
          "From M23 Junction 9, the drive follows the M23 southbound onto the A23 dual carriageway straight down towards Brighton. Travellers heading to the University of Sussex turn east onto the A27 for Falmer. Expect heavier traffic during sunny summer weekends, major seafront events, bank holidays, or peak commuter periods."
        ]
      },
      {
        heading: "Private Hire vs Direct Train & Coach Alternatives",
        paragraphs: [
          "Brighton is well served by frequent public transport from Gatwick Airport, making it worth comparing your luggage and final postcode before choosing."
        ],
        bullets: [
          "Direct train (South Terminal station) \u2014 Thameslink, Southern, and Gatwick Express run direct services between Gatwick Airport railway station and Brighton Station. North Terminal arrivals first take the free inter-terminal shuttle to South Terminal. Convenient for solo travellers near Brighton Station.",
          "Connecting to Falmer or Hove \u2014 train passengers heading to University of Sussex typically change at Brighton Station for a local train to Falmer; Hove travellers may need a change or local bus/taxi depending on service.",
          "Direct coach \u2014 National Express and other coach operators connect Gatwick terminals with Brighton along the same A23/M23 corridor.",
          "Pre-booked private hire \u2014 useful for families, groups sharing one vehicle, seafront hotel drops with heavy bags, late-night arrivals, or conference equipment going straight to the venue door."
        ]
      },
      {
        heading: "Choosing a Vehicle for Visitors, Students & Groups",
        paragraphs: [
          "A Saloon suits couples or conference delegates with up to 2 suitcases (up to 4 passengers). An Estate gives extra boot capacity (up to 4 suitcases) for student term-start luggage or longer coastal stays. MPV 6, 7, and 8 seater vehicles let families, wedding guests, or group visitors travel together directly from Gatwick.",
          "Submit your travel details for a manual availability check and written fixed-fare quotation. No payment is taken on enquiry."
        ]
      }
    ],
    relatedAirportSlug: "gatwick-airport",
    relatedAirportSlugs: ["gatwick-airport"],
    relatedServiceSlugs: ["airport-transfers", "family-airport-transfers"],
    includeDestinationsHubLink: true,
    officialReferences: [
      {
        label: "Gatwick train & rail station links",
        url: "https://www.gatwickairport.com/transport-options/train.html",
        description: "Official information on South Terminal rail connections to Brighton."
      },
      {
        label: "Gatwick coach services",
        url: "https://www.gatwickairport.com/business/commuter/coach.html",
        description: "Official coach transport overview serving Gatwick terminals."
      },
      {
        label: "Thameslink Railway",
        url: "https://www.thameslinkrailway.com/",
        description: "Official operator site for Thameslink services between Gatwick and Brighton."
      },
      {
        label: "Southern Railway",
        url: "https://www.southernrailway.com/",
        description: "Official operator site for Southern services serving Gatwick, Brighton, Hove, and Falmer."
      },
      {
        label: "Gatwick Express",
        url: "https://www.gatwickexpress.com/",
        description: "Official operator site for Gatwick Express services extending to Brighton."
      },
      {
        label: "National Highways live travel updates",
        url: "https://nationalhighways.co.uk/roads-and-travel/live-travel-updates/",
        description: "Official live traffic incidents and roadworks updates for the M23, A23, and A27."
      }
    ],
    faqs: [
      {
        question: "Can I book a transfer from Gatwick straight to the University of Sussex campus?",
        answer: 'Yes, subject to fleet availability. Enter "University of Sussex, Falmer" and your hall or building postcode so the driver approaches via the A23 and A27 directly to campus.'
      },
      {
        question: "Do you cover Hove as well as central Brighton seafront hotels?",
        answer: "Yes. Enquiries for Hove, Kemptown, Brighton Marina, and central seafront hotels are accepted. Note any hotel access or pedestrian-street restrictions in the booking form so drop-off can be planned neatly."
      },
      {
        question: "Which train operators run between Gatwick Airport and Brighton?",
        answer: "Thameslink, Southern, and Gatwick Express all serve Brighton from Gatwick Airport station inside South Terminal. If you land at North Terminal, use the free inter-terminal shuttle to reach the station."
      },
      {
        question: "Can we carry bulky conference stands, musical gear, or student luggage?",
        answer: 'Include exact suitcase counts and list oversized items inside the additional requirements box. Selecting an Estate or MPV category \u2014 or choosing "Recommend the right vehicle" \u2014 helps us quote an appropriately sized vehicle.'
      },
      {
        question: "How early should I request a return transfer from Brighton to Gatwick?",
        answer: "Requesting your quote at least 48 hours ahead gives us time to confirm fleet availability and account for A23/M23 peak or weekend traffic before sending your written quotation."
      }
    ]
  }
];

// src/data/services.ts
var SERVICES = [
  {
    slug: "airport-transfers",
    title: "How Airport Transfers Work",
    shortDescription: "Step-by-step guide to our pre-booked airport transfer process, manual quotes, flight tracking, and pickup instructions.",
    h1: "How Pre-Booked Airport Transfers Work",
    seoTitle: "How Pre-Booked Airport Transfers Work | GO CAB UK",
    metaDescription: "Learn how pre-booked airport transfers work with GO CAB UK: direct written quotes, terminal meeting points, flight details, and our own fleet of vehicles.",
    intro: "Pre-booking an airport transfer with GO CAB UK follows a clear manual quotation process rather than instant automated estimates. Below is how your enquiry moves from initial request to pickup day with our own fleet and drivers.",
    whoItSuits: [
      "First-time travellers who want to know how private hire airport pickups are arranged",
      "Early-morning or late-night passengers planning timings ahead of departure",
      "Groups and families checking how suitcase counts affect vehicle allocation",
      "Business travellers needing a written fixed-fare quotation before committing"
    ],
    includedHighlights: [
      "Manual availability check directly across the GO CAB UK fleet",
      "Written quotation listing known drop-off or short-stay car park fees upfront",
      "Optional flight number tracking noted when preparing your pickup plan",
      "Terminal pickup instructions and operator contact details issued after confirmation"
    ],
    suggestedVehicles: ["saloon", "estate", "mpv-6", "mpv-7", "mpv-8"],
    processSteps: [
      {
        step: "01",
        title: "Submit your journey enquiry",
        description: "Enter your UK pickup address or airport terminal, date, time, flight number, passenger count, and luggage total."
      },
      {
        step: "02",
        title: "Direct fleet availability check",
        description: "We review your request manually to confirm vehicle availability from our own fleet for your route and group size."
      },
      {
        step: "03",
        title: "Review your written quotation",
        description: "Receive a clear fixed-fare quote noting any known parking, drop-off, or Congestion Charge fees before deciding."
      },
      {
        step: "04",
        title: "Receive pickup & travel instructions",
        description: "No payment is taken on enquiry. Once confirmed, GO CAB UK sends meeting point and contact details directly."
      }
    ],
    hubLink: {
      heading: "Looking for a Specific UK Airport Guide?",
      description: "For terminal pickup rules, drop-off forecourt details, and local route guides covering all 10 major UK airports, visit our main hub.",
      label: "Browse the UK Airport Transfers Hub",
      to: "/airport-transfers"
    },
    faqs: [
      {
        question: "When should I submit an airport transfer enquiry?",
        answer: "We recommend requesting a quotation at least 48 hours before travel so our team can confirm fleet availability and match your preferred vehicle size."
      },
      {
        question: "Are airport drop-off or parking fees shown upfront?",
        answer: "Yes. Any known terminal drop-off charges or short-stay car park fees will be clearly itemised or noted as included inside your written quotation."
      },
      {
        question: "How does flight monitoring work on arrival?",
        answer: "Include your airline and flight number in your enquiry so the GO CAB UK team can plan arrival timing and coordinate your pickup. Waiting-time terms are confirmed in writing before booking."
      },
      {
        question: "Is payment taken when I submit the enquiry form?",
        answer: "No. Submitting the form requests a manual quotation only. Payment arrangements are only shared after you review and choose to confirm your written quote."
      }
    ]
  },
  {
    slug: "private-taxi-transfers",
    title: "Private Taxi Transfers",
    shortDescription: "Everyday pre-booked private hire car journeys for appointments, rail stations, cruise ports, and events.",
    h1: "Private Taxi Transfers",
    seoTitle: "Private Taxi Transfers \u2013 Pre-Booked UK Rides | GO CAB UK",
    metaDescription: "Pre-book affordable private hire taxi journeys across the UK for appointments, rail stations, hotels, and events. Submit an enquiry for a manual quote.",
    intro: "Need a dependable pre-booked car without relying on unpredictable app availability? GO CAB UK operates its own fleet and drivers for direct, point-to-point journeys.",
    whoItSuits: [
      "Door-to-door station, coach terminal, and seaport connections",
      "Medical, hospital, or family visiting appointments",
      "Evening events where you want a pre-arranged return journey",
      "Passengers who prefer knowing the agreed fare before setting off"
    ],
    includedHighlights: [
      "Simple one-way or return journey enquiry form",
      "Fixed-fare quotation confirmed before dispatch",
      "Honest coverage checks for local and regional pickups",
      "Choice of saloon, estate, or MPV seating"
    ],
    suggestedVehicles: ["saloon", "estate", "mpv-6"],
    faqs: [
      {
        question: "Is GO CAB UK a metered street-hail taxi service?",
        answer: "No. All journeys arranged through GO CAB UK are pre-booked private hire transfers confirmed in advance with a written quotation."
      }
    ]
  },
  {
    slug: "long-distance-transfers",
    title: "Long-Distance Transfers",
    shortDescription: "Direct road travel between UK towns, airports, ports, and holiday destinations without rail changes.",
    h1: "Long-Distance Private Hire Transfers",
    seoTitle: "Long-Distance Taxi Transfers Across the UK | GO CAB UK",
    metaDescription: "Request a quote for long-distance private hire taxi transfers across the UK. Direct door-to-door road journeys with no train changes.",
    intro: "For longer cross-country journeys, travelling by rail with heavy bags or multiple passengers can become expensive and inconvenient. A pre-booked private hire transfer offers direct door-to-door road travel at a single agreed vehicle price.",
    whoItSuits: [
      "Inter-airport connections such as Heathrow to Gatwick or Manchester",
      "University student moves with boxes and multiple suitcases",
      "Coastal holiday, cruise terminal, and rural cottage transfers",
      "Groups sharing one vehicle cost instead of buying individual rail tickets"
    ],
    includedHighlights: [
      "Comfort-stop requests accommodated on longer motorway journeys",
      "Clear per-vehicle quotation with no surprise mileage add-ons",
      "Estate and MPV options for heavy luggage loads",
      "Flexible departure times arranged around your schedule"
    ],
    suggestedVehicles: ["saloon", "estate", "mpv-6", "mpv-7", "mpv-8"],
    faqs: [
      {
        question: "Can we request a rest stop during a long-distance drive?",
        answer: "Yes. Mention any planned comfort stops or extra pickup addresses in the additional requirements box so they are factored into your quotation."
      }
    ]
  },
  {
    slug: "city-to-city-transfers",
    title: "City-to-City Transfers",
    shortDescription: "Direct private hire travel connecting major UK cities for work, study, and leisure visits.",
    h1: "City-to-City Transfers",
    seoTitle: "UK City-to-City Private Hire Transfers | GO CAB UK",
    metaDescription: "Travel directly between major UK cities with pre-booked private hire cars. Request a manual quotation from GO CAB UK for your next intercity trip.",
    intro: "Connect between major UK cities such as London, Manchester, Birmingham, Bristol, Oxford, Cambridge, Leeds, Edinburgh, and Glasgow in a private pre-booked vehicle, avoiding transfers, luggage racks, and timetables.",
    whoItSuits: [
      "Travellers visiting multiple UK cities on tight schedules",
      "Small teams travelling together between regional offices",
      "Families visiting relatives across the country",
      "International visitors travelling onwards after landing"
    ],
    includedHighlights: [
      "Direct address-to-address routing",
      "One-way and return journey options available",
      "Optional additional stops noted during quotation",
      "Direct journey fulfilment using our own fleet, subject to availability"
    ],
    suggestedVehicles: ["saloon", "estate", "mpv-6", "mpv-7"],
    faqs: [
      {
        question: "Can I book a return city-to-city trip on a different day?",
        answer: "Yes. Choose the Return option in the booking form and select both your outbound and return dates and times."
      }
    ]
  },
  {
    slug: "family-airport-transfers",
    title: "Family Airport Transfers",
    shortDescription: "Spacious estate cars and 6 to 8 seater MPVs suited for children, pushchairs, and holiday luggage.",
    h1: "Family Airport Transfers",
    seoTitle: "Family Airport Transfers \u2013 MPV & Estate Taxis | GO CAB UK",
    metaDescription: "Book spacious estate cars and 6, 7, or 8 seater MPVs for UK family airport transfers. Request a clear quote with space for suitcases and pushchairs.",
    intro: "Keeping the whole family, cabin bags, checked suitcases, and a folding buggy together makes the start and end of a holiday far less stressful. Tell us your exact group and luggage details so we can recommend the right vehicle size.",
    whoItSuits: [
      "Parents travelling with young children and pushchairs",
      "Multi-generational groups heading to the airport together",
      "Families comparing one MPV against two separate saloon taxis",
      "Long-haul trips with larger suitcase allowances"
    ],
    includedHighlights: [
      "Estate, MPV 6, MPV 7, and MPV 8 categories available where covered",
      "Space check performed manually before quotation",
      "Child seat requirements can be requested in advance (subject to availability)",
      "Direct kerb-to-door convenience at both ends of your flight"
    ],
    suggestedVehicles: ["estate", "mpv-6", "mpv-7", "mpv-8"],
    faqs: [
      {
        question: "Can I request child or booster seats?",
        answer: "Please note the ages and number of children in the additional requirements field. Child seat availability will be confirmed directly by GO CAB UK in your quotation. Under UK law, rules for private hire vehicles differ from private cars, though many parents prefer to bring their own seat for younger infants."
      }
    ]
  }
];

// src/components/Breadcrumbs.tsx
import { jsx as jsx4, jsxs as jsxs2 } from "react/jsx-runtime";
function Breadcrumbs({ items }) {
  return /* @__PURE__ */ jsx4("nav", { "aria-label": "Breadcrumb", className: "text-sm text-[#506072] mb-5", children: /* @__PURE__ */ jsx4("ol", { className: "flex flex-wrap items-center gap-x-2 gap-y-1", children: items.map((item, idx) => {
    const isLast = idx === items.length - 1;
    return /* @__PURE__ */ jsxs2("li", { className: "flex items-center gap-2", children: [
      idx > 0 && /* @__PURE__ */ jsx4("span", { "aria-hidden": "true", className: "text-[#94A3B4]", children: "/" }),
      isLast || !item.to ? /* @__PURE__ */ jsx4("span", { className: "text-[#10243A] font-medium", "aria-current": isLast ? "page" : void 0, children: item.label }) : /* @__PURE__ */ jsx4(Link, { to: item.to, className: "hover:text-[#10243A] underline-offset-4 hover:underline", children: item.label })
    ] }, `${item.label}-${idx}`);
  }) }) });
}

// src/pages/AboutPage.tsx
import { Fragment, jsx as jsx5, jsxs as jsxs3 } from "react/jsx-runtime";
var VEHICLE_SUMMARY = [
  { name: "Saloon", detail: "Ideal for everyday airport transfers and smaller groups." },
  { name: "Estate", detail: "Extra luggage space for passengers who need it." },
  { name: "MPV 6", detail: "Suitable for families and larger luggage requirements." },
  { name: "MPV 7", detail: "More space for group travel." },
  { name: "MPV 8", detail: "A practical option for larger groups." }
];
var OTHER_AIRPORTS = [
  { name: "Gatwick", to: "/gatwick-airport-transfers/" },
  { name: "London City", to: "/london-city-airport-transfers/" },
  { name: "Luton", to: "/luton-airport-transfers/" },
  { name: "Stansted", to: "/stansted-airport-transfers/" },
  { name: "Bristol", to: "/bristol-airport-transfers/" },
  { name: "Birmingham", to: "/birmingham-airport-transfers/" },
  { name: "Edinburgh", to: "/edinburgh-airport-transfers/" },
  { name: "Glasgow", to: "/glasgow-airport-transfers/" }
];
var WHY_CHOOSE_ITEMS = [
  "Our own fleet of vehicles.",
  "Direct bookings and customer communication.",
  "Airport transfers across the UK.",
  "A range of vehicle sizes for individuals, families and groups.",
  "Clear written quotations before booking confirmation.",
  "Practical and affordable transport solutions.",
  "A focus on reliable service and customer satisfaction."
];
function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationSchema(),
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "About Us", path: "/about-us" }
      ])
    ]
  };
  return /* @__PURE__ */ jsxs3(Fragment, { children: [
    /* @__PURE__ */ jsx5(
      SeoHead,
      {
        title: "About GO CAB UK | Our Fleet & UK Airport Transfers",
        description: "Discover GO CAB UK, a direct UK airport transfer company with its own fleet. Affordable Heathrow Airport transfers and private hire services across the UK.",
        canonicalPath: "/about-us",
        ogImageAlt: "GO CAB UK saloon vehicle from our own fleet for direct UK airport transfers",
        jsonLd
      }
    ),
    /* @__PURE__ */ jsxs3("div", { className: "mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14", children: [
      /* @__PURE__ */ jsx5(Breadcrumbs, { items: [{ label: "Home", to: "/" }, { label: "About Us" }] }),
      /* @__PURE__ */ jsx5("h1", { className: "text-3xl sm:text-4xl font-bold tracking-tight text-[#10243A]", children: "About GO CAB UK" }),
      /* @__PURE__ */ jsx5("p", { className: "mt-3 text-lg font-medium text-[#0F7E69]", children: "Affordable Rides. Across the UK." }),
      /* @__PURE__ */ jsxs3("div", { className: "mt-6 space-y-8 text-[15px] leading-relaxed text-[#202B38]", children: [
        /* @__PURE__ */ jsxs3("section", { className: "space-y-3 text-[#506072]", children: [
          /* @__PURE__ */ jsx5("p", { children: "GO CAB UK is a UK-based airport transfer and private hire transport company operating its own fleet of vehicles and providing direct transport services to customers across the United Kingdom." }),
          /* @__PURE__ */ jsx5("p", { children: "We believe airport travel should be straightforward, comfortable and affordable. Whether you need a transfer to Heathrow Airport, a journey between UK cities or transport to another major airport, our team is here to make your journey easier." }),
          /* @__PURE__ */ jsx5("p", { children: "With our own fleet and professional drivers, customers deal directly with GO CAB UK from their initial enquiry through to journey confirmation." })
        ] }),
        /* @__PURE__ */ jsxs3("section", { className: "border-t border-[#DCE3EA] pt-7", children: [
          /* @__PURE__ */ jsx5("h2", { className: "text-2xl font-semibold tracking-tight text-[#10243A]", children: "Our Own Fleet. Our Own Service." }),
          /* @__PURE__ */ jsx5("p", { className: "mt-2.5 text-[#506072]", children: "At GO CAB UK, we take pride in operating our own fleet and managing our transport services directly." }),
          /* @__PURE__ */ jsx5("p", { className: "mt-2.5 text-[#506072]", children: "Customers can choose from a range of practical vehicles to suit their journey:" }),
          /* @__PURE__ */ jsx5("ul", { className: "mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2", children: VEHICLE_SUMMARY.map((vehicle) => /* @__PURE__ */ jsxs3(
            "li",
            {
              className: "rounded-lg border border-[#DCE3EA] bg-white px-4 py-3 text-sm",
              children: [
                /* @__PURE__ */ jsx5("h3", { className: "font-semibold text-[#10243A]", children: vehicle.name }),
                /* @__PURE__ */ jsx5("p", { className: "mt-1 text-[#506072]", children: vehicle.detail })
              ]
            },
            vehicle.name
          )) }),
          /* @__PURE__ */ jsxs3("p", { className: "mt-4 text-[#506072]", children: [
            "Our aim is to provide dependable transport, clear communication and a straightforward booking experience. Explore full passenger and luggage capacities on",
            " ",
            /* @__PURE__ */ jsx5(
              Link,
              {
                to: "/our-fleet",
                className: "font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
                children: "our fleet page"
              }
            ),
            "."
          ] })
        ] }),
        /* @__PURE__ */ jsxs3("section", { className: "border-t border-[#DCE3EA] pt-7", children: [
          /* @__PURE__ */ jsx5("h2", { className: "text-2xl font-semibold tracking-tight text-[#10243A]", children: "Our Main Focus: Heathrow Airport Transfers" }),
          /* @__PURE__ */ jsxs3("p", { className: "mt-2.5 text-[#506072]", children: [
            /* @__PURE__ */ jsx5(
              Link,
              {
                to: "/heathrow-airport-transfers/",
                className: "font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
                children: "Heathrow Airport"
              }
            ),
            " ",
            "is a key focus of our services. We aim to make journeys to and from Heathrow simple, whether you are travelling for business, going on holiday or collecting family and friends."
          ] }),
          /* @__PURE__ */ jsxs3("p", { className: "mt-2.5 text-[#506072]", children: [
            "We also provide airport transfer services for other major UK airports, including",
            " ",
            OTHER_AIRPORTS.map((airport, index) => /* @__PURE__ */ jsxs3("span", { children: [
              index > 0 && index < OTHER_AIRPORTS.length - 1 && ", ",
              index === OTHER_AIRPORTS.length - 1 && " and ",
              /* @__PURE__ */ jsx5(
                Link,
                {
                  to: airport.to,
                  className: "font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
                  children: airport.name
                }
              )
            ] }, airport.to)),
            ". Browse all guides on our",
            " ",
            /* @__PURE__ */ jsx5(
              Link,
              {
                to: "/airport-transfers",
                className: "font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
                children: "UK airport transfers hub"
              }
            ),
            "."
          ] })
        ] }),
        /* @__PURE__ */ jsxs3("section", { className: "border-t border-[#DCE3EA] pt-7", children: [
          /* @__PURE__ */ jsx5("h2", { className: "text-2xl font-semibold tracking-tight text-[#10243A]", children: "Nationwide UK Coverage" }),
          /* @__PURE__ */ jsx5("p", { className: "mt-2.5 text-[#506072]", children: "GO CAB UK serves customers across England, Wales and Scotland." }),
          /* @__PURE__ */ jsx5("p", { className: "mt-2.5 text-[#506072]", children: "From airport transfers and city journeys to longer-distance private hire trips, we aim to provide practical transport solutions across the UK." }),
          /* @__PURE__ */ jsx5("p", { className: "mt-2.5 text-[#506072]", children: "Every enquiry is handled directly by our team. We provide a written quotation based on your journey, vehicle choice and travel requirements so you know the price before confirming your booking." })
        ] }),
        /* @__PURE__ */ jsxs3("section", { className: "border-t border-[#DCE3EA] pt-7", children: [
          /* @__PURE__ */ jsx5("h2", { className: "text-2xl font-semibold tracking-tight text-[#10243A]", children: "Why Choose GO CAB UK?" }),
          /* @__PURE__ */ jsx5("ul", { className: "mt-3 space-y-2 list-disc pl-5 text-[#506072]", children: WHY_CHOOSE_ITEMS.map((item) => /* @__PURE__ */ jsx5("li", { children: item }, item)) })
        ] }),
        /* @__PURE__ */ jsxs3("section", { className: "rounded-lg bg-[#F3F6F8] border border-[#DCE3EA] p-6", children: [
          /* @__PURE__ */ jsx5("h2", { className: "text-xl font-semibold text-[#10243A]", children: "Book Your Journey with GO CAB UK" }),
          /* @__PURE__ */ jsx5("p", { className: "mt-2 text-sm sm:text-[15px] text-[#506072]", children: "Whether you need a Heathrow Airport transfer or transport anywhere across the UK, contact our team for a quotation." }),
          /* @__PURE__ */ jsx5("p", { className: "mt-2 text-sm sm:text-[15px] text-[#506072]", children: "Tell us your pickup location, destination, travel date, time and passenger requirements. We will help you choose a suitable vehicle and provide a quotation directly." }),
          /* @__PURE__ */ jsx5("p", { className: "mt-3 text-sm font-semibold text-[#10243A]", children: "GO CAB UK \u2014 Affordable Rides. Across the UK." }),
          /* @__PURE__ */ jsxs3("div", { className: "mt-5 flex flex-wrap gap-3", children: [
            /* @__PURE__ */ jsx5(
              Link,
              {
                to: "/book",
                className: "rounded-md bg-[#0F7E69] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0C6957] transition-colors",
                children: "Request a Journey Quote"
              }
            ),
            /* @__PURE__ */ jsx5(
              Link,
              {
                to: "/contact-us",
                className: "rounded-md bg-[#10243A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1A3654] transition-colors",
                children: "Contact GO CAB UK"
              }
            )
          ] })
        ] })
      ] })
    ] })
  ] });
}

// src/pages/AirportDetailPage.tsx
import { useState as useState5 } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";

// src/components/BookingForm.tsx
import { useEffect as useEffect4, useMemo, useRef, useState as useState3 } from "react";
import { CheckCircle2, AlertCircle, ArrowLeftRight, ArrowUpDown, Info } from "lucide-react";

// src/data/fleet.ts
var FLEET_CATEGORIES = [
  {
    id: "saloon",
    name: "Saloon",
    shortLabel: "Standard Saloon",
    maxPassengers: 4,
    maxSuitcases: 2,
    maxHandLuggage: 2,
    idealFor: "Solo travellers, couples, and business trips",
    description: "A practical, economical four-door car from the GO CAB UK fleet. Best suited for light-to-moderate luggage on direct airport transfers and everyday UK trips.",
    exampleModels: "Typical UK category: Toyota Corolla, Skoda Octavia, or similar",
    imageSrc: "/src/assets/images/fleet_saloon_1797707585281.jpg",
    imageWebpSrc: "/src/assets/images/fleet_saloon_1797707585281.webp",
    imageAlt: "Silver saloon private hire car shown on a clean light grey background"
  },
  {
    id: "estate",
    name: "Estate",
    shortLabel: "Estate Car",
    maxPassengers: 4,
    maxSuitcases: 4,
    maxHandLuggage: 2,
    idealFor: "Passengers with extra suitcases, prams, or bulky bags",
    description: "Offers the same seating capacity as a saloon with an extended rear boot for additional checked luggage, folding pushchairs, or long-stay holiday packing.",
    exampleModels: "Typical UK category: Skoda Octavia Estate, Ford Focus Estate, or similar",
    imageSrc: "/src/assets/images/fleet_estate_1797707585079.jpg",
    imageWebpSrc: "/src/assets/images/fleet_estate_1797707585079.webp",
    imageAlt: "Slate grey estate car with rear boot space suitable for airport luggage"
  },
  {
    id: "mpv-6",
    name: "MPV 6 Seater",
    shortLabel: "MPV (6 Passengers)",
    maxPassengers: 6,
    maxSuitcases: 4,
    maxHandLuggage: 4,
    idealFor: "Small families and airport groups travelling together",
    description: "A flexible multi-purpose vehicle providing extra headroom and seating for up to six passengers. Let us know exact suitcase counts so we match the right boot configuration.",
    exampleModels: "Typical UK category: Volkswagen Sharan, SEAT Alhambra, or similar",
    imageSrc: "/src/assets/images/fleet_mpv6_1797707585795.jpg",
    imageWebpSrc: "/src/assets/images/fleet_mpv6_1797707585795.webp",
    imageAlt: "Dark navy blue 6-seater MPV people carrier for family transfers"
  },
  {
    id: "mpv-7",
    name: "MPV 7 Seater",
    shortLabel: "MPV (7 Passengers)",
    maxPassengers: 7,
    maxSuitcases: 5,
    maxHandLuggage: 4,
    idealFor: "Larger families and multi-bag airport journeys",
    description: "Designed to keep a family or small party in one vehicle rather than splitting across two cars. Luggage space varies when all seven seats are occupied.",
    exampleModels: "Typical UK category: Ford Galaxy, Mercedes V-Class (standard class), or similar",
    imageSrc: "/src/assets/images/fleet_mpv7_1797707585476.jpg",
    imageWebpSrc: "/src/assets/images/fleet_mpv7_1797707585476.webp",
    imageAlt: "Silver 7-seater MPV people carrier for group airport transfers"
  },
  {
    id: "mpv-8",
    name: "MPV 8 Seater",
    shortLabel: "MPV / Minibus (8 Passengers)",
    maxPassengers: 8,
    maxSuitcases: 8,
    maxHandLuggage: 8,
    idealFor: "Group holidays, sports bags, and event travel",
    description: "Our largest standard vehicle category for up to eight passengers plus full holiday luggage. Availability is confirmed manually across our own fleet for your pickup region and date.",
    exampleModels: "Typical UK category: Volkswagen Transporter Shuttle, Ford Tourneo Custom, or similar",
    imageSrc: "/src/assets/images/fleet_mpv8_1797707586664.jpg",
    imageWebpSrc: "/src/assets/images/fleet_mpv8_1797707586664.webp",
    imageAlt: "White 8-seater passenger transfer minibus van for group travel"
  }
];
var getVehicleLabel = (id) => {
  if (id === "recommend") return "Recommend the right vehicle";
  return FLEET_CATEGORIES.find((v) => v.id === id)?.name ?? "Saloon";
};

// src/services/bookingService.ts
var API_BASE = "/api/v1";
var csrfToken = null;
var ApiError = class extends Error {
  constructor(message, status, code, fields = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
};
async function apiRequest(path, options = {}) {
  const { method = "GET", body, includeCsrf = false } = options;
  const headers = {
    Accept: "application/json"
  };
  if (body !== void 0) {
    headers["Content-Type"] = "application/json";
  }
  if (includeCsrf && csrfToken) {
    headers["X-CSRF-Token"] = csrfToken;
  }
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      credentials: "include",
      body: body !== void 0 ? JSON.stringify(body) : void 0
    });
  } catch {
    throw new ApiError(
      "Unable to reach the booking service. Please check your connection or try again shortly.",
      0,
      "network_error"
    );
  }
  let payload = null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }
  if (response.status === 401 && path !== "/auth/login") {
    csrfToken = null;
  }
  if (!response.ok || !payload || !payload.ok) {
    const errObj = payload && !payload.ok ? payload.error : void 0;
    const defaultMessage = response.status === 404 || response.status === 502 || response.status === 503 ? "The booking service is temporarily unavailable. Your enquiry has not been submitted \u2014 please try again later." : response.status === 429 ? "Too many requests. Please wait a few minutes and try again." : response.status === 401 ? "Authentication required. Please sign in to continue." : response.status === 403 ? "You do not have permission to perform this action." : "Request could not be completed. Please try again.";
    throw new ApiError(
      errObj?.message || defaultMessage,
      response.status,
      errObj?.code || `http_${response.status}`,
      errObj?.fields && typeof errObj.fields === "object" ? errObj.fields : {}
    );
  }
  return payload.data;
}
async function submitBookingEnquiry(input) {
  return apiRequest("/public/bookings", {
    method: "POST",
    body: input
  });
}
async function submitContactEnquiry(input) {
  return apiRequest("/public/contact", {
    method: "POST",
    body: input
  });
}

// src/utils/londonTime.ts
var LONDON_PARTS_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23"
});
function getLondonNow(now = /* @__PURE__ */ new Date()) {
  const parts = LONDON_PARTS_FORMATTER.formatToParts(now);
  const lookup = (type) => parts.find((p) => p.type === type)?.value ?? "";
  const year = lookup("year");
  const month = lookup("month");
  const day = lookup("day");
  let hour = lookup("hour");
  const minute = lookup("minute");
  if (hour === "24") hour = "00";
  return {
    date: `${year}-${month}-${day}`,
    time: `${hour}:${minute}`
  };
}
function isLondonDateTimeInPast(date, time, now = /* @__PURE__ */ new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const current = getLondonNow(now);
  if (date < current.date) return true;
  if (date > current.date) return false;
  if (!/^\d{2}:\d{2}$/.test(time)) return false;
  return time < current.time;
}

// src/components/BookingForm.tsx
import { Fragment as Fragment2, jsx as jsx6, jsxs as jsxs4 } from "react/jsx-runtime";
function BookingForm({
  initialPickup = "",
  initialDestination = "",
  initialVehicle = "recommend",
  compact = false,
  heroMode = false,
  heading = "Request a Journey Quote",
  ctaLabel = "Get My Quote",
  id = "booking-form"
}) {
  const { pathname } = useRouter();
  const submitLockRef = useRef(false);
  const [pickupLocation, setPickupLocation] = useState3(initialPickup);
  const [destination, setDestination] = useState3(initialDestination);
  const [journeyType, setJourneyType] = useState3("one-way");
  const [pickupDate, setPickupDate] = useState3("");
  const [pickupTime, setPickupTime] = useState3("09:00");
  const [returnDate, setReturnDate] = useState3("");
  const [returnTime, setReturnTime] = useState3("14:00");
  const [passengers, setPassengers] = useState3(2);
  const [suitcases, setSuitcases] = useState3(2);
  const [handLuggage, setHandLuggage] = useState3(2);
  const [vehiclePreference, setVehiclePreference] = useState3(initialVehicle);
  const [flightNumber, setFlightNumber] = useState3("");
  const [customerName, setCustomerName] = useState3("");
  const [email, setEmail] = useState3("");
  const [phone, setPhone] = useState3("");
  const [additionalRequirements, setAdditionalRequirements] = useState3("");
  const [showExtras, setShowExtras] = useState3(!heroMode);
  const [website, setWebsite] = useState3("");
  const [errors, setErrors] = useState3({});
  const [submitting, setSubmitting] = useState3(false);
  const [submitError, setSubmitError] = useState3("");
  const [submitted, setSubmitted] = useState3(null);
  const [minDate, setMinDate] = useState3("");
  useEffect4(() => {
    setMinDate(getLondonNow().date);
  }, []);
  useEffect4(() => {
    if (initialPickup) setPickupLocation(initialPickup);
  }, [initialPickup]);
  useEffect4(() => {
    if (initialDestination) setDestination(initialDestination);
  }, [initialDestination]);
  useEffect4(() => {
    if (initialVehicle) setVehiclePreference(initialVehicle);
  }, [initialVehicle]);
  const selectedVehicle = useMemo(
    () => FLEET_CATEGORIES.find((v) => v.id === vehiclePreference) ?? null,
    [vehiclePreference]
  );
  const luggageAdvisory = useMemo(() => {
    if (!selectedVehicle) return "";
    const exceedsSuitcases = suitcases > selectedVehicle.maxSuitcases;
    const exceedsHand = handLuggage > selectedVehicle.maxHandLuggage;
    if (!exceedsSuitcases && !exceedsHand) return "";
    return `${selectedVehicle.name} typically carries up to ${selectedVehicle.maxSuitcases} suitcases and ${selectedVehicle.maxHandLuggage} hand bags depending on seats occupied. Consider selecting a larger vehicle or "Recommend for my group", or note exact bag sizes below.`;
  }, [selectedVehicle, suitcases, handLuggage]);
  const handleSwapLocations = () => {
    setPickupLocation(destination);
    setDestination(pickupLocation);
    setErrors((prev) => ({
      ...prev,
      pickupLocation: void 0,
      destination: void 0
    }));
  };
  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: void 0 }));
    }
  };
  const validate = () => {
    const next = {};
    const trimmedPickup = pickupLocation.trim();
    const trimmedDestination = destination.trim();
    if (trimmedPickup.length < 3) {
      next.pickupLocation = "Enter a pickup address, postcode, or airport.";
    } else if (trimmedPickup.length > 255) {
      next.pickupLocation = "Pickup location must be 255 characters or fewer.";
    }
    if (trimmedDestination.length < 3) {
      next.destination = "Enter a destination address, postcode, or airport.";
    } else if (trimmedDestination.length > 255) {
      next.destination = "Destination must be 255 characters or fewer.";
    }
    if (!pickupDate) {
      next.pickupDate = "Select a pickup date.";
    }
    if (!pickupTime) {
      next.pickupTime = "Select a pickup time.";
    }
    const now = /* @__PURE__ */ new Date();
    if (pickupDate && pickupTime && isLondonDateTimeInPast(pickupDate, pickupTime, now)) {
      const todayLondon = getLondonNow(now).date;
      if (pickupDate < todayLondon) {
        next.pickupDate = "Pickup date cannot be in the past (UK time).";
      } else {
        next.pickupTime = "Pickup time cannot be in the past (UK time).";
      }
    }
    if (journeyType === "return") {
      if (!returnDate) {
        next.returnDate = "Select a return date.";
      }
      if (!returnTime) {
        next.returnTime = "Select a return time.";
      }
      if (returnDate && returnTime && isLondonDateTimeInPast(returnDate, returnTime, now)) {
        const todayLondon = getLondonNow(now).date;
        if (returnDate < todayLondon) {
          next.returnDate = "Return date cannot be in the past (UK time).";
        } else {
          next.returnTime = "Return time cannot be in the past (UK time).";
        }
      }
      if (pickupDate && returnDate && returnDate < pickupDate) {
        next.returnDate = "Return date must be on or after the pickup date.";
      } else if (pickupDate && returnDate && returnDate === pickupDate && pickupTime && returnTime && returnTime <= pickupTime) {
        next.returnTime = "Return time must be later than pickup time on the same day.";
      }
    }
    if (passengers < 1 || passengers > 8) {
      next.passengers = "Choose between 1 and 8 passengers.";
    }
    if (suitcases < 0 || suitcases > 16) {
      next.suitcases = "Enter a valid suitcase count (0\u201316).";
    }
    if (handLuggage < 0 || handLuggage > 16) {
      next.handLuggage = "Enter a valid hand luggage count (0\u201316).";
    }
    if (selectedVehicle && passengers > selectedVehicle.maxPassengers) {
      next.vehiclePreference = `${selectedVehicle.name} accommodates up to ${selectedVehicle.maxPassengers} passengers. Select a larger vehicle or "Recommend for my group".`;
    }
    if (customerName.trim().length < 2) {
      next.customerName = "Enter your full name.";
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      next.email = "Enter a valid email address.";
    }
    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      next.phone = "Enter a valid contact phone number (7\u201315 digits).";
    }
    if (flightNumber.trim().length > 40) {
      next.flightNumber = "Flight number must be 40 characters or fewer.";
    }
    if (additionalRequirements.trim().length > 2e3) {
      next.additionalRequirements = "Additional requirements must be 2,000 characters or fewer.";
    }
    return next;
  };
  const focusFirstError = (validationErrors) => {
    const fieldMap = {
      pickupLocation: `${id}-pickup`,
      destination: `${id}-destination`,
      pickupDate: `${id}-date`,
      pickupTime: `${id}-time`,
      returnDate: `${id}-return-date`,
      returnTime: `${id}-return-time`,
      passengers: `${id}-passengers`,
      suitcases: `${id}-suitcases`,
      handLuggage: `${id}-hand`,
      vehiclePreference: `${id}-vehicle`,
      customerName: `${id}-name`,
      email: `${id}-email`,
      phone: `${id}-phone`,
      flightNumber: `${id}-flight`,
      additionalRequirements: `${id}-notes`
    };
    const firstKey = Object.keys(validationErrors)[0];
    if (firstKey && fieldMap[firstKey]) {
      const el = document.getElementById(fieldMap[firstKey]);
      el?.focus({ preventScroll: false });
    }
  };
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitLockRef.current) return;
    setSubmitError("");
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      focusFirstError(validationErrors);
      return;
    }
    const payload = {
      pickupLocation: pickupLocation.trim(),
      destination: destination.trim(),
      journeyType,
      pickupDate,
      pickupTime,
      returnDate: journeyType === "return" ? returnDate : void 0,
      returnTime: journeyType === "return" ? returnTime : void 0,
      passengers,
      suitcases,
      handLuggage,
      vehiclePreference,
      flightNumber: flightNumber.trim() || void 0,
      customerName: customerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      additionalRequirements: additionalRequirements.trim() || void 0,
      sourcePath: pathname,
      website
    };
    submitLockRef.current = true;
    setSubmitting(true);
    try {
      const result = await submitBookingEnquiry(payload);
      const { website: _honeypot, ...snapshot } = payload;
      void _honeypot;
      setSubmitted({
        ...result,
        snapshot
      });
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length > 0) {
        setErrors(err.fields);
        focusFirstError(err.fields);
        setSubmitError(err.message);
      } else {
        setSubmitError(
          err instanceof Error ? err.message : "Unable to submit your enquiry right now. Please try again shortly."
        );
      }
    } finally {
      setSubmitting(false);
      submitLockRef.current = false;
    }
  };
  const resetForm = () => {
    setSubmitted(null);
    setErrors({});
    setSubmitError("");
  };
  if (submitted) {
    const { snapshot } = submitted;
    return /* @__PURE__ */ jsxs4(
      "div",
      {
        id,
        className: "w-full max-w-full overflow-x-clip border border-[#DCE3EA] bg-white rounded-lg p-5 sm:p-8",
        role: "status",
        "aria-live": "polite",
        children: [
          /* @__PURE__ */ jsxs4("div", { className: "flex items-start gap-3", children: [
            /* @__PURE__ */ jsx6(CheckCircle2, { className: "h-6 w-6 shrink-0 text-[#0F7E69] mt-0.5", "aria-hidden": "true" }),
            /* @__PURE__ */ jsxs4("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsx6("h2", { className: "text-xl font-semibold text-[#10243A]", children: "Enquiry Received for Manual Quotation" }),
              /* @__PURE__ */ jsxs4("p", { className: "mt-2 text-sm leading-relaxed text-[#506072]", children: [
                "Thank you, ",
                snapshot.customerName,
                ". Your reference is",
                " ",
                /* @__PURE__ */ jsx6("strong", { className: "text-[#10243A] tabular-nums", children: submitted.reference }),
                ". No payment has been taken, this is not yet a confirmed booking, and no driver has been assigned. Our team will review fleet availability and follow up with a written fixed-fare quotation."
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxs4("dl", { className: "mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 border-t border-b border-[#DCE3EA] py-4 text-sm", children: [
            /* @__PURE__ */ jsxs4("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsx6("dt", { className: "text-[#506072]", children: "Pickup" }),
              /* @__PURE__ */ jsx6("dd", { className: "font-medium text-[#10243A] break-words", children: snapshot.pickupLocation })
            ] }),
            /* @__PURE__ */ jsxs4("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsx6("dt", { className: "text-[#506072]", children: "Destination" }),
              /* @__PURE__ */ jsx6("dd", { className: "font-medium text-[#10243A] break-words", children: snapshot.destination })
            ] }),
            /* @__PURE__ */ jsxs4("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsx6("dt", { className: "text-[#506072]", children: "Journey (UK time)" }),
              /* @__PURE__ */ jsxs4("dd", { className: "font-medium text-[#10243A]", children: [
                snapshot.journeyType === "return" ? "Return" : "One-way",
                " \xB7",
                " ",
                /* @__PURE__ */ jsxs4("span", { className: "tabular-nums", children: [
                  snapshot.pickupDate,
                  " at ",
                  snapshot.pickupTime
                ] })
              ] })
            ] }),
            snapshot.journeyType === "return" && snapshot.returnDate && /* @__PURE__ */ jsxs4("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsx6("dt", { className: "text-[#506072]", children: "Return Pickup (UK time)" }),
              /* @__PURE__ */ jsxs4("dd", { className: "font-medium text-[#10243A] tabular-nums", children: [
                snapshot.returnDate,
                " at ",
                snapshot.returnTime
              ] })
            ] }),
            /* @__PURE__ */ jsxs4("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsx6("dt", { className: "text-[#506072]", children: "Group & Luggage" }),
              /* @__PURE__ */ jsxs4("dd", { className: "font-medium text-[#10243A] tabular-nums", children: [
                snapshot.passengers,
                " passengers \xB7 ",
                snapshot.suitcases,
                " suitcases \xB7",
                " ",
                snapshot.handLuggage,
                " hand bags"
              ] })
            ] }),
            /* @__PURE__ */ jsxs4("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsx6("dt", { className: "text-[#506072]", children: "Vehicle Preference" }),
              /* @__PURE__ */ jsx6("dd", { className: "font-medium text-[#10243A]", children: getVehicleLabel(snapshot.vehiclePreference) })
            ] })
          ] }),
          /* @__PURE__ */ jsxs4("p", { className: "mt-4 text-xs text-[#506072]", children: [
            "Please keep your reference number",
            " ",
            /* @__PURE__ */ jsx6("strong", { className: "text-[#10243A] tabular-nums", children: submitted.reference }),
            " handy if you need to follow up about this enquiry."
          ] }),
          /* @__PURE__ */ jsxs4("div", { className: "mt-5 flex flex-col sm:flex-row gap-3", children: [
            /* @__PURE__ */ jsx6(
              "button",
              {
                type: "button",
                onClick: resetForm,
                className: "h-11 rounded-md bg-[#10243A] px-5 text-sm font-semibold text-white hover:bg-[#1A3654] transition-colors whitespace-nowrap",
                children: "Submit another enquiry"
              }
            ),
            /* @__PURE__ */ jsx6(
              Link,
              {
                to: "/our-fleet",
                className: "inline-flex h-11 items-center justify-center rounded-md border border-[#DCE3EA] bg-white px-5 text-sm font-semibold text-[#10243A] hover:bg-[#F3F6F8] transition-colors whitespace-nowrap",
                children: "Explore our fleet"
              }
            )
          ] })
        ]
      }
    );
  }
  const getFieldClass = (hasError) => `box-border mt-1 block h-11 w-full max-w-full min-w-0 rounded-md border bg-white px-3 text-sm text-[#202B38] placeholder:text-[#78889A] focus:outline-none focus:ring-2 ${hasError ? "border-[#B42318] focus:border-[#B42318] focus:ring-[#B42318]/20" : "border-[#DCE3EA] focus:border-[#0F7E69] focus:ring-[#16A58A]/25"}`;
  const textareaClass = (hasError) => `box-border mt-1 block min-h-[5rem] w-full max-w-full min-w-0 rounded-md border bg-white px-3 py-2.5 text-sm text-[#202B38] placeholder:text-[#78889A] focus:outline-none focus:ring-2 ${hasError ? "border-[#B42318] focus:border-[#B42318] focus:ring-[#B42318]/20" : "border-[#DCE3EA] focus:border-[#0F7E69] focus:ring-[#16A58A]/25"}`;
  const labelBase = "block text-xs font-semibold text-[#10243A] leading-tight";
  const errorText = "mt-1 text-xs font-medium text-[#B42318] leading-snug";
  const hasJourneySummary = pickupLocation.trim().length > 0 && destination.trim().length > 0;
  return /* @__PURE__ */ jsxs4(
    "form",
    {
      id,
      onSubmit: handleSubmit,
      noValidate: true,
      className: `box-border w-full max-w-full overflow-x-clip border border-[#DCE3EA] bg-white rounded-lg ${heroMode ? "p-4 sm:p-5" : "p-4 sm:p-6"}`,
      children: [
        /* @__PURE__ */ jsxs4("div", { className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-3.5 border-b border-[#DCE3EA]", children: [
          /* @__PURE__ */ jsxs4("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsx6("h2", { className: "text-base sm:text-lg font-semibold text-[#10243A]", children: heading }),
            !heroMode && /* @__PURE__ */ jsx6("p", { className: "mt-0.5 text-xs text-[#506072]", children: "No payment taken \xB7 Manual quotation" })
          ] }),
          /* @__PURE__ */ jsxs4(
            "div",
            {
              className: "grid grid-cols-2 sm:inline-flex items-center gap-1 rounded-md bg-[#F3F6F8] p-1 w-full sm:w-auto shrink-0",
              role: "group",
              "aria-label": "Journey type",
              children: [
                /* @__PURE__ */ jsx6(
                  "button",
                  {
                    type: "button",
                    onClick: () => setJourneyType("one-way"),
                    className: `h-9 sm:h-9 rounded px-4 text-sm font-semibold transition-colors whitespace-nowrap ${journeyType === "one-way" ? "bg-white text-[#10243A] shadow-sm" : "text-[#506072] hover:text-[#10243A]"}`,
                    "aria-pressed": journeyType === "one-way",
                    children: "One-way"
                  }
                ),
                /* @__PURE__ */ jsx6(
                  "button",
                  {
                    type: "button",
                    onClick: () => setJourneyType("return"),
                    className: `h-9 sm:h-9 rounded px-4 text-sm font-semibold transition-colors whitespace-nowrap ${journeyType === "return" ? "bg-white text-[#10243A] shadow-sm" : "text-[#506072] hover:text-[#10243A]"}`,
                    "aria-pressed": journeyType === "return",
                    children: "Return"
                  }
                )
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxs4("div", { className: "hidden", "aria-hidden": "true", children: [
          /* @__PURE__ */ jsx6("label", { htmlFor: `${id}-website`, children: "Leave blank" }),
          /* @__PURE__ */ jsx6(
            "input",
            {
              id: `${id}-website`,
              name: "website",
              type: "text",
              tabIndex: -1,
              autoComplete: "off",
              value: website,
              onChange: (e) => setWebsite(e.target.value)
            }
          )
        ] }),
        /* @__PURE__ */ jsxs4("div", { className: "mt-4 grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-start sm:gap-3", children: [
          /* @__PURE__ */ jsxs4("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsx6("label", { htmlFor: `${id}-pickup`, className: labelBase, children: "Pickup location *" }),
            /* @__PURE__ */ jsx6(
              "input",
              {
                id: `${id}-pickup`,
                type: "text",
                required: true,
                maxLength: 255,
                placeholder: "Postcode, address, or airport",
                value: pickupLocation,
                onChange: (e) => {
                  setPickupLocation(e.target.value);
                  clearFieldError("pickupLocation");
                },
                "aria-invalid": !!errors.pickupLocation,
                "aria-describedby": errors.pickupLocation ? `${id}-pickup-err` : void 0,
                className: getFieldClass(!!errors.pickupLocation)
              }
            ),
            errors.pickupLocation && /* @__PURE__ */ jsx6("p", { id: `${id}-pickup-err`, role: "alert", className: errorText, children: errors.pickupLocation })
          ] }),
          /* @__PURE__ */ jsx6("div", { className: "flex justify-center sm:pt-[1.125rem] shrink-0", children: /* @__PURE__ */ jsxs4(
            "button",
            {
              type: "button",
              onClick: handleSwapLocations,
              "aria-label": "Swap pickup and destination locations",
              title: "Swap pickup and destination",
              className: "inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-[#DCE3EA] bg-[#F3F6F8] text-[#10243A] hover:border-[#16A58A] hover:bg-white hover:text-[#0F7E69] transition-colors shrink-0",
              children: [
                /* @__PURE__ */ jsx6(ArrowUpDown, { className: "h-4 w-4 sm:hidden", "aria-hidden": "true" }),
                /* @__PURE__ */ jsx6(ArrowLeftRight, { className: "hidden h-4 w-4 sm:block", "aria-hidden": "true" })
              ]
            }
          ) }),
          /* @__PURE__ */ jsxs4("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsx6("label", { htmlFor: `${id}-destination`, className: labelBase, children: "Destination *" }),
            /* @__PURE__ */ jsx6(
              "input",
              {
                id: `${id}-destination`,
                type: "text",
                required: true,
                maxLength: 255,
                placeholder: "Airport, terminal, hotel, or postcode",
                value: destination,
                onChange: (e) => {
                  setDestination(e.target.value);
                  clearFieldError("destination");
                },
                "aria-invalid": !!errors.destination,
                "aria-describedby": errors.destination ? `${id}-dest-err` : void 0,
                className: getFieldClass(!!errors.destination)
              }
            ),
            errors.destination && /* @__PURE__ */ jsx6("p", { id: `${id}-dest-err`, role: "alert", className: errorText, children: errors.destination })
          ] })
        ] }),
        /* @__PURE__ */ jsxs4(
          "div",
          {
            className: `mt-3.5 grid grid-cols-2 gap-3 ${journeyType === "return" ? "lg:grid-cols-4" : "sm:grid-cols-2"}`,
            children: [
              /* @__PURE__ */ jsxs4("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxs4("label", { htmlFor: `${id}-date`, className: labelBase, children: [
                  "Pickup date * ",
                  /* @__PURE__ */ jsx6("span", { className: "font-normal text-[#506072]", children: "(UK time)" })
                ] }),
                /* @__PURE__ */ jsx6(
                  "input",
                  {
                    id: `${id}-date`,
                    type: "date",
                    required: true,
                    min: minDate || void 0,
                    value: pickupDate,
                    onChange: (e) => {
                      setPickupDate(e.target.value);
                      clearFieldError("pickupDate");
                      clearFieldError("pickupTime");
                      clearFieldError("returnDate");
                    },
                    "aria-invalid": !!errors.pickupDate,
                    "aria-describedby": errors.pickupDate ? `${id}-date-err` : void 0,
                    className: getFieldClass(!!errors.pickupDate)
                  }
                ),
                errors.pickupDate && /* @__PURE__ */ jsx6("p", { id: `${id}-date-err`, role: "alert", className: errorText, children: errors.pickupDate })
              ] }),
              /* @__PURE__ */ jsxs4("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxs4("label", { htmlFor: `${id}-time`, className: labelBase, children: [
                  "Pickup time * ",
                  /* @__PURE__ */ jsx6("span", { className: "font-normal text-[#506072]", children: "(UK)" })
                ] }),
                /* @__PURE__ */ jsx6(
                  "input",
                  {
                    id: `${id}-time`,
                    type: "time",
                    required: true,
                    value: pickupTime,
                    onChange: (e) => {
                      setPickupTime(e.target.value);
                      clearFieldError("pickupTime");
                      clearFieldError("returnTime");
                    },
                    "aria-invalid": !!errors.pickupTime,
                    "aria-describedby": errors.pickupTime ? `${id}-time-err` : void 0,
                    className: getFieldClass(!!errors.pickupTime)
                  }
                ),
                errors.pickupTime && /* @__PURE__ */ jsx6("p", { id: `${id}-time-err`, role: "alert", className: errorText, children: errors.pickupTime })
              ] }),
              journeyType === "return" && /* @__PURE__ */ jsxs4(Fragment2, { children: [
                /* @__PURE__ */ jsxs4("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxs4("label", { htmlFor: `${id}-return-date`, className: labelBase, children: [
                    "Return date * ",
                    /* @__PURE__ */ jsx6("span", { className: "font-normal text-[#506072]", children: "(UK time)" })
                  ] }),
                  /* @__PURE__ */ jsx6(
                    "input",
                    {
                      id: `${id}-return-date`,
                      type: "date",
                      required: true,
                      min: pickupDate || minDate || void 0,
                      value: returnDate,
                      onChange: (e) => {
                        setReturnDate(e.target.value);
                        clearFieldError("returnDate");
                        clearFieldError("returnTime");
                      },
                      "aria-invalid": !!errors.returnDate,
                      "aria-describedby": errors.returnDate ? `${id}-return-date-err` : void 0,
                      className: getFieldClass(!!errors.returnDate)
                    }
                  ),
                  errors.returnDate && /* @__PURE__ */ jsx6("p", { id: `${id}-return-date-err`, role: "alert", className: errorText, children: errors.returnDate })
                ] }),
                /* @__PURE__ */ jsxs4("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxs4("label", { htmlFor: `${id}-return-time`, className: labelBase, children: [
                    "Return time * ",
                    /* @__PURE__ */ jsx6("span", { className: "font-normal text-[#506072]", children: "(UK)" })
                  ] }),
                  /* @__PURE__ */ jsx6(
                    "input",
                    {
                      id: `${id}-return-time`,
                      type: "time",
                      required: true,
                      value: returnTime,
                      onChange: (e) => {
                        setReturnTime(e.target.value);
                        clearFieldError("returnTime");
                      },
                      "aria-invalid": !!errors.returnTime,
                      "aria-describedby": errors.returnTime ? `${id}-return-time-err` : void 0,
                      className: getFieldClass(!!errors.returnTime)
                    }
                  ),
                  errors.returnTime && /* @__PURE__ */ jsx6("p", { id: `${id}-return-time-err`, role: "alert", className: errorText, children: errors.returnTime })
                ] })
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxs4("div", { className: "mt-3.5 grid grid-cols-3 gap-2.5 sm:grid-cols-12 sm:gap-3", children: [
          /* @__PURE__ */ jsxs4("div", { className: "min-w-0 sm:col-span-2", children: [
            /* @__PURE__ */ jsx6("label", { htmlFor: `${id}-passengers`, className: labelBase, children: "Passengers *" }),
            /* @__PURE__ */ jsx6(
              "select",
              {
                id: `${id}-passengers`,
                value: passengers,
                onChange: (e) => {
                  setPassengers(Number(e.target.value));
                  clearFieldError("passengers");
                  clearFieldError("vehiclePreference");
                },
                "aria-invalid": !!errors.passengers,
                className: `${getFieldClass(!!errors.passengers)} tabular-nums`,
                children: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => /* @__PURE__ */ jsx6("option", { value: n, children: n }, n))
              }
            ),
            errors.passengers && /* @__PURE__ */ jsx6("p", { role: "alert", className: errorText, children: errors.passengers })
          ] }),
          /* @__PURE__ */ jsxs4("div", { className: "min-w-0 sm:col-span-2", children: [
            /* @__PURE__ */ jsx6("label", { htmlFor: `${id}-suitcases`, className: labelBase, children: "Suitcases" }),
            /* @__PURE__ */ jsx6(
              "select",
              {
                id: `${id}-suitcases`,
                value: suitcases,
                onChange: (e) => {
                  setSuitcases(Number(e.target.value));
                  clearFieldError("suitcases");
                },
                "aria-invalid": !!errors.suitcases,
                className: `${getFieldClass(!!errors.suitcases)} tabular-nums`,
                children: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16].map((n) => /* @__PURE__ */ jsx6("option", { value: n, children: n }, n))
              }
            ),
            errors.suitcases && /* @__PURE__ */ jsx6("p", { role: "alert", className: errorText, children: errors.suitcases })
          ] }),
          /* @__PURE__ */ jsxs4("div", { className: "min-w-0 sm:col-span-2", children: [
            /* @__PURE__ */ jsx6("label", { htmlFor: `${id}-hand`, className: labelBase, children: "Hand bags" }),
            /* @__PURE__ */ jsx6(
              "select",
              {
                id: `${id}-hand`,
                value: handLuggage,
                onChange: (e) => {
                  setHandLuggage(Number(e.target.value));
                  clearFieldError("handLuggage");
                },
                "aria-invalid": !!errors.handLuggage,
                className: `${getFieldClass(!!errors.handLuggage)} tabular-nums`,
                children: [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 16].map((n) => /* @__PURE__ */ jsx6("option", { value: n, children: n }, n))
              }
            ),
            errors.handLuggage && /* @__PURE__ */ jsx6("p", { role: "alert", className: errorText, children: errors.handLuggage })
          ] }),
          /* @__PURE__ */ jsxs4("div", { className: "col-span-3 min-w-0 sm:col-span-6", children: [
            /* @__PURE__ */ jsx6("label", { htmlFor: `${id}-vehicle`, className: labelBase, children: "Vehicle category" }),
            /* @__PURE__ */ jsxs4(
              "select",
              {
                id: `${id}-vehicle`,
                value: vehiclePreference,
                onChange: (e) => {
                  setVehiclePreference(e.target.value);
                  clearFieldError("vehiclePreference");
                },
                "aria-invalid": !!errors.vehiclePreference,
                "aria-describedby": errors.vehiclePreference ? `${id}-vehicle-err` : void 0,
                className: getFieldClass(!!errors.vehiclePreference),
                children: [
                  /* @__PURE__ */ jsx6("option", { value: "recommend", children: "Recommend for my group" }),
                  FLEET_CATEGORIES.map((v) => /* @__PURE__ */ jsx6("option", { value: v.id, children: v.id === "mpv-6" ? "MPV 6 (up to 6 passengers)" : v.id === "mpv-7" ? "MPV 7 (up to 7 passengers)" : v.id === "mpv-8" ? "MPV 8 (up to 8 passengers)" : `${v.name} (up to ${v.maxPassengers} passengers)` }, v.id))
                ]
              }
            ),
            errors.vehiclePreference && /* @__PURE__ */ jsx6("p", { id: `${id}-vehicle-err`, role: "alert", className: errorText, children: errors.vehiclePreference })
          ] })
        ] }),
        !errors.vehiclePreference && luggageAdvisory && /* @__PURE__ */ jsxs4(
          "div",
          {
            role: "note",
            className: "mt-2.5 flex items-start gap-2 rounded-md border border-[#DCE3EA] bg-[#F3F6F8] px-3 py-2 text-xs text-[#344252]",
            children: [
              /* @__PURE__ */ jsx6(Info, { className: "h-3.5 w-3.5 shrink-0 text-[#0F7E69] mt-0.5", "aria-hidden": "true" }),
              /* @__PURE__ */ jsx6("span", { children: luggageAdvisory })
            ]
          }
        ),
        /* @__PURE__ */ jsxs4(
          "div",
          {
            className: `mt-3.5 pt-3.5 border-t border-[#DCE3EA] grid grid-cols-1 gap-3 ${compact ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-3"}`,
            children: [
              /* @__PURE__ */ jsxs4("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsx6("label", { htmlFor: `${id}-name`, className: labelBase, children: "Full name *" }),
                /* @__PURE__ */ jsx6(
                  "input",
                  {
                    id: `${id}-name`,
                    type: "text",
                    required: true,
                    maxLength: 120,
                    autoComplete: "name",
                    placeholder: "Your full name",
                    value: customerName,
                    onChange: (e) => {
                      setCustomerName(e.target.value);
                      clearFieldError("customerName");
                    },
                    "aria-invalid": !!errors.customerName,
                    "aria-describedby": errors.customerName ? `${id}-name-err` : void 0,
                    className: getFieldClass(!!errors.customerName)
                  }
                ),
                errors.customerName && /* @__PURE__ */ jsx6("p", { id: `${id}-name-err`, role: "alert", className: errorText, children: errors.customerName })
              ] }),
              /* @__PURE__ */ jsxs4("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsx6("label", { htmlFor: `${id}-email`, className: labelBase, children: "Email address *" }),
                /* @__PURE__ */ jsx6(
                  "input",
                  {
                    id: `${id}-email`,
                    type: "email",
                    required: true,
                    maxLength: 191,
                    autoComplete: "email",
                    placeholder: "you@example.com",
                    value: email,
                    onChange: (e) => {
                      setEmail(e.target.value);
                      clearFieldError("email");
                    },
                    "aria-invalid": !!errors.email,
                    "aria-describedby": errors.email ? `${id}-email-err` : void 0,
                    className: getFieldClass(!!errors.email)
                  }
                ),
                errors.email && /* @__PURE__ */ jsx6("p", { id: `${id}-email-err`, role: "alert", className: errorText, children: errors.email })
              ] }),
              /* @__PURE__ */ jsxs4("div", { className: `min-w-0 ${compact ? "sm:col-span-2 lg:col-span-1" : ""}`, children: [
                /* @__PURE__ */ jsx6("label", { htmlFor: `${id}-phone`, className: labelBase, children: "Phone number *" }),
                /* @__PURE__ */ jsx6(
                  "input",
                  {
                    id: `${id}-phone`,
                    type: "tel",
                    required: true,
                    maxLength: 40,
                    autoComplete: "tel",
                    placeholder: "UK or international",
                    value: phone,
                    onChange: (e) => {
                      setPhone(e.target.value);
                      clearFieldError("phone");
                    },
                    "aria-invalid": !!errors.phone,
                    "aria-describedby": errors.phone ? `${id}-phone-err` : void 0,
                    className: getFieldClass(!!errors.phone)
                  }
                ),
                errors.phone && /* @__PURE__ */ jsx6("p", { id: `${id}-phone-err`, role: "alert", className: errorText, children: errors.phone })
              ] })
            ]
          }
        ),
        heroMode && /* @__PURE__ */ jsx6("div", { className: "mt-3", children: /* @__PURE__ */ jsx6(
          "button",
          {
            type: "button",
            onClick: () => setShowExtras((prev) => !prev),
            "aria-expanded": showExtras,
            className: "text-xs font-semibold text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
            children: showExtras ? "Hide flight number & notes" : "+ Add flight number or extra notes (optional)"
          }
        ) }),
        showExtras && /* @__PURE__ */ jsxs4("div", { className: "mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12", children: [
          /* @__PURE__ */ jsxs4("div", { className: "min-w-0 sm:col-span-4", children: [
            /* @__PURE__ */ jsx6("label", { htmlFor: `${id}-flight`, className: labelBase, children: "Flight number (optional)" }),
            /* @__PURE__ */ jsx6(
              "input",
              {
                id: `${id}-flight`,
                type: "text",
                maxLength: 40,
                placeholder: "e.g. BA1326",
                value: flightNumber,
                onChange: (e) => {
                  setFlightNumber(e.target.value);
                  clearFieldError("flightNumber");
                },
                "aria-invalid": !!errors.flightNumber,
                className: getFieldClass(!!errors.flightNumber)
              }
            ),
            errors.flightNumber && /* @__PURE__ */ jsx6("p", { role: "alert", className: errorText, children: errors.flightNumber })
          ] }),
          /* @__PURE__ */ jsxs4("div", { className: "min-w-0 sm:col-span-8", children: [
            /* @__PURE__ */ jsx6("label", { htmlFor: `${id}-notes`, className: labelBase, children: "Additional requirements (optional)" }),
            /* @__PURE__ */ jsx6(
              "textarea",
              {
                id: `${id}-notes`,
                rows: 2,
                maxLength: 2e3,
                placeholder: "Child seats, extra stops, terminal notes, or oversized luggage",
                value: additionalRequirements,
                onChange: (e) => {
                  setAdditionalRequirements(e.target.value);
                  clearFieldError("additionalRequirements");
                },
                "aria-invalid": !!errors.additionalRequirements,
                className: textareaClass(!!errors.additionalRequirements)
              }
            ),
            errors.additionalRequirements && /* @__PURE__ */ jsx6("p", { role: "alert", className: errorText, children: errors.additionalRequirements })
          ] })
        ] }),
        (!heroMode || hasJourneySummary) && /* @__PURE__ */ jsx6("div", { className: "mt-3.5 rounded-md bg-[#F3F6F8] px-3.5 py-2.5 text-xs sm:text-sm", children: /* @__PURE__ */ jsxs4("p", { className: "text-[#506072] leading-relaxed break-words", children: [
          /* @__PURE__ */ jsx6("span", { className: "font-semibold text-[#10243A]", children: pickupLocation.trim() || "Pickup" }),
          " ",
          "\u2192",
          " ",
          /* @__PURE__ */ jsx6("span", { className: "font-semibold text-[#10243A]", children: destination.trim() || "Destination" }),
          /* @__PURE__ */ jsx6("span", { "aria-hidden": "true", children: " \xB7 " }),
          journeyType === "return" ? "Return" : "One-way",
          pickupDate && /* @__PURE__ */ jsxs4(Fragment2, { children: [
            /* @__PURE__ */ jsx6("span", { "aria-hidden": "true", children: " \xB7 " }),
            /* @__PURE__ */ jsxs4("span", { className: "tabular-nums", children: [
              pickupDate,
              " ",
              pickupTime
            ] })
          ] }),
          /* @__PURE__ */ jsx6("span", { "aria-hidden": "true", children: " \xB7 " }),
          /* @__PURE__ */ jsxs4("span", { className: "tabular-nums", children: [
            passengers,
            " pax, ",
            suitcases,
            " bags"
          ] }),
          /* @__PURE__ */ jsx6("span", { "aria-hidden": "true", children: " \xB7 " }),
          getVehicleLabel(vehiclePreference)
        ] }) }),
        submitError && /* @__PURE__ */ jsxs4(
          "div",
          {
            role: "alert",
            className: "mt-3 flex items-center gap-2 rounded-md border border-[#F2C6C2] bg-[#FEF3F2] px-3.5 py-2.5 text-sm text-[#B42318]",
            children: [
              /* @__PURE__ */ jsx6(AlertCircle, { className: "h-4 w-4 shrink-0", "aria-hidden": "true" }),
              /* @__PURE__ */ jsx6("span", { children: submitError })
            ]
          }
        ),
        /* @__PURE__ */ jsxs4("div", { className: "mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5", children: [
          /* @__PURE__ */ jsx6(
            "button",
            {
              type: "submit",
              disabled: submitting,
              className: "h-12 w-full sm:w-auto rounded-md bg-[#0F7E69] px-7 text-sm font-semibold text-white hover:bg-[#0C6957] disabled:opacity-60 transition-colors whitespace-nowrap",
              children: submitting ? "Submitting enquiry\u2026" : ctaLabel
            }
          ),
          /* @__PURE__ */ jsxs4("p", { className: "text-xs text-[#506072]", children: [
            "No payment taken \xB7 Written quote to follow \xB7",
            " ",
            /* @__PURE__ */ jsx6(Link, { to: "/privacy-policy", className: "underline underline-offset-2 hover:text-[#10243A]", children: "Privacy Policy" })
          ] })
        ] })
      ]
    }
  );
}

// src/components/FaqAccordion.tsx
import { ChevronDown } from "lucide-react";
import { jsx as jsx7, jsxs as jsxs5 } from "react/jsx-runtime";
function FaqAccordion({ items, idPrefix = "faq" }) {
  return /* @__PURE__ */ jsx7("div", { className: "divide-y divide-[#DCE3EA] border-t border-b border-[#DCE3EA]", children: items.map((item, index) => /* @__PURE__ */ jsxs5("details", { className: "group py-1", children: [
    /* @__PURE__ */ jsxs5("summary", { className: "flex cursor-pointer items-center justify-between gap-4 py-4 text-left text-base font-semibold text-[#10243A] hover:text-[#0F7E69] transition-colors", children: [
      /* @__PURE__ */ jsx7("span", { children: item.question }),
      /* @__PURE__ */ jsx7(
        ChevronDown,
        {
          className: "faq-chevron h-5 w-5 shrink-0 text-[#506072] transition-transform duration-150",
          "aria-hidden": "true"
        }
      )
    ] }),
    /* @__PURE__ */ jsx7("p", { className: "pb-5 pr-8 text-[15px] leading-relaxed text-[#506072] max-w-[70ch]", children: item.answer })
  ] }, `${idPrefix}-${index}`)) });
}

// src/components/FleetGrid.tsx
import { useState as useState4 } from "react";
import { Car } from "lucide-react";
import { jsx as jsx8, jsxs as jsxs6 } from "react/jsx-runtime";
function FleetGrid({
  compact = false,
  pickupPrefill,
  onSelectVehicle,
  headingLevel = "h3"
}) {
  const HeadingTag = headingLevel;
  const [failedImages, setFailedImages] = useState4({});
  const handleImageError = (id) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };
  return /* @__PURE__ */ jsx8("div", { className: "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3", children: FLEET_CATEGORIES.map((vehicle) => {
    const failed = failedImages[vehicle.id];
    const quoteHref = pickupPrefill ? `/book?pickup=${encodeURIComponent(pickupPrefill)}&vehicle=${vehicle.id}` : `/book?vehicle=${vehicle.id}`;
    return /* @__PURE__ */ jsxs6(
      "article",
      {
        className: "flex flex-col border border-[#DCE3EA] bg-white rounded-lg overflow-hidden",
        children: [
          /* @__PURE__ */ jsx8("div", { className: "relative aspect-[4/3] w-full bg-[#F3F6F8] overflow-hidden", children: !failed ? /* @__PURE__ */ jsxs6("picture", { children: [
            /* @__PURE__ */ jsx8("source", { type: "image/webp", srcSet: vehicle.imageWebpSrc }),
            /* @__PURE__ */ jsx8(
              "img",
              {
                src: vehicle.imageSrc,
                alt: vehicle.imageAlt,
                width: 640,
                height: 478,
                loading: "lazy",
                decoding: "async",
                referrerPolicy: "no-referrer",
                onError: () => handleImageError(vehicle.id),
                className: "h-full w-full object-cover"
              }
            )
          ] }) : /* @__PURE__ */ jsxs6("div", { className: "flex h-full w-full flex-col items-center justify-center gap-2 bg-[#F3F6F8] text-[#506072] px-4 text-center", children: [
            /* @__PURE__ */ jsx8(Car, { className: "h-10 w-10 text-[#10243A]", "aria-hidden": "true" }),
            /* @__PURE__ */ jsx8("span", { className: "text-sm font-semibold text-[#10243A]", children: vehicle.name })
          ] }) }),
          /* @__PURE__ */ jsxs6("div", { className: "flex flex-1 flex-col p-5", children: [
            /* @__PURE__ */ jsx8(HeadingTag, { className: "text-lg font-semibold text-[#10243A]", children: vehicle.name }),
            /* @__PURE__ */ jsxs6("p", { className: "mt-1.5 text-sm text-[#506072] tabular-nums", children: [
              "Up to ",
              vehicle.maxPassengers,
              " passengers",
              /* @__PURE__ */ jsx8("span", { "aria-hidden": "true", children: " \xB7 " }),
              vehicle.maxSuitcases,
              " suitcases",
              /* @__PURE__ */ jsx8("span", { "aria-hidden": "true", children: " \xB7 " }),
              vehicle.maxHandLuggage,
              " hand bags"
            ] }),
            /* @__PURE__ */ jsx8("p", { className: "mt-2.5 text-sm leading-relaxed text-[#202B38]", children: compact ? vehicle.idealFor : vehicle.description }),
            !compact && /* @__PURE__ */ jsx8("p", { className: "mt-2 text-xs text-[#506072]", children: vehicle.exampleModels }),
            /* @__PURE__ */ jsx8("div", { className: "mt-auto pt-4", children: onSelectVehicle ? /* @__PURE__ */ jsxs6(
              "button",
              {
                type: "button",
                onClick: () => onSelectVehicle(vehicle.id),
                className: "inline-flex items-center text-sm font-semibold text-[#0F7E69] hover:text-[#10243A] underline-offset-4 hover:underline whitespace-nowrap",
                children: [
                  "Select ",
                  vehicle.name,
                  " for quote \u2192"
                ]
              }
            ) : /* @__PURE__ */ jsxs6(
              Link,
              {
                to: quoteHref,
                className: "inline-flex items-center text-sm font-semibold text-[#0F7E69] hover:text-[#10243A] underline-offset-4 hover:underline whitespace-nowrap",
                children: [
                  "Request ",
                  vehicle.name,
                  " quote \u2192"
                ]
              }
            ) })
          ] })
        ]
      },
      vehicle.id
    );
  }) });
}

// src/pages/AirportDetailPage.tsx
import { Fragment as Fragment3, jsx as jsx9, jsxs as jsxs7 } from "react/jsx-runtime";
function AirportDetailPage({ airport }) {
  const [selectedDestination, setSelectedDestination] = useState5("");
  const [selectedVehicle, setSelectedVehicle] = useState5("recommend");
  const otherAirports = AIRPORTS.filter((a) => a.slug !== airport.slug);
  const relatedRoutes = ROUTES.filter((r) => airport.relatedRouteSlugs?.includes(r.slug));
  const relatedServices = SERVICES.filter((s) => airport.relatedServiceSlugs?.includes(s.slug));
  const officialReferences = AIRPORT_OFFICIAL_REFERENCES[airport.slug] ?? [];
  const formId = `airport-form-${airport.slug}`;
  const jumpToBooking = (opts) => {
    if (opts?.destination !== void 0) setSelectedDestination(opts.destination);
    if (opts?.vehicle !== void 0) setSelectedVehicle(opts.vehicle);
    const el = document.getElementById(formId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      const targetInput = document.getElementById(
        opts?.destination ? `${formId}-date` : `${formId}-destination`
      );
      if (targetInput) {
        window.setTimeout(() => targetInput.focus({ preventScroll: true }), 250);
      }
    }
  };
  const canonicalUrl = `${SITE_CONFIG.domain}${airport.routePath}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: airport.h1,
        description: airport.metaDescription,
        url: canonicalUrl,
        provider: {
          "@type": "Organization",
          name: SITE_CONFIG.brandName,
          url: `${SITE_CONFIG.domain}/`
        },
        areaServed: {
          "@type": "Airport",
          name: airport.name,
          iataCode: airport.iata
        }
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_CONFIG.domain}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: "Airport Transfers",
            item: `${SITE_CONFIG.domain}/airport-transfers`
          },
          { "@type": "ListItem", position: 3, name: airport.name, item: canonicalUrl }
        ]
      },
      {
        "@type": "FAQPage",
        mainEntity: airport.faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer }
        }))
      }
    ]
  };
  return /* @__PURE__ */ jsxs7(Fragment3, { children: [
    /* @__PURE__ */ jsx9(
      SeoHead,
      {
        title: airport.seoTitle,
        description: airport.metaDescription,
        canonicalPath: airport.routePath,
        ogImageAlt: `Private hire saloon car for pre-booked ${airport.name} (${airport.iata}) airport transfers`,
        jsonLd
      }
    ),
    /* @__PURE__ */ jsx9("section", { className: "bg-[#F3F6F8] border-b border-[#DCE3EA]", children: /* @__PURE__ */ jsxs7("div", { className: "mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8", children: [
      /* @__PURE__ */ jsx9(
        Breadcrumbs,
        {
          items: [
            { label: "Home", to: "/" },
            { label: "Airport Transfers", to: "/airport-transfers" },
            { label: `${airport.name} (${airport.iata})` }
          ]
        }
      ),
      /* @__PURE__ */ jsxs7("p", { className: "text-xs sm:text-sm font-semibold text-[#0F7E69] tabular-nums", children: [
        airport.iata,
        " \xB7 ",
        airport.region
      ] }),
      /* @__PURE__ */ jsx9("h1", { className: "mt-1.5 text-[clamp(1.75rem,3.4vw,2.6rem)] font-bold leading-[1.12] tracking-tight text-[#10243A]", children: airport.h1 }),
      /* @__PURE__ */ jsx9("p", { className: "mt-2.5 max-w-[70ch] text-sm sm:text-base leading-relaxed text-[#506072]", children: airport.intro }),
      /* @__PURE__ */ jsx9("div", { className: "mt-5", children: /* @__PURE__ */ jsx9(
        BookingForm,
        {
          id: formId,
          heading: `Request a ${airport.iata} Transfer Quote`,
          ctaLabel: "Get My Quote",
          initialPickup: `${airport.name} (${airport.iata})`,
          initialDestination: selectedDestination,
          initialVehicle: selectedVehicle,
          heroMode: true
        }
      ) })
    ] }) }),
    /* @__PURE__ */ jsxs7("div", { className: "mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12 space-y-12", children: [
      /* @__PURE__ */ jsxs7("section", { children: [
        /* @__PURE__ */ jsxs7("h2", { className: "text-2xl font-bold tracking-tight text-[#10243A]", children: [
          airport.name,
          " Pickup & Drop-Off Information"
        ] }),
        /* @__PURE__ */ jsxs7("div", { className: "mt-5 grid grid-cols-1 gap-6 md:grid-cols-3", children: [
          /* @__PURE__ */ jsxs7("div", { className: "border-t border-[#CBD5E1] pt-4", children: [
            /* @__PURE__ */ jsx9("h3", { className: "text-base font-semibold text-[#10243A]", children: "Arrival Pickups" }),
            /* @__PURE__ */ jsx9("p", { className: "mt-2 text-sm leading-relaxed text-[#506072]", children: airport.pickupInfo })
          ] }),
          /* @__PURE__ */ jsxs7("div", { className: "border-t border-[#CBD5E1] pt-4", children: [
            /* @__PURE__ */ jsx9("h3", { className: "text-base font-semibold text-[#10243A]", children: "Departure Drop-Offs" }),
            /* @__PURE__ */ jsx9("p", { className: "mt-2 text-sm leading-relaxed text-[#506072]", children: airport.dropoffInfo })
          ] }),
          /* @__PURE__ */ jsxs7("div", { className: "border-t border-[#CBD5E1] pt-4", children: [
            /* @__PURE__ */ jsx9("h3", { className: "text-base font-semibold text-[#10243A]", children: "Motorway & Road Access" }),
            /* @__PURE__ */ jsx9("p", { className: "mt-2 text-sm leading-relaxed text-[#506072]", children: airport.roadAccess })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs7("section", { children: [
        /* @__PURE__ */ jsxs7("h2", { className: "text-2xl font-bold tracking-tight text-[#10243A]", children: [
          airport.name,
          " Terminal Guide"
        ] }),
        /* @__PURE__ */ jsx9("p", { className: "mt-1.5 text-sm sm:text-base text-[#506072] max-w-[68ch]", children: "Include your airline or terminal number in your enquiry so the GO CAB UK team plans the correct car park and approach road for your journey." }),
        /* @__PURE__ */ jsx9(
          "div",
          {
            className: `mt-5 grid grid-cols-1 gap-4 ${airport.terminals.length >= 2 ? "md:grid-cols-2" : "max-w-3xl"}`,
            children: airport.terminals.map((term) => /* @__PURE__ */ jsxs7(
              "article",
              {
                className: "rounded-lg border border-[#DCE3EA] bg-white p-5",
                children: [
                  /* @__PURE__ */ jsx9("h3", { className: "text-lg font-semibold text-[#10243A]", children: term.name }),
                  /* @__PURE__ */ jsxs7("p", { className: "mt-2.5 text-sm leading-relaxed text-[#506072]", children: [
                    /* @__PURE__ */ jsx9("strong", { className: "text-[#10243A]", children: "Pickup:" }),
                    " ",
                    term.pickupNote
                  ] }),
                  /* @__PURE__ */ jsxs7("p", { className: "mt-2 text-sm leading-relaxed text-[#506072]", children: [
                    /* @__PURE__ */ jsx9("strong", { className: "text-[#10243A]", children: "Drop-off:" }),
                    " ",
                    term.dropoffNote
                  ] })
                ]
              },
              term.name
            ))
          }
        )
      ] }),
      airport.guideSections && airport.guideSections.length > 0 && /* @__PURE__ */ jsx9("section", { className: "max-w-4xl space-y-8 border-t border-[#DCE3EA] pt-10", children: airport.guideSections.map((sec) => /* @__PURE__ */ jsxs7("div", { className: "space-y-3", children: [
        /* @__PURE__ */ jsx9("h2", { className: "text-2xl font-bold tracking-tight text-[#10243A]", children: sec.heading }),
        sec.paragraphs.map((p) => /* @__PURE__ */ jsx9("p", { className: "text-[15px] leading-relaxed text-[#506072]", children: p }, p.slice(0, 48))),
        sec.bullets && sec.bullets.length > 0 && /* @__PURE__ */ jsx9("ul", { className: "space-y-2 text-[15px] leading-relaxed text-[#506072] list-disc pl-5", children: sec.bullets.map((item) => /* @__PURE__ */ jsx9("li", { children: item }, item)) })
      ] }, sec.heading)) }),
      /* @__PURE__ */ jsxs7("section", { children: [
        /* @__PURE__ */ jsxs7("h2", { className: "text-2xl font-bold tracking-tight text-[#10243A]", children: [
          "Key ",
          airport.name,
          " Transfer Routes"
        ] }),
        /* @__PURE__ */ jsx9(
          "div",
          {
            className: `mt-5 grid grid-cols-1 gap-5 ${airport.keyTransfers.length >= 3 ? "lg:grid-cols-3" : "md:grid-cols-2"}`,
            children: airport.keyTransfers.map((transfer) => /* @__PURE__ */ jsxs7(
              "article",
              {
                className: "flex flex-col rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] p-5",
                children: [
                  /* @__PURE__ */ jsxs7("p", { className: "text-xs font-medium text-[#506072] tabular-nums", children: [
                    transfer.distanceNote,
                    " \xB7 ",
                    transfer.corridor
                  ] }),
                  /* @__PURE__ */ jsx9("h3", { className: "mt-1.5 text-lg font-semibold text-[#10243A]", children: transfer.title }),
                  /* @__PURE__ */ jsx9("p", { className: "mt-2 text-sm leading-relaxed text-[#506072]", children: transfer.description }),
                  /* @__PURE__ */ jsxs7("div", { className: "mt-auto pt-4 flex flex-wrap items-center gap-4 text-sm", children: [
                    /* @__PURE__ */ jsxs7(
                      "button",
                      {
                        type: "button",
                        onClick: () => jumpToBooking({ destination: transfer.destinationPrefill }),
                        className: "inline-flex items-center gap-1 font-semibold text-[#0F7E69] hover:text-[#10243A] whitespace-nowrap",
                        children: [
                          "Enquire for route ",
                          /* @__PURE__ */ jsx9(ArrowRight, { className: "h-3.5 w-3.5", "aria-hidden": "true" })
                        ]
                      }
                    ),
                    transfer.routeSlug && /* @__PURE__ */ jsx9(
                      Link,
                      {
                        to: `/routes/${transfer.routeSlug}`,
                        className: "text-xs font-medium text-[#506072] hover:text-[#10243A] underline underline-offset-4",
                        children: "Route details"
                      }
                    )
                  ] })
                ]
              },
              transfer.title
            ))
          }
        )
      ] }),
      /* @__PURE__ */ jsxs7("section", { children: [
        /* @__PURE__ */ jsxs7("h2", { className: "text-2xl font-bold tracking-tight text-[#10243A]", children: [
          "Popular Destinations from ",
          airport.name
        ] }),
        /* @__PURE__ */ jsx9("p", { className: "mt-1.5 text-sm text-[#506072]", children: "Approximate road distances only. Every quote is prepared directly by GO CAB UK after checking availability across our own fleet for your postcode." }),
        /* @__PURE__ */ jsx9("ul", { className: "mt-4 grid grid-cols-1 gap-x-8 divide-y divide-[#DCE3EA] border-t border-b border-[#DCE3EA] sm:grid-cols-2", children: airport.popularDestinations.map((dest) => /* @__PURE__ */ jsxs7(
          "li",
          {
            className: "flex items-center justify-between gap-3 py-3.5 text-sm",
            children: [
              /* @__PURE__ */ jsxs7("div", { className: "min-w-0", children: [
                dest.slug ? /* @__PURE__ */ jsx9(
                  Link,
                  {
                    to: `/destinations/${dest.slug}`,
                    className: "font-semibold text-[#10243A] hover:text-[#0F7E69] underline-offset-4 hover:underline",
                    children: dest.name
                  }
                ) : /* @__PURE__ */ jsx9("span", { className: "font-semibold text-[#10243A]", children: dest.name }),
                /* @__PURE__ */ jsx9("span", { className: "block text-xs text-[#506072]", children: dest.approximateNote })
              ] }),
              /* @__PURE__ */ jsx9(
                "button",
                {
                  type: "button",
                  onClick: () => jumpToBooking({ destination: dest.name }),
                  className: "text-xs font-semibold text-[#0F7E69] hover:text-[#10243A] whitespace-nowrap shrink-0",
                  children: "Quote \u2192"
                }
              )
            ]
          },
          dest.name
        )) }),
        relatedRoutes.length > 0 && /* @__PURE__ */ jsxs7("p", { className: "mt-4 text-sm text-[#506072]", children: [
          "Related route guides:",
          " ",
          relatedRoutes.map((r, i) => /* @__PURE__ */ jsxs7("span", { children: [
            i > 0 && " \xB7 ",
            /* @__PURE__ */ jsxs7(
              Link,
              {
                to: `/routes/${r.slug}`,
                className: "font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
                children: [
                  r.from,
                  " to ",
                  r.to
                ]
              }
            )
          ] }, r.slug))
        ] })
      ] }),
      /* @__PURE__ */ jsxs7("section", { className: "border-t border-[#DCE3EA] pt-10", children: [
        /* @__PURE__ */ jsxs7("h2", { className: "text-2xl font-bold tracking-tight text-[#10243A]", children: [
          "Vehicle Categories for ",
          airport.name
        ] }),
        /* @__PURE__ */ jsx9("p", { className: "mt-1.5 text-sm sm:text-base text-[#506072] max-w-[68ch]", children: "GO CAB UK operates its own fleet with our own drivers for direct airport transfers. Choose your vehicle below to pre-fill your quote enquiry above." }),
        /* @__PURE__ */ jsx9("div", { className: "mt-6", children: /* @__PURE__ */ jsx9(
          FleetGrid,
          {
            onSelectVehicle: (vehicleId) => jumpToBooking({ vehicle: vehicleId })
          }
        ) }),
        /* @__PURE__ */ jsxs7("p", { className: "mt-4 text-sm text-[#506072]", children: [
          /* @__PURE__ */ jsx9(
            Link,
            {
              to: "/our-fleet",
              className: "font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
              children: "Choose Your Vehicle"
            }
          ),
          " ",
          "on our UK fleet page,",
          " ",
          /* @__PURE__ */ jsx9(
            Link,
            {
              to: `/book?pickup=${encodeURIComponent(`${airport.name} (${airport.iata})`)}`,
              className: "font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
              children: "Book Your Airport Transfer"
            }
          ),
          " ",
          "for a written quotation, or",
          " ",
          /* @__PURE__ */ jsx9(
            Link,
            {
              to: "/contact-us",
              className: "font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
              children: "Contact GO CAB UK"
            }
          ),
          " ",
          "directly."
        ] }),
        relatedServices.length > 0 && /* @__PURE__ */ jsxs7("p", { className: "mt-2 text-sm text-[#506072]", children: [
          "Relevant services:",
          " ",
          relatedServices.map((s, i) => /* @__PURE__ */ jsxs7("span", { children: [
            i > 0 && " \xB7 ",
            /* @__PURE__ */ jsx9(
              Link,
              {
                to: `/services/${s.slug}`,
                className: "font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
                children: s.title
              }
            )
          ] }, s.slug))
        ] })
      ] }),
      /* @__PURE__ */ jsxs7("section", { className: "max-w-4xl", children: [
        /* @__PURE__ */ jsxs7("h2", { className: "text-2xl font-bold tracking-tight text-[#10243A]", children: [
          airport.name,
          " Transfer FAQs"
        ] }),
        /* @__PURE__ */ jsx9("div", { className: "mt-5", children: /* @__PURE__ */ jsx9(FaqAccordion, { items: airport.faqs, idPrefix: airport.slug }) })
      ] }),
      officialReferences.length > 0 && /* @__PURE__ */ jsxs7("section", { className: "max-w-4xl border-t border-[#DCE3EA] pt-8", children: [
        /* @__PURE__ */ jsxs7("h2", { className: "text-lg font-semibold text-[#10243A]", children: [
          "Official ",
          airport.name,
          " Information"
        ] }),
        /* @__PURE__ */ jsx9("p", { className: "mt-1.5 text-sm text-[#506072]", children: "Check live flight updates, terminal maps, and official drop-off or parking charges directly with the airport before travelling." }),
        /* @__PURE__ */ jsx9("ul", { className: "mt-4 space-y-2.5 text-sm", children: officialReferences.map((ref) => /* @__PURE__ */ jsxs7("li", { className: "leading-relaxed", children: [
          /* @__PURE__ */ jsxs7(
            "a",
            {
              href: ref.url,
              target: "_blank",
              rel: "noopener noreferrer",
              className: "inline-flex items-center gap-1.5 font-semibold text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
              children: [
                /* @__PURE__ */ jsx9("span", { children: ref.label }),
                /* @__PURE__ */ jsx9(ExternalLink, { className: "h-3.5 w-3.5 shrink-0", "aria-hidden": "true" })
              ]
            }
          ),
          /* @__PURE__ */ jsxs7("span", { className: "text-[#506072]", children: [
            " \u2014 ",
            ref.description
          ] })
        ] }, ref.url)) })
      ] }),
      /* @__PURE__ */ jsxs7("section", { className: "border-t border-[#DCE3EA] pt-8", children: [
        /* @__PURE__ */ jsx9("h2", { className: "text-lg font-semibold text-[#10243A]", children: "Other UK Airport Transfer Guides" }),
        /* @__PURE__ */ jsxs7("p", { className: "mt-1.5 text-sm text-[#506072] max-w-[68ch]", children: [
          "Our own fleet. Our own drivers. Direct airport transfers across the UK, with",
          " ",
          /* @__PURE__ */ jsx9(
            Link,
            {
              to: "/heathrow-airport-transfers/",
              className: "font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
              children: "Heathrow Airport transfers"
            }
          ),
          " ",
          "as our primary focus."
        ] }),
        /* @__PURE__ */ jsx9("ul", { className: "mt-4 grid grid-cols-1 gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2 lg:grid-cols-3", children: otherAirports.map((a) => /* @__PURE__ */ jsx9("li", { children: /* @__PURE__ */ jsxs7(
          Link,
          {
            to: a.routePath,
            className: "text-[#506072] hover:text-[#0F7E69] underline-offset-4 hover:underline",
            children: [
              a.name,
              " Transfers (",
              a.iata,
              ")"
            ]
          }
        ) }, a.slug)) })
      ] })
    ] })
  ] });
}

// src/pages/AirportHubPage.tsx
import { useState as useState6 } from "react";
import { ArrowRight as ArrowRight2 } from "lucide-react";
import { Fragment as Fragment4, jsx as jsx10, jsxs as jsxs8 } from "react/jsx-runtime";
var REGIONS = [
  "All Regions",
  "London & South East",
  "Midlands & North",
  "South West & Wales",
  "Scotland"
];
function AirportHubPage() {
  const [selectedRegion, setSelectedRegion] = useState6("All Regions");
  const filtered = selectedRegion === "All Regions" ? AIRPORTS : AIRPORTS.filter((a) => a.region === selectedRegion);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Airport Transfers", path: "/airport-transfers" }
      ])
    ]
  };
  return /* @__PURE__ */ jsxs8(Fragment4, { children: [
    /* @__PURE__ */ jsx10(
      SeoHead,
      {
        title: "UK Airport Transfers Directory \u2013 10 Major Airports | GO CAB UK",
        description: "Pickup, drop-off, and road guides for Heathrow, Gatwick, Luton, Stansted, London City, Manchester, Birmingham, Bristol, Edinburgh, and Glasgow.",
        canonicalPath: "/airport-transfers",
        jsonLd
      }
    ),
    /* @__PURE__ */ jsxs8("div", { className: "mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14", children: [
      /* @__PURE__ */ jsx10(Breadcrumbs, { items: [{ label: "Home", to: "/" }, { label: "Airport Transfers" }] }),
      /* @__PURE__ */ jsx10("h1", { className: "text-3xl sm:text-4xl font-bold tracking-tight text-[#10243A]", children: "UK Airport Transfers" }),
      /* @__PURE__ */ jsx10("p", { className: "mt-3 max-w-[68ch] text-base leading-relaxed text-[#506072]", children: "Select your airport below for terminal pickup arrangements, drop-off details, road corridors, and a pre-filled quotation enquiry form. Availability across our own fleet is confirmed individually on every enquiry." }),
      /* @__PURE__ */ jsxs8("p", { className: "mt-2 text-sm text-[#506072]", children: [
        "New to pre-booked transfers? Read",
        " ",
        /* @__PURE__ */ jsx10(
          Link,
          {
            to: "/services/airport-transfers",
            className: "font-semibold text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
            children: "how our airport transfer booking process works"
          }
        ),
        "."
      ] }),
      /* @__PURE__ */ jsx10(
        "div",
        {
          className: "mt-7 flex flex-wrap gap-1 rounded-md bg-[#F3F6F8] p-1 w-fit",
          role: "group",
          "aria-label": "Filter airports by UK region",
          children: REGIONS.map((region) => /* @__PURE__ */ jsx10(
            "button",
            {
              type: "button",
              onClick: () => setSelectedRegion(region),
              className: `rounded px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${selectedRegion === region ? "bg-white text-[#10243A] font-semibold shadow-sm" : "text-[#506072] hover:text-[#10243A]"}`,
              "aria-pressed": selectedRegion === region,
              children: region
            },
            region
          ))
        }
      ),
      /* @__PURE__ */ jsx10("div", { className: "mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3", children: filtered.map((airport) => /* @__PURE__ */ jsxs8(
        "article",
        {
          className: "flex flex-col rounded-lg border border-[#DCE3EA] bg-white p-5",
          children: [
            /* @__PURE__ */ jsxs8("p", { className: "text-xs font-medium text-[#506072] tabular-nums", children: [
              airport.iata,
              " \xB7 ",
              airport.region
            ] }),
            /* @__PURE__ */ jsx10("h2", { className: "mt-1.5 text-xl font-semibold text-[#10243A]", children: /* @__PURE__ */ jsx10(
              Link,
              {
                to: airport.routePath,
                className: "hover:text-[#0F7E69]",
                children: airport.name
              }
            ) }),
            /* @__PURE__ */ jsx10("p", { className: "mt-2.5 text-sm leading-relaxed text-[#506072]", children: airport.cardExcerpt }),
            /* @__PURE__ */ jsxs8("div", { className: "mt-auto pt-5 flex items-center justify-between gap-3", children: [
              /* @__PURE__ */ jsxs8(
                Link,
                {
                  to: airport.routePath,
                  className: "inline-flex items-center gap-1 text-sm font-semibold text-[#0F7E69] hover:text-[#10243A]",
                  children: [
                    "View guide ",
                    /* @__PURE__ */ jsx10(ArrowRight2, { className: "h-4 w-4", "aria-hidden": "true" })
                  ]
                }
              ),
              /* @__PURE__ */ jsx10(
                Link,
                {
                  to: `/book?pickup=${encodeURIComponent(`${airport.name} (${airport.iata})`)}`,
                  className: "text-sm font-medium text-[#10243A] hover:text-[#0F7E69] underline underline-offset-4",
                  children: "Request quote"
                }
              )
            ] })
          ]
        },
        airport.slug
      )) }),
      /* @__PURE__ */ jsxs8("section", { className: "mt-14 border-t border-[#DCE3EA] pt-10", children: [
        /* @__PURE__ */ jsx10("h2", { className: "text-2xl font-bold text-[#10243A]", children: "Featured Airport Routes" }),
        /* @__PURE__ */ jsx10("div", { className: "mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3", children: ROUTES.map((route) => /* @__PURE__ */ jsxs8(
          Link,
          {
            to: `/routes/${route.slug}`,
            className: "rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] p-4 hover:border-[#16A58A] transition-colors",
            children: [
              /* @__PURE__ */ jsxs8("p", { className: "text-base font-semibold text-[#10243A]", children: [
                route.from,
                " to ",
                route.to
              ] }),
              /* @__PURE__ */ jsxs8("p", { className: "mt-1 text-xs text-[#506072]", children: [
                route.approximateDistance,
                " \xB7 ",
                route.roadCorridor
              ] })
            ]
          },
          route.slug
        )) })
      ] })
    ] })
  ] });
}

// src/pages/BookPage.tsx
import { useEffect as useEffect5, useState as useState7 } from "react";
import { Fragment as Fragment5, jsx as jsx11, jsxs as jsxs9 } from "react/jsx-runtime";
var ALLOWED_VEHICLES = [
  "saloon",
  "estate",
  "mpv-6",
  "mpv-7",
  "mpv-8",
  "recommend"
];
function BookPage() {
  const { search } = useRouter();
  const [pickup, setPickup] = useState7("");
  const [destination, setDestination] = useState7("");
  const [initialVehicle, setInitialVehicle] = useState7("recommend");
  useEffect5(() => {
    const params = new URLSearchParams(search);
    const nextPickup = params.get("pickup") ?? "";
    const nextDestination = params.get("destination") ?? "";
    const rawVehicle = params.get("vehicle");
    if (nextPickup) setPickup(nextPickup);
    if (nextDestination) setDestination(nextDestination);
    if (ALLOWED_VEHICLES.includes(rawVehicle)) setInitialVehicle(rawVehicle);
  }, [search]);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Book Now", path: "/book" }
      ])
    ]
  };
  return /* @__PURE__ */ jsxs9(Fragment5, { children: [
    /* @__PURE__ */ jsx11(
      SeoHead,
      {
        title: "Book a Taxi or Airport Transfer Quote | GO CAB UK",
        description: "Enter your UK journey details, luggage, and preferred vehicle to request a manual fixed-fare private hire quotation from GO CAB UK. No payment taken on enquiry.",
        canonicalPath: "/book",
        jsonLd
      }
    ),
    /* @__PURE__ */ jsxs9("div", { className: "mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14", children: [
      /* @__PURE__ */ jsx11(Breadcrumbs, { items: [{ label: "Home", to: "/" }, { label: "Book Now" }] }),
      /* @__PURE__ */ jsx11("h1", { className: "text-3xl sm:text-4xl font-bold tracking-tight text-[#10243A]", children: "Request a Booking Quote" }),
      /* @__PURE__ */ jsx11("p", { className: "mt-3 max-w-[65ch] text-base leading-relaxed text-[#506072]", children: "Submit your journey details below. Our team reviews enquiries manually to check availability across our own fleet and send your written fixed-fare quotation. No payment is collected at this stage." }),
      /* @__PURE__ */ jsx11("div", { className: "mt-8", children: /* @__PURE__ */ jsx11(
        BookingForm,
        {
          id: "standalone-booking-form",
          heading: "Journey & Passenger Details",
          initialPickup: pickup,
          initialDestination: destination,
          initialVehicle
        }
      ) })
    ] })
  ] });
}

// src/pages/ContactPage.tsx
import { useEffect as useEffect6, useRef as useRef2, useState as useState8 } from "react";
import { AlertCircle as AlertCircle2, CheckCircle2 as CheckCircle22 } from "lucide-react";
import { Fragment as Fragment6, jsx as jsx12, jsxs as jsxs10 } from "react/jsx-runtime";
function ContactPage() {
  const { search } = useRouter();
  const submitLockRef = useRef2(false);
  const [enquiryType, setEnquiryType] = useState8("general");
  useEffect6(() => {
    const rawType = new URLSearchParams(search).get("type");
    if (rawType === "corporate" || rawType === "feedback") {
      setEnquiryType(rawType);
    } else if (rawType === "general") {
      setEnquiryType("general");
    }
  }, [search]);
  const [name, setName] = useState8("");
  const [email, setEmail] = useState8("");
  const [phone, setPhone] = useState8("");
  const [organisation, setOrganisation] = useState8("");
  const [message, setMessage] = useState8("");
  const [website, setWebsite] = useState8("");
  const [fieldErrors, setFieldErrors] = useState8({});
  const [error, setError] = useState8("");
  const [submitting, setSubmitting] = useState8(false);
  const [submittedRef, setSubmittedRef] = useState8("");
  const clearFieldError = (field) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: void 0 }));
    }
  };
  const validate = () => {
    const next = {};
    if (name.trim().length < 2) {
      next.name = "Please enter your full name.";
    } else if (name.trim().length > 120) {
      next.name = "Name must be 120 characters or fewer.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (phone.trim() !== "") {
      const digits = phone.replace(/\D/g, "");
      if (digits.length < 7 || digits.length > 15) {
        next.phone = "Please enter a valid phone number (7\u201315 digits) or leave this blank.";
      }
    }
    if (organisation.trim().length > 150) {
      next.organisation = "Organisation name must be 150 characters or fewer.";
    }
    if (message.trim().length < 10) {
      next.message = "Please include a brief message (at least 10 characters).";
    } else if (message.trim().length > 3e3) {
      next.message = "Message must be 3,000 characters or fewer.";
    }
    return next;
  };
  const focusFirstError = (errs) => {
    const map = {
      name: "contact-name",
      email: "contact-email",
      phone: "contact-phone",
      organisation: "contact-org",
      message: "contact-message"
    };
    const firstKey = Object.keys(errs)[0];
    if (firstKey && map[firstKey]) {
      document.getElementById(map[firstKey])?.focus();
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current) return;
    setError("");
    const errs = validate();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      focusFirstError(errs);
      return;
    }
    submitLockRef.current = true;
    setSubmitting(true);
    try {
      const result = await submitContactEnquiry({
        enquiryType,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || void 0,
        organisation: organisation.trim() || void 0,
        message: message.trim(),
        website
      });
      setSubmittedRef(result.reference);
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length > 0) {
        setFieldErrors(err.fields);
        focusFirstError(err.fields);
        setError(err.message);
      } else {
        setError(
          err instanceof Error ? err.message : "Could not submit your message right now. Please try again shortly."
        );
      }
    } finally {
      setSubmitting(false);
      submitLockRef.current = false;
    }
  };
  const handleReset = () => {
    setSubmittedRef("");
    setName("");
    setEmail("");
    setPhone("");
    setOrganisation("");
    setMessage("");
    setFieldErrors({});
    setError("");
  };
  const getInputClass = (hasError) => `mt-1.5 block w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-[#202B38] focus:outline-none focus:ring-2 ${hasError ? "border-[#B42318] focus:border-[#B42318] focus:ring-[#B42318]/20" : "border-[#DCE3EA] focus:border-[#0F7E69] focus:ring-[#16A58A]/25"}`;
  return /* @__PURE__ */ jsxs10(Fragment6, { children: [
    /* @__PURE__ */ jsx12(
      SeoHead,
      {
        title: "Contact Us \u2013 Direct Enquiries & Quotes | GO CAB UK",
        description: "Contact GO CAB UK directly with general questions, airport transfer enquiries, corporate travel requests, or passenger feedback.",
        canonicalPath: "/contact-us",
        jsonLd: {
          "@context": "https://schema.org",
          "@graph": [
            buildBreadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Contact Us", path: "/contact-us" }
            ])
          ]
        }
      }
    ),
    /* @__PURE__ */ jsxs10("div", { className: "mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14", children: [
      /* @__PURE__ */ jsx12(Breadcrumbs, { items: [{ label: "Home", to: "/" }, { label: "Contact Us" }] }),
      /* @__PURE__ */ jsx12("h1", { className: "text-3xl sm:text-4xl font-bold tracking-tight text-[#10243A]", children: "Contact GO CAB UK" }),
      /* @__PURE__ */ jsx12("p", { className: "mt-3 max-w-[65ch] text-base leading-relaxed text-[#506072]", children: "Send a general message, airport transfer question, corporate travel enquiry, or genuine customer feedback directly to our team." }),
      /* @__PURE__ */ jsxs10("div", { className: "mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12", children: [
        /* @__PURE__ */ jsx12("div", { className: "lg:col-span-5 space-y-6", children: /* @__PURE__ */ jsxs10("div", { className: "rounded-lg bg-[#F3F6F8] p-6 space-y-4 text-sm", children: [
          /* @__PURE__ */ jsx12("h2", { className: "text-lg font-semibold text-[#10243A]", children: "Contact Details (Pre-Launch Placeholders)" }),
          /* @__PURE__ */ jsxs10("div", { children: [
            /* @__PURE__ */ jsx12("p", { className: "font-medium text-[#10243A]", children: "Booking & General Email" }),
            /* @__PURE__ */ jsx12(
              "a",
              {
                href: `mailto:${SITE_CONFIG.contactPlaceholders.email}`,
                className: "text-[#0F7E69] hover:underline",
                children: SITE_CONFIG.contactPlaceholders.email
              }
            )
          ] }),
          /* @__PURE__ */ jsxs10("div", { children: [
            /* @__PURE__ */ jsx12("p", { className: "font-medium text-[#10243A]", children: "Corporate Enquiries" }),
            /* @__PURE__ */ jsx12(
              "a",
              {
                href: `mailto:${SITE_CONFIG.contactPlaceholders.corporateEmail}`,
                className: "text-[#0F7E69] hover:underline",
                children: SITE_CONFIG.contactPlaceholders.corporateEmail
              }
            )
          ] }),
          /* @__PURE__ */ jsxs10("div", { className: "border-t border-[#DCE3EA] pt-4 text-xs text-[#506072] space-y-1.5", children: [
            /* @__PURE__ */ jsx12("p", { children: SITE_CONFIG.contactPlaceholders.phoneNotice }),
            /* @__PURE__ */ jsx12("p", { children: SITE_CONFIG.contactPlaceholders.addressNotice }),
            /* @__PURE__ */ jsx12("p", { children: SITE_CONFIG.contactPlaceholders.hoursNotice })
          ] })
        ] }) }),
        /* @__PURE__ */ jsx12("div", { className: "lg:col-span-7", children: submittedRef ? /* @__PURE__ */ jsx12(
          "div",
          {
            role: "status",
            "aria-live": "polite",
            className: "rounded-lg border border-[#DCE3EA] bg-white p-6 sm:p-8",
            children: /* @__PURE__ */ jsxs10("div", { className: "flex items-start gap-3", children: [
              /* @__PURE__ */ jsx12(CheckCircle22, { className: "h-6 w-6 text-[#0F7E69] shrink-0", "aria-hidden": "true" }),
              /* @__PURE__ */ jsxs10("div", { children: [
                /* @__PURE__ */ jsx12("h2", { className: "text-xl font-semibold text-[#10243A]", children: "Message Received" }),
                /* @__PURE__ */ jsxs10("p", { className: "mt-2 text-sm text-[#506072]", children: [
                  "Your enquiry has been saved with reference",
                  " ",
                  /* @__PURE__ */ jsx12("strong", { className: "text-[#10243A] tabular-nums", children: submittedRef }),
                  ". Our team will review your message and respond directly."
                ] }),
                /* @__PURE__ */ jsx12(
                  "button",
                  {
                    type: "button",
                    onClick: handleReset,
                    className: "mt-5 rounded-md bg-[#10243A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1A3654]",
                    children: "Send another message"
                  }
                )
              ] })
            ] })
          }
        ) : /* @__PURE__ */ jsxs10(
          "form",
          {
            onSubmit: handleSubmit,
            noValidate: true,
            className: "rounded-lg border border-[#DCE3EA] bg-white p-6 space-y-4",
            children: [
              /* @__PURE__ */ jsxs10("div", { className: "hidden", "aria-hidden": "true", children: [
                /* @__PURE__ */ jsx12("label", { htmlFor: "contact-website", children: "Leave blank" }),
                /* @__PURE__ */ jsx12(
                  "input",
                  {
                    id: "contact-website",
                    type: "text",
                    tabIndex: -1,
                    autoComplete: "off",
                    value: website,
                    onChange: (e) => setWebsite(e.target.value)
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs10("div", { children: [
                /* @__PURE__ */ jsx12("label", { htmlFor: "contact-type", className: "block text-sm font-medium text-[#10243A]", children: "Enquiry type" }),
                /* @__PURE__ */ jsxs10(
                  "select",
                  {
                    id: "contact-type",
                    value: enquiryType,
                    onChange: (e) => setEnquiryType(e.target.value),
                    className: getInputClass(false),
                    children: [
                      /* @__PURE__ */ jsx12("option", { value: "general", children: "General enquiry" }),
                      /* @__PURE__ */ jsx12("option", { value: "corporate", children: "Corporate travel" }),
                      /* @__PURE__ */ jsx12("option", { value: "feedback", children: "Customer feedback" })
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs10("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2", children: [
                /* @__PURE__ */ jsxs10("div", { children: [
                  /* @__PURE__ */ jsx12("label", { htmlFor: "contact-name", className: "block text-sm font-medium text-[#10243A]", children: "Full name *" }),
                  /* @__PURE__ */ jsx12(
                    "input",
                    {
                      id: "contact-name",
                      type: "text",
                      required: true,
                      maxLength: 120,
                      autoComplete: "name",
                      value: name,
                      onChange: (e) => {
                        setName(e.target.value);
                        clearFieldError("name");
                      },
                      "aria-invalid": !!fieldErrors.name,
                      "aria-describedby": fieldErrors.name ? "contact-name-err" : void 0,
                      className: getInputClass(!!fieldErrors.name)
                    }
                  ),
                  fieldErrors.name && /* @__PURE__ */ jsx12("p", { id: "contact-name-err", role: "alert", className: "mt-1 text-xs font-medium text-[#B42318]", children: fieldErrors.name })
                ] }),
                /* @__PURE__ */ jsxs10("div", { children: [
                  /* @__PURE__ */ jsx12("label", { htmlFor: "contact-email", className: "block text-sm font-medium text-[#10243A]", children: "Email address *" }),
                  /* @__PURE__ */ jsx12(
                    "input",
                    {
                      id: "contact-email",
                      type: "email",
                      required: true,
                      maxLength: 191,
                      autoComplete: "email",
                      value: email,
                      onChange: (e) => {
                        setEmail(e.target.value);
                        clearFieldError("email");
                      },
                      "aria-invalid": !!fieldErrors.email,
                      "aria-describedby": fieldErrors.email ? "contact-email-err" : void 0,
                      className: getInputClass(!!fieldErrors.email)
                    }
                  ),
                  fieldErrors.email && /* @__PURE__ */ jsx12("p", { id: "contact-email-err", role: "alert", className: "mt-1 text-xs font-medium text-[#B42318]", children: fieldErrors.email })
                ] })
              ] }),
              /* @__PURE__ */ jsxs10("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2", children: [
                /* @__PURE__ */ jsxs10("div", { children: [
                  /* @__PURE__ */ jsx12("label", { htmlFor: "contact-phone", className: "block text-sm font-medium text-[#10243A]", children: "Phone number (optional)" }),
                  /* @__PURE__ */ jsx12(
                    "input",
                    {
                      id: "contact-phone",
                      type: "tel",
                      maxLength: 40,
                      autoComplete: "tel",
                      value: phone,
                      onChange: (e) => {
                        setPhone(e.target.value);
                        clearFieldError("phone");
                      },
                      "aria-invalid": !!fieldErrors.phone,
                      "aria-describedby": fieldErrors.phone ? "contact-phone-err" : void 0,
                      className: getInputClass(!!fieldErrors.phone)
                    }
                  ),
                  fieldErrors.phone && /* @__PURE__ */ jsx12("p", { id: "contact-phone-err", role: "alert", className: "mt-1 text-xs font-medium text-[#B42318]", children: fieldErrors.phone })
                ] }),
                /* @__PURE__ */ jsxs10("div", { children: [
                  /* @__PURE__ */ jsx12("label", { htmlFor: "contact-org", className: "block text-sm font-medium text-[#10243A]", children: "Company / organisation (optional)" }),
                  /* @__PURE__ */ jsx12(
                    "input",
                    {
                      id: "contact-org",
                      type: "text",
                      maxLength: 150,
                      autoComplete: "organization",
                      value: organisation,
                      onChange: (e) => {
                        setOrganisation(e.target.value);
                        clearFieldError("organisation");
                      },
                      "aria-invalid": !!fieldErrors.organisation,
                      "aria-describedby": fieldErrors.organisation ? "contact-org-err" : void 0,
                      className: getInputClass(!!fieldErrors.organisation)
                    }
                  ),
                  fieldErrors.organisation && /* @__PURE__ */ jsx12("p", { id: "contact-org-err", role: "alert", className: "mt-1 text-xs font-medium text-[#B42318]", children: fieldErrors.organisation })
                ] })
              ] }),
              /* @__PURE__ */ jsxs10("div", { children: [
                /* @__PURE__ */ jsx12("label", { htmlFor: "contact-message", className: "block text-sm font-medium text-[#10243A]", children: "Message *" }),
                /* @__PURE__ */ jsx12(
                  "textarea",
                  {
                    id: "contact-message",
                    rows: 5,
                    required: true,
                    maxLength: 3e3,
                    value: message,
                    onChange: (e) => {
                      setMessage(e.target.value);
                      clearFieldError("message");
                    },
                    "aria-invalid": !!fieldErrors.message,
                    "aria-describedby": fieldErrors.message ? "contact-message-err" : void 0,
                    className: getInputClass(!!fieldErrors.message)
                  }
                ),
                fieldErrors.message && /* @__PURE__ */ jsx12("p", { id: "contact-message-err", role: "alert", className: "mt-1 text-xs font-medium text-[#B42318]", children: fieldErrors.message })
              ] }),
              error && /* @__PURE__ */ jsxs10(
                "div",
                {
                  role: "alert",
                  className: "flex items-center gap-2 rounded-md border border-[#F2C6C2] bg-[#FEF3F2] px-3.5 py-2.5 text-sm text-[#B42318]",
                  children: [
                    /* @__PURE__ */ jsx12(AlertCircle2, { className: "h-4 w-4 shrink-0", "aria-hidden": "true" }),
                    /* @__PURE__ */ jsx12("span", { children: error })
                  ]
                }
              ),
              /* @__PURE__ */ jsx12(
                "button",
                {
                  type: "submit",
                  disabled: submitting,
                  className: "rounded-md bg-[#0F7E69] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0C6957] disabled:opacity-60 transition-colors",
                  children: submitting ? "Sending message\u2026" : "Send Message"
                }
              )
            ]
          }
        ) })
      ] })
    ] })
  ] });
}

// src/pages/CorporateTravelPage.tsx
import { Check } from "lucide-react";
import { Fragment as Fragment7, jsx as jsx13, jsxs as jsxs11 } from "react/jsx-runtime";
function CorporateTravelPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: "Corporate Travel & Business Transfers",
        description: "Practical, budget-conscious corporate private hire and airport transfer enquiries across the UK.",
        url: `${SITE_CONFIG.domain}/corporate-travel`,
        provider: buildOrganizationSchema(),
        areaServed: { "@type": "Country", name: "United Kingdom" }
      },
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Corporate Travel", path: "/corporate-travel" }
      ])
    ]
  };
  return /* @__PURE__ */ jsxs11(Fragment7, { children: [
    /* @__PURE__ */ jsx13(
      SeoHead,
      {
        title: "Corporate Travel & Business Airport Transfers | GO CAB UK",
        description: "Practical, budget-conscious corporate private hire and airport transfer enquiries across the UK. Request quotes for staff travel, conferences, and client pickups.",
        canonicalPath: "/corporate-travel",
        jsonLd
      }
    ),
    /* @__PURE__ */ jsx13("section", { className: "bg-[#F3F6F8] border-b border-[#DCE3EA]", children: /* @__PURE__ */ jsxs11("div", { className: "mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8", children: [
      /* @__PURE__ */ jsx13(Breadcrumbs, { items: [{ label: "Home", to: "/" }, { label: "Corporate Travel" }] }),
      /* @__PURE__ */ jsx13("h1", { className: "text-3xl sm:text-4xl font-bold tracking-tight text-[#10243A]", children: "Corporate Travel & Business Transfers" }),
      /* @__PURE__ */ jsx13("p", { className: "mt-4 max-w-[68ch] text-base leading-relaxed text-[#506072]", children: "GO CAB UK focuses on reliable, fairly priced private hire journeys for small and medium businesses, office managers, universities, and visiting teams \u2014 without luxury chauffeur mark-ups." })
    ] }) }),
    /* @__PURE__ */ jsx13("div", { className: "mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8", children: /* @__PURE__ */ jsxs11("div", { className: "grid grid-cols-1 gap-10 lg:grid-cols-12", children: [
      /* @__PURE__ */ jsxs11("div", { className: "lg:col-span-6 space-y-8", children: [
        /* @__PURE__ */ jsxs11("section", { children: [
          /* @__PURE__ */ jsx13("h2", { className: "text-xl font-semibold text-[#10243A]", children: "Built for Practical Business Travel" }),
          /* @__PURE__ */ jsx13("ul", { className: "mt-4 space-y-3 text-[15px] text-[#202B38]", children: [
            "Written fixed-fare quotations supplied before confirming any journey",
            "Receipts and clear booking references issued for expense tracking",
            "Saloon, Estate, and MPV 6\u20138 seater vehicles for solo travellers or project teams",
            "Airport arrival pickups and intercity trips operated directly with our own fleet",
            "Direct email coordination for multi-stop schedules and conference logistics"
          ].map((point) => /* @__PURE__ */ jsxs11("li", { className: "flex items-start gap-2.5", children: [
            /* @__PURE__ */ jsx13(Check, { className: "h-4 w-4 shrink-0 text-[#0F7E69] mt-1", "aria-hidden": "true" }),
            /* @__PURE__ */ jsx13("span", { children: point })
          ] }, point)) })
        ] }),
        /* @__PURE__ */ jsxs11("section", { className: "rounded-lg border border-[#DCE3EA] bg-white p-6", children: [
          /* @__PURE__ */ jsx13("h2", { className: "text-lg font-semibold text-[#10243A]", children: "Business Account Enquiries" }),
          /* @__PURE__ */ jsx13("p", { className: "mt-2 text-sm leading-relaxed text-[#506072]", children: "If your organisation arranges regular staff airport transfers or visiting-guest pickups, let us know your primary postcodes and expected travel frequency so our team can confirm availability across our own fleet." }),
          /* @__PURE__ */ jsxs11("p", { className: "mt-3 text-sm text-[#506072]", children: [
            "Corporate desk placeholder:",
            " ",
            /* @__PURE__ */ jsx13(
              "a",
              {
                href: `mailto:${SITE_CONFIG.contactPlaceholders.corporateEmail}`,
                className: "font-semibold text-[#0F7E69] underline underline-offset-4",
                children: SITE_CONFIG.contactPlaceholders.corporateEmail
              }
            )
          ] }),
          /* @__PURE__ */ jsx13("div", { className: "mt-4", children: /* @__PURE__ */ jsx13(
            Link,
            {
              to: "/contact-us?type=corporate",
              className: "inline-flex items-center rounded-md bg-[#10243A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1A3654] transition-colors",
              children: "Discuss a business enquiry"
            }
          ) })
        ] })
      ] }),
      /* @__PURE__ */ jsx13("div", { className: "lg:col-span-6", children: /* @__PURE__ */ jsx13(
        BookingForm,
        {
          id: "corporate-booking-form",
          heading: "Request a Business Journey Quote",
          compact: true
        }
      ) })
    ] }) })
  ] });
}

// src/pages/DestinationDetailPage.tsx
import { ExternalLink as ExternalLink2 } from "lucide-react";
import { Fragment as Fragment8, jsx as jsx14, jsxs as jsxs12 } from "react/jsx-runtime";
function DestinationDetailPage({
  destination
}) {
  const nearbyAirports = AIRPORTS.filter((a) => destination.nearbyAirportSlugs.includes(a.slug));
  const explicitRouteSlugs = new Set(destination.relatedRouteSlugs ?? []);
  const relatedRoutes = ROUTES.filter(
    (r) => r.relatedDestinationSlugs?.includes(destination.slug) || explicitRouteSlugs.has(r.slug)
  );
  const relatedServices = (destination.relatedServiceSlugs ?? []).map((slug) => SERVICES.find((s) => s.slug === slug)).filter((s) => Boolean(s));
  const hasGuideSections = Boolean(destination.guideSections && destination.guideSections.length > 0);
  const canonicalPath = `/destinations/${destination.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: destination.h1,
        description: destination.metaDescription,
        url: `${SITE_CONFIG.domain}${canonicalPath}`,
        provider: buildOrganizationSchema(),
        areaServed: { "@type": "City", name: destination.city }
      },
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Destinations", path: "/destinations" },
        { name: destination.city, path: canonicalPath }
      ]),
      ...destination.faqs.length > 0 ? [
        {
          "@type": "FAQPage",
          mainEntity: destination.faqs.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer }
          }))
        }
      ] : []
    ]
  };
  return /* @__PURE__ */ jsxs12(Fragment8, { children: [
    /* @__PURE__ */ jsx14(
      SeoHead,
      {
        title: destination.seoTitle,
        description: destination.metaDescription,
        canonicalPath,
        jsonLd
      }
    ),
    /* @__PURE__ */ jsx14("section", { className: "bg-[#F3F6F8] border-b border-[#DCE3EA]", children: /* @__PURE__ */ jsxs12("div", { className: "mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8", children: [
      /* @__PURE__ */ jsx14(
        Breadcrumbs,
        {
          items: [
            { label: "Home", to: "/" },
            { label: "Destinations", to: "/destinations" },
            { label: destination.city }
          ]
        }
      ),
      /* @__PURE__ */ jsx14("p", { className: "text-sm font-semibold text-[#0F7E69]", children: destination.region }),
      /* @__PURE__ */ jsx14("h1", { className: "mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#10243A]", children: destination.h1 }),
      /* @__PURE__ */ jsx14("p", { className: "mt-4 max-w-[68ch] text-base leading-relaxed text-[#506072]", children: destination.intro })
    ] }) }),
    /* @__PURE__ */ jsxs12("div", { className: "mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8", children: [
      /* @__PURE__ */ jsxs12("div", { className: "grid grid-cols-1 gap-10 lg:grid-cols-12", children: [
        /* @__PURE__ */ jsxs12("div", { className: "lg:col-span-6 space-y-8", children: [
          /* @__PURE__ */ jsxs12("section", { children: [
            /* @__PURE__ */ jsx14("h2", { className: "text-xl font-semibold text-[#10243A]", children: "Local Travel Notes" }),
            /* @__PURE__ */ jsx14("p", { className: "mt-2 text-[15px] leading-relaxed text-[#506072]", children: destination.travelContext })
          ] }),
          /* @__PURE__ */ jsxs12("section", { children: [
            /* @__PURE__ */ jsx14("h2", { className: "text-xl font-semibold text-[#10243A]", children: "Common Journeys" }),
            /* @__PURE__ */ jsx14("ul", { className: "mt-3 space-y-2 text-[15px] text-[#202B38] list-disc pl-5", children: destination.commonJourneyTypes.map((j) => /* @__PURE__ */ jsx14("li", { children: j }, j)) })
          ] }),
          /* @__PURE__ */ jsxs12("section", { children: [
            /* @__PURE__ */ jsx14("h2", { className: "text-xl font-semibold text-[#10243A]", children: "Nearby Airports" }),
            /* @__PURE__ */ jsx14("ul", { className: "mt-3 divide-y divide-[#DCE3EA] border-t border-b border-[#DCE3EA]", children: nearbyAirports.map((a) => /* @__PURE__ */ jsxs12("li", { className: "flex items-center justify-between py-3 text-sm", children: [
              /* @__PURE__ */ jsxs12(
                Link,
                {
                  to: a.routePath,
                  className: "font-semibold text-[#10243A] hover:text-[#0F7E69]",
                  children: [
                    a.name,
                    " (",
                    a.iata,
                    ")"
                  ]
                }
              ),
              /* @__PURE__ */ jsx14(
                Link,
                {
                  to: `/book?pickup=${encodeURIComponent(destination.city)}&destination=${encodeURIComponent(a.name)}`,
                  className: "text-xs font-semibold text-[#0F7E69] hover:text-[#10243A]",
                  children: "Request quote \u2192"
                }
              )
            ] }, a.slug)) })
          ] }),
          relatedRoutes.length > 0 && /* @__PURE__ */ jsxs12("section", { children: [
            /* @__PURE__ */ jsx14("h2", { className: "text-xl font-semibold text-[#10243A]", children: "Related Route Guides" }),
            /* @__PURE__ */ jsx14("ul", { className: "mt-3 divide-y divide-[#DCE3EA] border-t border-b border-[#DCE3EA]", children: relatedRoutes.map((route) => /* @__PURE__ */ jsxs12("li", { className: "flex items-center justify-between gap-3 py-3 text-sm", children: [
              /* @__PURE__ */ jsxs12(
                Link,
                {
                  to: `/routes/${route.slug}`,
                  className: "font-semibold text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
                  children: [
                    route.from,
                    " to ",
                    route.to
                  ]
                }
              ),
              /* @__PURE__ */ jsx14("span", { className: "text-xs text-[#506072]", children: route.approximateDistance })
            ] }, route.slug)) })
          ] }),
          !hasGuideSections && /* @__PURE__ */ jsxs12("section", { children: [
            /* @__PURE__ */ jsxs12("h2", { className: "text-xl font-semibold text-[#10243A]", children: [
              destination.city,
              " FAQs"
            ] }),
            /* @__PURE__ */ jsx14("div", { className: "mt-4", children: /* @__PURE__ */ jsx14(FaqAccordion, { items: destination.faqs, idPrefix: destination.slug }) })
          ] })
        ] }),
        /* @__PURE__ */ jsx14("div", { className: "lg:col-span-6", children: /* @__PURE__ */ jsx14(
          BookingForm,
          {
            id: `dest-form-${destination.slug}`,
            heading: `Request a Quote in ${destination.city}`,
            initialPickup: destination.city,
            compact: true
          }
        ) })
      ] }),
      hasGuideSections && /* @__PURE__ */ jsxs12("div", { className: "mt-12 max-w-4xl space-y-10 border-t border-[#DCE3EA] pt-10", children: [
        destination.guideSections.map((sec) => /* @__PURE__ */ jsxs12("section", { className: "space-y-3", children: [
          /* @__PURE__ */ jsx14("h2", { className: "text-2xl font-bold tracking-tight text-[#10243A]", children: sec.heading }),
          sec.paragraphs.map((p) => /* @__PURE__ */ jsx14("p", { className: "text-[15px] leading-relaxed text-[#506072]", children: p }, p.slice(0, 48))),
          sec.bullets && sec.bullets.length > 0 && /* @__PURE__ */ jsx14("ul", { className: "space-y-2 text-[15px] leading-relaxed text-[#506072] list-disc pl-5", children: sec.bullets.map((item) => /* @__PURE__ */ jsx14("li", { children: item }, item)) })
        ] }, sec.heading)),
        /* @__PURE__ */ jsxs12("section", { className: "rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] p-6 space-y-4", children: [
          /* @__PURE__ */ jsx14("h2", { className: "text-xl font-bold tracking-tight text-[#10243A]", children: "How to Request a Direct Written Quote" }),
          /* @__PURE__ */ jsx14("p", { className: "text-sm leading-relaxed text-[#506072]", children: "GO CAB UK operates its own fleet and drivers. Every journey enquiry is reviewed manually by our team\u2014there is no instant automated price or obligation when you submit a request." }),
          /* @__PURE__ */ jsxs12("ol", { className: "space-y-1.5 text-sm text-[#202B38] list-decimal pl-5", children: [
            /* @__PURE__ */ jsx14("li", { children: "Provide your pickup address, destination, travel date, and time." }),
            /* @__PURE__ */ jsx14("li", { children: "Select a suitable vehicle category for your passengers and luggage." }),
            /* @__PURE__ */ jsx14("li", { children: "Request a written quotation directly from GO CAB UK." }),
            /* @__PURE__ */ jsx14("li", { children: "Accept the quotation and receive your booking confirmation directly." })
          ] }),
          /* @__PURE__ */ jsxs12("div", { className: "flex flex-wrap items-center gap-3 pt-2", children: [
            /* @__PURE__ */ jsx14(
              Link,
              {
                to: `/book?pickup=${encodeURIComponent(destination.city)}`,
                className: "inline-flex items-center justify-center rounded-md bg-[#0F7E69] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#10243A] transition-colors",
                children: "Request a Journey Quote"
              }
            ),
            /* @__PURE__ */ jsx14(
              Link,
              {
                to: "/our-fleet",
                className: "inline-flex items-center justify-center rounded-md border border-[#10243A] bg-white px-4 py-2.5 text-sm font-semibold text-[#10243A] hover:bg-[#10243A] hover:text-white transition-colors",
                children: "Choose Your Vehicle"
              }
            ),
            /* @__PURE__ */ jsx14(
              Link,
              {
                to: "/contact-us",
                className: "inline-flex items-center justify-center text-sm font-semibold text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A] px-2 py-2",
                children: "Contact GO CAB UK"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxs12("section", { className: "space-y-3", children: [
          /* @__PURE__ */ jsx14("h2", { className: "text-xl font-semibold text-[#10243A]", children: "Helpful Transfer & Service Links" }),
          /* @__PURE__ */ jsxs12("div", { className: "flex flex-wrap gap-x-6 gap-y-2.5 text-sm", children: [
            !destination.nearbyAirportSlugs.includes("heathrow-airport") && /* @__PURE__ */ jsx14(
              Link,
              {
                to: "/heathrow-airport-transfers/",
                className: "font-semibold text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]",
                children: "Heathrow Airport (LHR) Transfers"
              }
            ),
            nearbyAirports.map((a) => /* @__PURE__ */ jsxs12(
              Link,
              {
                to: a.routePath,
                className: "font-semibold text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]",
                children: [
                  a.name,
                  " (",
                  a.iata,
                  ") Guide"
                ]
              },
              a.slug
            )),
            relatedServices.map((s) => /* @__PURE__ */ jsx14(
              Link,
              {
                to: `/services/${s.slug}`,
                className: "font-medium text-[#10243A] underline underline-offset-4 hover:text-[#0F7E69]",
                children: s.title
              },
              s.slug
            )),
            destination.includeCorporateLink && /* @__PURE__ */ jsx14(
              Link,
              {
                to: "/corporate-travel",
                className: "font-medium text-[#10243A] underline underline-offset-4 hover:text-[#0F7E69]",
                children: "Corporate Travel & Business Transfers"
              }
            ),
            /* @__PURE__ */ jsx14(
              Link,
              {
                to: "/our-fleet",
                className: "font-medium text-[#10243A] underline underline-offset-4 hover:text-[#0F7E69]",
                children: "Saloon, Estate & MPV Fleet"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxs12("section", { children: [
          /* @__PURE__ */ jsxs12("h2", { className: "text-xl font-semibold text-[#10243A]", children: [
            destination.city,
            " FAQs"
          ] }),
          /* @__PURE__ */ jsx14("div", { className: "mt-4", children: /* @__PURE__ */ jsx14(FaqAccordion, { items: destination.faqs, idPrefix: destination.slug }) })
        ] }),
        destination.officialReferences && destination.officialReferences.length > 0 && /* @__PURE__ */ jsxs12("section", { className: "border-t border-[#DCE3EA] pt-6", children: [
          /* @__PURE__ */ jsx14("h2", { className: "text-lg font-semibold text-[#10243A]", children: "Official Local Transport Information" }),
          /* @__PURE__ */ jsx14("ul", { className: "mt-3 space-y-2.5 text-sm", children: destination.officialReferences.map((ref) => /* @__PURE__ */ jsxs12("li", { className: "leading-relaxed", children: [
            /* @__PURE__ */ jsxs12(
              "a",
              {
                href: ref.url,
                target: "_blank",
                rel: "noopener noreferrer",
                className: "inline-flex items-center gap-1.5 font-semibold text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
                children: [
                  /* @__PURE__ */ jsx14("span", { children: ref.label }),
                  /* @__PURE__ */ jsx14(ExternalLink2, { className: "h-3.5 w-3.5 shrink-0", "aria-hidden": "true" })
                ]
              }
            ),
            /* @__PURE__ */ jsxs12("span", { className: "text-[#506072]", children: [
              " \u2014 ",
              ref.description
            ] })
          ] }, ref.url)) })
        ] })
      ] })
    ] })
  ] });
}

// src/pages/DestinationsHubPage.tsx
import { ArrowRight as ArrowRight3 } from "lucide-react";
import { Fragment as Fragment9, jsx as jsx15, jsxs as jsxs13 } from "react/jsx-runtime";
function DestinationsHubPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Destinations", path: "/destinations" }
      ])
    ]
  };
  return /* @__PURE__ */ jsxs13(Fragment9, { children: [
    /* @__PURE__ */ jsx15(
      SeoHead,
      {
        title: "UK Cities & Transfer Destinations | GO CAB UK",
        description: "Direct private hire taxi and airport transfer guides for London, Manchester, Birmingham, Liverpool, Leeds, Bristol, Oxford, Cambridge, Edinburgh, and Glasgow.",
        canonicalPath: "/destinations",
        jsonLd
      }
    ),
    /* @__PURE__ */ jsxs13("div", { className: "mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14", children: [
      /* @__PURE__ */ jsx15(Breadcrumbs, { items: [{ label: "Home", to: "/" }, { label: "Destinations" }] }),
      /* @__PURE__ */ jsx15("h1", { className: "text-3xl sm:text-4xl font-bold tracking-tight text-[#10243A]", children: "UK Destinations & Key Routes" }),
      /* @__PURE__ */ jsx15("p", { className: "mt-3 max-w-[68ch] text-base leading-relaxed text-[#506072]", children: "We keep our destination pages concise and genuinely helpful. Availability for individual postcodes is checked directly across our own fleet for every enquiry." }),
      /* @__PURE__ */ jsx15("div", { className: "mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3", children: DESTINATIONS.map((dest) => /* @__PURE__ */ jsxs13(
        "article",
        {
          className: "flex flex-col rounded-lg border border-[#DCE3EA] bg-white p-5",
          children: [
            /* @__PURE__ */ jsx15("p", { className: "text-xs font-medium text-[#506072]", children: dest.region }),
            /* @__PURE__ */ jsx15("h2", { className: "mt-1.5 text-xl font-semibold text-[#10243A]", children: /* @__PURE__ */ jsx15(Link, { to: `/destinations/${dest.slug}`, className: "hover:text-[#0F7E69]", children: dest.city }) }),
            /* @__PURE__ */ jsx15("p", { className: "mt-2.5 text-sm leading-relaxed text-[#506072]", children: dest.intro }),
            /* @__PURE__ */ jsx15("div", { className: "mt-auto pt-4", children: /* @__PURE__ */ jsxs13(
              Link,
              {
                to: `/destinations/${dest.slug}`,
                className: "inline-flex items-center gap-1 text-sm font-semibold text-[#0F7E69] hover:text-[#10243A]",
                children: [
                  "Explore ",
                  dest.city,
                  " ",
                  /* @__PURE__ */ jsx15(ArrowRight3, { className: "h-4 w-4", "aria-hidden": "true" })
                ]
              }
            ) })
          ]
        },
        dest.slug
      )) }),
      /* @__PURE__ */ jsxs13("section", { className: "mt-14 border-t border-[#DCE3EA] pt-10", children: [
        /* @__PURE__ */ jsx15("h2", { className: "text-2xl font-bold text-[#10243A]", children: "Key Intercity & Airport Routes" }),
        /* @__PURE__ */ jsx15("div", { className: "mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3", children: ROUTES.map((route) => /* @__PURE__ */ jsxs13(
          Link,
          {
            to: `/routes/${route.slug}`,
            className: "rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] p-5 hover:border-[#16A58A] transition-colors",
            children: [
              /* @__PURE__ */ jsxs13("h3", { className: "text-base font-semibold text-[#10243A]", children: [
                route.from,
                " to ",
                route.to
              ] }),
              /* @__PURE__ */ jsx15("p", { className: "mt-1.5 text-sm text-[#506072]", children: route.approximateDistance }),
              /* @__PURE__ */ jsx15("p", { className: "mt-1 text-xs text-[#506072]", children: route.roadCorridor })
            ]
          },
          route.slug
        )) })
      ] })
    ] })
  ] });
}

// src/pages/FleetPage.tsx
import { Fragment as Fragment10, jsx as jsx16, jsxs as jsxs14 } from "react/jsx-runtime";
var TOP_AIRPORT_SLUGS = [
  "heathrow-airport",
  "gatwick-airport",
  "manchester-airport",
  "birmingham-airport",
  "edinburgh-airport"
];
function FleetPage() {
  const topAirports = AIRPORTS.filter((a) => TOP_AIRPORT_SLUGS.includes(a.slug));
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Our Fleet", path: "/our-fleet" }
      ])
    ]
  };
  return /* @__PURE__ */ jsxs14(Fragment10, { children: [
    /* @__PURE__ */ jsx16(
      SeoHead,
      {
        title: "Our Fleet \u2013 Saloon, Estate & MPV Categories | GO CAB UK",
        description: "Compare GO CAB UK fleet vehicle categories: Saloon, Estate, MPV 6 Seater, MPV 7 Seater, and MPV 8 Seater for direct UK airport transfers.",
        canonicalPath: "/our-fleet",
        ogImage: `${SITE_CONFIG.domain}/src/assets/images/fleet_saloon_1797707585281.jpg`,
        ogImageAlt: "Dark blue saloon private hire vehicle representing the GO CAB UK fleet categories",
        jsonLd
      }
    ),
    /* @__PURE__ */ jsxs14("div", { className: "mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14", children: [
      /* @__PURE__ */ jsx16(Breadcrumbs, { items: [{ label: "Home", to: "/" }, { label: "Our Fleet" }] }),
      /* @__PURE__ */ jsx16("h1", { className: "text-3xl sm:text-4xl font-bold tracking-tight text-[#10243A]", children: "Our Fleet Categories" }),
      /* @__PURE__ */ jsx16("p", { className: "mt-3 max-w-[68ch] text-base leading-relaxed text-[#506072]", children: "GO CAB UK operates its own fleet of vehicles and drivers for direct airport transfers and private hire journeys across the UK. Choose the vehicle category suited to your passenger and luggage requirements before requesting a written quote." }),
      /* @__PURE__ */ jsx16("div", { className: "mt-8", children: /* @__PURE__ */ jsx16(FleetGrid, { headingLevel: "h2" }) }),
      /* @__PURE__ */ jsxs14("section", { className: "mt-14", children: [
        /* @__PURE__ */ jsx16("h2", { className: "text-2xl font-bold text-[#10243A]", children: "Capacity Comparison Guide" }),
        /* @__PURE__ */ jsx16("p", { className: "mt-2 text-sm text-[#506072]", children: "Luggage figures are typical guidance for standard medium suitcases. Mention pushchairs, wheelchairs, golf bags, or extra-large trunks inside your enquiry notes." }),
        /* @__PURE__ */ jsx16("div", { className: "mt-5 overflow-x-auto rounded-lg border border-[#DCE3EA]", children: /* @__PURE__ */ jsxs14("table", { className: "min-w-full divide-y divide-[#DCE3EA] text-left text-sm", children: [
          /* @__PURE__ */ jsx16("thead", { className: "bg-[#F3F6F8] text-[#10243A]", children: /* @__PURE__ */ jsxs14("tr", { children: [
            /* @__PURE__ */ jsx16("th", { scope: "col", className: "px-4 py-3 font-semibold", children: "Category" }),
            /* @__PURE__ */ jsx16("th", { scope: "col", className: "px-4 py-3 font-semibold", children: "Max Passengers" }),
            /* @__PURE__ */ jsx16("th", { scope: "col", className: "px-4 py-3 font-semibold", children: "Typical Suitcases" }),
            /* @__PURE__ */ jsx16("th", { scope: "col", className: "px-4 py-3 font-semibold", children: "Hand Bags" }),
            /* @__PURE__ */ jsx16("th", { scope: "col", className: "px-4 py-3 font-semibold", children: "Best For" })
          ] }) }),
          /* @__PURE__ */ jsx16("tbody", { className: "divide-y divide-[#DCE3EA] bg-white", children: FLEET_CATEGORIES.map((v) => /* @__PURE__ */ jsxs14("tr", { children: [
            /* @__PURE__ */ jsx16("td", { className: "px-4 py-3 font-semibold text-[#10243A] whitespace-nowrap", children: v.name }),
            /* @__PURE__ */ jsx16("td", { className: "px-4 py-3 tabular-nums text-[#202B38]", children: v.maxPassengers }),
            /* @__PURE__ */ jsx16("td", { className: "px-4 py-3 tabular-nums text-[#202B38]", children: v.maxSuitcases }),
            /* @__PURE__ */ jsx16("td", { className: "px-4 py-3 tabular-nums text-[#202B38]", children: v.maxHandLuggage }),
            /* @__PURE__ */ jsx16("td", { className: "px-4 py-3 text-[#506072]", children: v.idealFor })
          ] }, v.id)) })
        ] }) }),
        /* @__PURE__ */ jsx16("div", { className: "mt-6", children: /* @__PURE__ */ jsx16(
          Link,
          {
            to: "/book",
            className: "inline-flex items-center rounded-md bg-[#0F7E69] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0C6957] transition-colors",
            children: "Not sure which size? Request a recommendation"
          }
        ) })
      ] }),
      /* @__PURE__ */ jsxs14("section", { className: "mt-12 border-t border-[#DCE3EA] pt-8", children: [
        /* @__PURE__ */ jsx16("h2", { className: "text-xl font-semibold text-[#10243A]", children: "Explore Related Transfer Guides" }),
        /* @__PURE__ */ jsxs14("p", { className: "mt-2 text-sm text-[#506072]", children: [
          "Travelling with children or extra luggage? See our",
          " ",
          /* @__PURE__ */ jsx16(
            Link,
            {
              to: "/services/family-airport-transfers",
              className: "font-semibold text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]",
              children: "family airport transfers guide"
            }
          ),
          " ",
          "or jump straight to a major UK airport page:"
        ] }),
        /* @__PURE__ */ jsx16("ul", { className: "mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm", children: topAirports.map((a) => /* @__PURE__ */ jsx16("li", { children: /* @__PURE__ */ jsxs14(
          Link,
          {
            to: a.routePath,
            className: "font-medium text-[#506072] hover:text-[#0F7E69] underline underline-offset-4",
            children: [
              a.name,
              " Transfers (",
              a.iata,
              ")"
            ]
          }
        ) }, a.slug)) })
      ] })
    ] })
  ] });
}

// src/pages/HeathrowAirportPage.tsx
import { useState as useState9 } from "react";
import { ArrowRight as ArrowRight4, Check as Check2, ExternalLink as ExternalLink3 } from "lucide-react";
import { Fragment as Fragment11, jsx as jsx17, jsxs as jsxs15 } from "react/jsx-runtime";
var DEDICATED_HEATHROW_DESTINATIONS = /* @__PURE__ */ new Set([
  "Central London",
  "Gatwick Airport",
  "Hounslow",
  "Hayes",
  "Slough",
  "Windsor"
]);
var NEARBY_TOWNS = [
  {
    name: "Hounslow",
    distance: "Approx. 3\u20135 road miles east",
    note: "Situated directly along the A4 and Bath Road corridor east of Terminals 2 and 3. Popular for local residential pickups, airport hotels, and quick business links into West London.",
    prefill: "Hounslow"
  },
  {
    name: "Hayes",
    distance: "Approx. 3\u20134 road miles north",
    note: "Located just north of M4 Junction 4 beside Stockley Park and Hayes & Harlington. A common departure point for early-morning Heathrow Airport taxi enquiries.",
    prefill: "Hayes"
  },
  {
    name: "Slough",
    distance: "Approx. 8\u201310 road miles west",
    note: "Connected via the M4 and A4 across the Thames Valley. Suitable for trading estate staff travel, family holidays, and hotel transfers when rail timings are inconvenient.",
    prefill: "Slough"
  },
  {
    name: "Windsor",
    distance: "Approx. 10\u201312 road miles west",
    note: "Accessed via the M4 and A308 close to Terminal 5. Regularly requested by leisure visitors, local households, and guests travelling with checked suitcases.",
    prefill: "Windsor"
  }
];
var BOOKING_STEPS = [
  {
    step: "01",
    title: "Share your journey details",
    description: "Enter your Heathrow terminal (2, 3, 4 or 5), postcode, travel date, flight number, passenger count, and luggage total."
  },
  {
    step: "02",
    title: "Manual availability check",
    description: "We verify availability directly across our own fleet for your exact pickup area and chosen vehicle category."
  },
  {
    step: "03",
    title: "Receive a written quotation",
    description: "Review your fixed-fare quote alongside any applicable drop-off, car park, or Central London charges before deciding."
  },
  {
    step: "04",
    title: "Confirm and travel",
    description: "Nothing is charged on enquiry. After confirmation, GO CAB UK shares your meeting point and driver details directly."
  }
];
function HeathrowAirportPage({ airport }) {
  const [selectedDestination, setSelectedDestination] = useState9("");
  const [selectedVehicle, setSelectedVehicle] = useState9("recommend");
  const otherAirports = AIRPORTS.filter((a) => a.slug !== airport.slug);
  const regionalDestinations = airport.popularDestinations.filter(
    (dest) => !DEDICATED_HEATHROW_DESTINATIONS.has(dest.name)
  );
  const officialReferences = AIRPORT_OFFICIAL_REFERENCES[airport.slug] ?? [];
  const formId = "heathrow-booking-form";
  const canonicalUrl = `${SITE_CONFIG.domain}${airport.routePath}`;
  const jumpToBooking = (opts) => {
    if (opts?.destination !== void 0) setSelectedDestination(opts.destination);
    if (opts?.vehicle !== void 0) setSelectedVehicle(opts.vehicle);
    const el = document.getElementById(formId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      const targetInput = document.getElementById(
        opts?.destination ? `${formId}-date` : `${formId}-destination`
      );
      if (targetInput) {
        window.setTimeout(() => targetInput.focus({ preventScroll: true }), 250);
      }
    }
  };
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: airport.h1,
        serviceType: "Heathrow Airport Transfers",
        description: airport.metaDescription,
        url: canonicalUrl,
        provider: buildOrganizationSchema(),
        areaServed: [
          { "@type": "Airport", name: "London Heathrow Airport", iataCode: "LHR" },
          { "@type": "City", name: "London" },
          { "@type": "Place", name: "Hounslow" },
          { "@type": "Place", name: "Hayes" },
          { "@type": "Place", name: "Slough" },
          { "@type": "Place", name: "Windsor" }
        ]
      },
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Airport Transfers", path: "/airport-transfers" },
        { name: "Heathrow Airport (LHR)", path: airport.routePath }
      ]),
      {
        "@type": "FAQPage",
        mainEntity: airport.faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer }
        }))
      }
    ]
  };
  return /* @__PURE__ */ jsxs15(Fragment11, { children: [
    /* @__PURE__ */ jsx17(
      SeoHead,
      {
        title: airport.seoTitle,
        description: airport.metaDescription,
        canonicalPath: airport.routePath,
        ogImage: SITE_CONFIG.defaultOgImage,
        ogImageAlt: "Dark blue private hire saloon ready for pre-booked Heathrow Airport transfers across Terminals 2, 3, 4 and 5",
        jsonLd
      }
    ),
    /* @__PURE__ */ jsx17("section", { className: "bg-[#F3F6F8] border-b border-[#DCE3EA]", children: /* @__PURE__ */ jsxs15("div", { className: "mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8", children: [
      /* @__PURE__ */ jsx17(
        Breadcrumbs,
        {
          items: [
            { label: "Home", to: "/" },
            { label: "Airport Transfers", to: "/airport-transfers" },
            { label: "Heathrow Airport (LHR)" }
          ]
        }
      ),
      /* @__PURE__ */ jsx17("p", { className: "text-xs sm:text-sm font-semibold text-[#0F7E69] tabular-nums", children: "LHR \xB7 London Borough of Hillingdon \xB7 Terminals 2, 3, 4 & 5" }),
      /* @__PURE__ */ jsx17("h1", { className: "mt-1.5 text-[clamp(1.75rem,3.4vw,2.6rem)] font-bold leading-[1.12] tracking-tight text-[#10243A]", children: airport.h1 }),
      /* @__PURE__ */ jsx17("p", { className: "mt-2.5 max-w-[72ch] text-sm sm:text-base leading-relaxed text-[#506072]", children: airport.intro }),
      /* @__PURE__ */ jsx17("div", { className: "mt-5", children: /* @__PURE__ */ jsx17(
        BookingForm,
        {
          id: formId,
          heading: "Get Your Heathrow Transfer Quote",
          ctaLabel: "Get My Quote",
          initialPickup: "Heathrow Airport (LHR)",
          initialDestination: selectedDestination,
          initialVehicle: selectedVehicle,
          heroMode: true
        }
      ) }),
      /* @__PURE__ */ jsxs15("ul", { className: "mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-sm text-[#202B38]", children: [
        /* @__PURE__ */ jsxs15("li", { className: "inline-flex items-center gap-1.5", children: [
          /* @__PURE__ */ jsx17(Check2, { className: "h-3.5 w-3.5 shrink-0 text-[#0F7E69]", "aria-hidden": "true" }),
          /* @__PURE__ */ jsx17("span", { children: "Written fixed-fare quote before confirming" })
        ] }),
        /* @__PURE__ */ jsxs15("li", { className: "inline-flex items-center gap-1.5", children: [
          /* @__PURE__ */ jsx17(Check2, { className: "h-3.5 w-3.5 shrink-0 text-[#0F7E69]", "aria-hidden": "true" }),
          /* @__PURE__ */ jsx17("span", { children: "Our own fleet and drivers" })
        ] }),
        /* @__PURE__ */ jsxs15("li", { className: "inline-flex items-center gap-1.5", children: [
          /* @__PURE__ */ jsx17(Check2, { className: "h-3.5 w-3.5 shrink-0 text-[#0F7E69]", "aria-hidden": "true" }),
          /* @__PURE__ */ jsx17("span", { children: "No payment taken on enquiry" })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxs15("div", { className: "mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12 space-y-12", children: [
      /* @__PURE__ */ jsxs15("section", { className: "grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start", children: [
        /* @__PURE__ */ jsxs15("div", { className: "lg:col-span-7 space-y-3", children: [
          /* @__PURE__ */ jsx17("h2", { className: "text-2xl font-bold tracking-tight text-[#10243A]", children: "Heathrow Airport Overview" }),
          /* @__PURE__ */ jsx17("p", { className: "text-[15px] leading-relaxed text-[#506072]", children: "London Heathrow Airport (LHR) sits roughly 15 miles west of Central London in the London Borough of Hillingdon. It operates four active passenger terminals\u2014Terminals 2, 3, 4 and 5\u2014handling domestic, European, and long-haul flights around the clock." }),
          /* @__PURE__ */ jsx17("p", { className: "text-[15px] leading-relaxed text-[#506072]", children: "Because Heathrow spans a wide site between the M4 and M25 motorways, choosing a pre-booked Heathrow private hire vehicle saves passengers from moving heavy suitcases across multiple underground corridors, buses, or station platforms." }),
          /* @__PURE__ */ jsx17("p", { className: "text-[15px] leading-relaxed text-[#506072]", children: "Whether you need a practical Heathrow Airport taxi early in the morning or a return car after a long-haul landing, GO CAB UK checks availability directly across our own fleet and sends a transparent written quote before you commit." })
        ] }),
        /* @__PURE__ */ jsxs15("div", { className: "lg:col-span-5", children: [
          /* @__PURE__ */ jsx17("div", { className: "overflow-hidden rounded-lg border border-[#DCE3EA] bg-[#F3F6F8]", children: /* @__PURE__ */ jsxs15("picture", { children: [
            /* @__PURE__ */ jsx17(
              "source",
              {
                type: "image/avif",
                srcSet: `${SITE_CONFIG.heroImageAvifMobile} 720w, ${SITE_CONFIG.heroImageAvif} 1200w`,
                sizes: "(max-width: 1024px) 100vw, 440px"
              }
            ),
            /* @__PURE__ */ jsx17(
              "source",
              {
                type: "image/webp",
                srcSet: `${SITE_CONFIG.heroImageWebpMobile} 720w, ${SITE_CONFIG.heroImageWebp} 1200w`,
                sizes: "(max-width: 1024px) 100vw, 440px"
              }
            ),
            /* @__PURE__ */ jsx17(
              "img",
              {
                src: SITE_CONFIG.heroImage,
                alt: "Modern silver private hire saloon car ready for pre-booked Heathrow Airport transfers in the UK",
                width: 1200,
                height: 670,
                loading: "lazy",
                decoding: "async",
                referrerPolicy: "no-referrer",
                className: "h-52 w-full object-cover object-[center_58%] sm:h-60"
              }
            )
          ] }) }),
          /* @__PURE__ */ jsx17("p", { className: "mt-2 text-xs text-[#506072]", children: "Coverage for every postcode is checked individually when your enquiry is reviewed." })
        ] })
      ] }),
      /* @__PURE__ */ jsxs15("section", { children: [
        /* @__PURE__ */ jsx17("h2", { className: "text-2xl font-bold tracking-tight text-[#10243A]", children: "Heathrow Terminals 2, 3, 4 and 5 Guide" }),
        /* @__PURE__ */ jsxs15("div", { className: "mt-1.5 space-y-2 text-sm sm:text-base text-[#506072] max-w-[70ch]", children: [
          /* @__PURE__ */ jsx17("p", { children: "Each Heathrow terminal has its own approach road, arrivals hall, and pickup parking arrangements." }),
          /* @__PURE__ */ jsx17("p", { children: "Terminals 2, 3 and 5 use Terminal Parking (formerly Short Stay Parking), while Terminal 4 uses alternative areas. GO CAB UK confirms your exact meeting point directly before arrival." })
        ] }),
        /* @__PURE__ */ jsx17("div", { className: "mt-5 grid grid-cols-1 gap-4 md:grid-cols-2", children: airport.terminals.map((term) => /* @__PURE__ */ jsxs15(
          "article",
          {
            className: "rounded-lg border border-[#DCE3EA] bg-white p-5",
            children: [
              /* @__PURE__ */ jsx17("h3", { className: "text-lg font-semibold text-[#10243A]", children: term.name }),
              /* @__PURE__ */ jsxs15("p", { className: "mt-2.5 text-sm leading-relaxed text-[#506072]", children: [
                /* @__PURE__ */ jsx17("strong", { className: "text-[#10243A]", children: "Pickup:" }),
                " ",
                term.pickupNote
              ] }),
              /* @__PURE__ */ jsxs15("p", { className: "mt-2 text-sm leading-relaxed text-[#506072]", children: [
                /* @__PURE__ */ jsx17("strong", { className: "text-[#10243A]", children: "Drop-off:" }),
                " ",
                term.dropoffNote
              ] })
            ]
          },
          term.name
        )) })
      ] }),
      /* @__PURE__ */ jsxs15("section", { className: "border-t border-[#DCE3EA] pt-10", children: [
        /* @__PURE__ */ jsx17("h2", { className: "text-2xl font-bold tracking-tight text-[#10243A]", children: "Heathrow Airport Pickup & Drop-Off Guidance" }),
        /* @__PURE__ */ jsxs15("div", { className: "mt-5 grid grid-cols-1 gap-6 md:grid-cols-3", children: [
          /* @__PURE__ */ jsxs15("div", { className: "border-t border-[#CBD5E1] pt-4", children: [
            /* @__PURE__ */ jsx17("h3", { className: "text-base font-semibold text-[#10243A]", children: "Arrival Pickups" }),
            /* @__PURE__ */ jsx17("p", { className: "mt-2 text-sm leading-relaxed text-[#506072]", children: airport.pickupInfo })
          ] }),
          /* @__PURE__ */ jsxs15("div", { className: "border-t border-[#CBD5E1] pt-4", children: [
            /* @__PURE__ */ jsx17("h3", { className: "text-base font-semibold text-[#10243A]", children: "Departure Drop-Offs" }),
            /* @__PURE__ */ jsx17("p", { className: "mt-2 text-sm leading-relaxed text-[#506072]", children: airport.dropoffInfo })
          ] }),
          /* @__PURE__ */ jsxs15("div", { className: "border-t border-[#CBD5E1] pt-4", children: [
            /* @__PURE__ */ jsx17("h3", { className: "text-base font-semibold text-[#10243A]", children: "Motorway & Road Access" }),
            /* @__PURE__ */ jsx17("p", { className: "mt-2 text-sm leading-relaxed text-[#506072]", children: airport.roadAccess })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs15("section", { className: "grid grid-cols-1 gap-6 lg:grid-cols-2", children: [
        /* @__PURE__ */ jsxs15("article", { className: "flex flex-col rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] p-6", children: [
          /* @__PURE__ */ jsx17("p", { className: "text-xs font-medium text-[#506072] tabular-nums", children: "Approx. 15\u201318 road miles \xB7 M4 / A4 Great West Road corridor" }),
          /* @__PURE__ */ jsx17("h2", { className: "mt-1.5 text-2xl font-bold tracking-tight text-[#10243A]", children: "Heathrow to Central London Transfers" }),
          /* @__PURE__ */ jsx17("p", { className: "mt-3 text-sm leading-relaxed text-[#506072]", children: "A direct Heathrow to Central London private hire journey connects Terminals 2, 3, 4 and 5 straight to hotels, offices, flats, and major stations including Paddington, Euston, King\u2019s Cross St Pancras, Victoria, and Kensington." }),
          /* @__PURE__ */ jsx17("p", { className: "mt-2.5 text-sm leading-relaxed text-[#506072]", children: "Journey times depend on weekday peak traffic along the M4 and A4 corridor. If your destination postcode sits inside the London Congestion Charge zone, your written quotation explains how that charge is handled before you confirm." }),
          /* @__PURE__ */ jsxs15("div", { className: "mt-auto pt-5 flex flex-wrap items-center gap-4 text-sm", children: [
            /* @__PURE__ */ jsxs15(
              "button",
              {
                type: "button",
                onClick: () => jumpToBooking({ destination: "Central London" }),
                className: "inline-flex items-center gap-1.5 font-semibold text-[#0F7E69] hover:text-[#10243A] whitespace-nowrap",
                children: [
                  "Quote to Central London ",
                  /* @__PURE__ */ jsx17(ArrowRight4, { className: "h-4 w-4", "aria-hidden": "true" })
                ]
              }
            ),
            /* @__PURE__ */ jsx17(
              Link,
              {
                to: "/routes/heathrow-to-central-london",
                className: "text-xs font-medium text-[#506072] hover:text-[#10243A] underline underline-offset-4",
                children: "Heathrow to Central London guide"
              }
            ),
            /* @__PURE__ */ jsx17(
              Link,
              {
                to: "/destinations/london",
                className: "text-xs font-medium text-[#506072] hover:text-[#10243A] underline underline-offset-4",
                children: "London transfers"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxs15("article", { className: "flex flex-col rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] p-6", children: [
          /* @__PURE__ */ jsx17("p", { className: "text-xs font-medium text-[#506072] tabular-nums", children: "Approx. 42 road miles \xB7 M25 orbital & M23 spur" }),
          /* @__PURE__ */ jsx17("h2", { className: "mt-1.5 text-2xl font-bold tracking-tight text-[#10243A]", children: "Heathrow to Gatwick Airport Transfers" }),
          /* @__PURE__ */ jsx17("p", { className: "mt-3 text-sm leading-relaxed text-[#506072]", children: "Connecting between Heathrow and Gatwick North or South Terminal by train often means hauling suitcases through busy Central London interchanges. A direct road transfer uses the M25 and M23 to take your group door-to-door in one vehicle." }),
          /* @__PURE__ */ jsx17("p", { className: "mt-2.5 text-sm leading-relaxed text-[#506072]", children: "Always leave generous buffer time for immigration, baggage reclaim, south-west M25 congestion, and onward check-in. List both flight numbers and terminal names inside your booking enquiry so pickup timing makes sense for both airports." }),
          /* @__PURE__ */ jsxs15("div", { className: "mt-auto pt-5 flex flex-wrap items-center gap-4 text-sm", children: [
            /* @__PURE__ */ jsxs15(
              "button",
              {
                type: "button",
                onClick: () => jumpToBooking({ destination: "Gatwick Airport" }),
                className: "inline-flex items-center gap-1.5 font-semibold text-[#0F7E69] hover:text-[#10243A] whitespace-nowrap",
                children: [
                  "Quote to Gatwick Airport ",
                  /* @__PURE__ */ jsx17(ArrowRight4, { className: "h-4 w-4", "aria-hidden": "true" })
                ]
              }
            ),
            /* @__PURE__ */ jsx17(
              Link,
              {
                to: "/routes/heathrow-to-gatwick",
                className: "text-xs font-medium text-[#506072] hover:text-[#10243A] underline underline-offset-4",
                children: "Heathrow to Gatwick route"
              }
            ),
            /* @__PURE__ */ jsx17(
              Link,
              {
                to: "/gatwick-airport-transfers/",
                className: "text-xs font-medium text-[#506072] hover:text-[#10243A] underline underline-offset-4",
                children: "Gatwick Airport guide"
              }
            )
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs15("section", { children: [
        /* @__PURE__ */ jsx17("h2", { className: "text-2xl font-bold tracking-tight text-[#10243A]", children: "Nearby Towns & UK Destinations from Heathrow" }),
        /* @__PURE__ */ jsx17("p", { className: "mt-1.5 text-sm sm:text-base text-[#506072] max-w-[72ch]", children: "Passengers regularly request Heathrow private hire quotes to surrounding West London and Berkshire towns, as well as direct long-distance UK destinations. Availability is checked directly across our own fleet for every postcode before confirmation." }),
        /* @__PURE__ */ jsx17("div", { className: "mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4", children: NEARBY_TOWNS.map((town) => /* @__PURE__ */ jsxs15(
          "article",
          {
            className: "flex flex-col rounded-lg border border-[#DCE3EA] bg-white p-4",
            children: [
              /* @__PURE__ */ jsx17("p", { className: "text-xs font-medium text-[#506072] tabular-nums", children: town.distance }),
              /* @__PURE__ */ jsx17("h3", { className: "mt-1 text-lg font-semibold text-[#10243A]", children: town.name }),
              /* @__PURE__ */ jsx17("p", { className: "mt-2 text-sm leading-relaxed text-[#506072]", children: town.note }),
              /* @__PURE__ */ jsxs15(
                "button",
                {
                  type: "button",
                  onClick: () => jumpToBooking({ destination: town.prefill }),
                  className: "mt-auto pt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0F7E69] hover:text-[#10243A] whitespace-nowrap",
                  children: [
                    "Quote to ",
                    town.name,
                    " \u2192"
                  ]
                }
              )
            ]
          },
          town.name
        )) }),
        /* @__PURE__ */ jsx17("h3", { className: "mt-8 text-lg font-semibold text-[#10243A]", children: "Popular Regional & Long-Distance Routes" }),
        /* @__PURE__ */ jsx17("p", { className: "mt-1 text-sm text-[#506072]", children: "Approximate road distances only. Exact quotes are issued manually after reviewing your date, terminal, postcode, and luggage count." }),
        /* @__PURE__ */ jsx17("ul", { className: "mt-3 grid grid-cols-1 gap-x-8 divide-y divide-[#DCE3EA] border-t border-b border-[#DCE3EA] sm:grid-cols-2", children: regionalDestinations.map((dest) => /* @__PURE__ */ jsxs15(
          "li",
          {
            className: "flex items-center justify-between gap-3 py-3 text-sm",
            children: [
              /* @__PURE__ */ jsxs15("div", { className: "min-w-0", children: [
                dest.slug ? /* @__PURE__ */ jsxs15(
                  Link,
                  {
                    to: `/destinations/${dest.slug}`,
                    className: "font-semibold text-[#10243A] hover:text-[#0F7E69] underline-offset-4 hover:underline",
                    children: [
                      "Heathrow to ",
                      dest.name
                    ]
                  }
                ) : /* @__PURE__ */ jsxs15("span", { className: "font-semibold text-[#10243A]", children: [
                  "Heathrow to ",
                  dest.name
                ] }),
                /* @__PURE__ */ jsx17("span", { className: "block text-xs text-[#506072]", children: dest.approximateNote })
              ] }),
              /* @__PURE__ */ jsx17(
                "button",
                {
                  type: "button",
                  onClick: () => jumpToBooking({ destination: dest.name }),
                  className: "text-xs font-semibold text-[#0F7E69] hover:text-[#10243A] whitespace-nowrap shrink-0",
                  children: "Quote \u2192"
                }
              )
            ]
          },
          dest.name
        )) }),
        /* @__PURE__ */ jsxs15("p", { className: "mt-4 text-sm text-[#506072]", children: [
          "Explore longer journeys:",
          " ",
          /* @__PURE__ */ jsx17(
            Link,
            {
              to: "/routes/heathrow-to-manchester",
              className: "font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
              children: "Heathrow to Manchester route"
            }
          ),
          " ",
          "\xB7",
          " ",
          /* @__PURE__ */ jsx17(
            Link,
            {
              to: "/services/long-distance-transfers",
              className: "font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
              children: "Long-distance transfers"
            }
          ),
          " ",
          "\xB7",
          " ",
          /* @__PURE__ */ jsx17(
            Link,
            {
              to: "/corporate-travel",
              className: "font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
              children: "Corporate travel enquiries"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxs15("section", { className: "border-t border-[#DCE3EA] pt-10", children: [
        /* @__PURE__ */ jsx17("h2", { className: "text-2xl font-bold tracking-tight text-[#10243A]", children: "Saloon, Estate & MPV Vehicle Categories for Heathrow" }),
        /* @__PURE__ */ jsxs15("div", { className: "mt-1.5 space-y-1.5 text-sm sm:text-base text-[#506072] max-w-[70ch]", children: [
          /* @__PURE__ */ jsx17("p", { children: "Choose a vehicle category to match your passengers and suitcases. Long-haul flights often involve extra bags or pushchairs, so list bulky items in your notes." }),
          /* @__PURE__ */ jsx17("p", { children: "Select any category below to pre-fill the quote form above." })
        ] }),
        /* @__PURE__ */ jsx17("div", { className: "mt-6", children: /* @__PURE__ */ jsx17(
          FleetGrid,
          {
            onSelectVehicle: (vehicleId) => jumpToBooking({ vehicle: vehicleId })
          }
        ) }),
        /* @__PURE__ */ jsx17("h3", { className: "mt-10 text-lg font-semibold text-[#10243A]", children: "Passenger & Luggage Suitability Guide" }),
        /* @__PURE__ */ jsx17("div", { className: "mt-3 overflow-x-auto rounded-lg border border-[#DCE3EA]", children: /* @__PURE__ */ jsxs15("table", { className: "min-w-full divide-y divide-[#DCE3EA] text-left text-sm", children: [
          /* @__PURE__ */ jsx17("thead", { className: "bg-[#F3F6F8] text-[#10243A]", children: /* @__PURE__ */ jsxs15("tr", { children: [
            /* @__PURE__ */ jsx17("th", { scope: "col", className: "px-4 py-3 font-semibold", children: "Category" }),
            /* @__PURE__ */ jsx17("th", { scope: "col", className: "px-4 py-3 font-semibold", children: "Max Passengers" }),
            /* @__PURE__ */ jsx17("th", { scope: "col", className: "px-4 py-3 font-semibold", children: "Suitcases" }),
            /* @__PURE__ */ jsx17("th", { scope: "col", className: "px-4 py-3 font-semibold", children: "Hand Bags" }),
            /* @__PURE__ */ jsx17("th", { scope: "col", className: "px-4 py-3 font-semibold", children: "Ideal For" })
          ] }) }),
          /* @__PURE__ */ jsx17("tbody", { className: "divide-y divide-[#DCE3EA] bg-white", children: FLEET_CATEGORIES.map((v) => /* @__PURE__ */ jsxs15("tr", { children: [
            /* @__PURE__ */ jsx17("td", { className: "px-4 py-3 font-semibold text-[#10243A] whitespace-nowrap", children: v.name }),
            /* @__PURE__ */ jsx17("td", { className: "px-4 py-3 tabular-nums text-[#202B38]", children: v.maxPassengers }),
            /* @__PURE__ */ jsx17("td", { className: "px-4 py-3 tabular-nums text-[#202B38]", children: v.maxSuitcases }),
            /* @__PURE__ */ jsx17("td", { className: "px-4 py-3 tabular-nums text-[#202B38]", children: v.maxHandLuggage }),
            /* @__PURE__ */ jsx17("td", { className: "px-4 py-3 text-[#506072]", children: v.idealFor })
          ] }, v.id)) })
        ] }) }),
        /* @__PURE__ */ jsxs15("p", { className: "mt-3 text-sm text-[#506072]", children: [
          "Compare full specifications on our",
          " ",
          /* @__PURE__ */ jsx17(
            Link,
            {
              to: "/our-fleet",
              className: "font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
              children: "UK fleet categories page"
            }
          ),
          " ",
          "or read advice on travelling with children in our",
          " ",
          /* @__PURE__ */ jsx17(
            Link,
            {
              to: "/services/family-airport-transfers",
              className: "font-medium text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
              children: "family airport transfers guide"
            }
          ),
          "."
        ] })
      ] }),
      /* @__PURE__ */ jsxs15("section", { className: "rounded-lg bg-[#10243A] p-6 sm:p-8 text-white", children: [
        /* @__PURE__ */ jsx17("h2", { className: "text-2xl font-bold tracking-tight text-white", children: "How to Book Your Heathrow Private Hire Transfer" }),
        /* @__PURE__ */ jsx17("p", { className: "mt-1.5 text-sm sm:text-base text-[#C7D3DF] max-w-[66ch]", children: "Every Heathrow enquiry follows a clear four-step process so you know the exact fare and pickup plan before travelling." }),
        /* @__PURE__ */ jsx17("ol", { className: "mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4", children: BOOKING_STEPS.map((item) => /* @__PURE__ */ jsxs15("li", { className: "border-t border-white/25 pt-3.5", children: [
          /* @__PURE__ */ jsxs15("span", { className: "text-sm font-semibold text-[#4FE0C3] tabular-nums", children: [
            item.step,
            "."
          ] }),
          /* @__PURE__ */ jsx17("h3", { className: "mt-1 text-base font-semibold text-white", children: item.title }),
          /* @__PURE__ */ jsx17("p", { className: "mt-1.5 text-sm leading-relaxed text-[#C7D3DF]", children: item.description })
        ] }, item.step)) }),
        /* @__PURE__ */ jsxs15("div", { className: "mt-6 flex flex-wrap items-center gap-4", children: [
          /* @__PURE__ */ jsx17(
            "button",
            {
              type: "button",
              onClick: () => jumpToBooking(),
              className: "inline-flex items-center rounded-md bg-[#0F7E69] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#16A58A] transition-colors whitespace-nowrap",
              children: "Get My Heathrow Quote"
            }
          ),
          /* @__PURE__ */ jsx17(
            Link,
            {
              to: "/book?pickup=Heathrow%20Airport%20(LHR)",
              className: "text-sm font-medium text-[#C7D3DF] hover:text-white underline underline-offset-4",
              children: "Open full booking form"
            }
          ),
          /* @__PURE__ */ jsx17(
            Link,
            {
              to: "/services/airport-transfers",
              className: "text-sm font-medium text-[#C7D3DF] hover:text-white underline underline-offset-4",
              children: "How pre-booked airport transfers work"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxs15("section", { className: "max-w-4xl space-y-3", children: [
        /* @__PURE__ */ jsx17("h2", { className: "text-2xl font-bold tracking-tight text-[#10243A]", children: "Flight Delays & Waiting-Time Information" }),
        /* @__PURE__ */ jsx17("p", { className: "text-[15px] leading-relaxed text-[#506072]", children: "Add your airline and flight number when requesting Heathrow Airport transfers so the GO CAB UK team can plan your terminal collection and share exact meeting instructions once your booking is confirmed." }),
        /* @__PURE__ */ jsx17("p", { className: "text-[15px] leading-relaxed text-[#506072]", children: "Because each Heathrow journey depends on terminal, arrival time, and parking rules, GO CAB UK does not publish a blanket free waiting-time guarantee." }),
        /* @__PURE__ */ jsx17("p", { className: "text-[15px] leading-relaxed text-[#506072]", children: "Any waiting-time allowance, extra car park charges, or late-arrival terms are set out clearly in writing inside your quotation before you confirm." }),
        /* @__PURE__ */ jsx17("p", { className: "text-[15px] leading-relaxed text-[#506072]", children: "If your flight is cancelled, diverted, or rebooked onto a new number, contact GO CAB UK directly using the details sent with your booking confirmation." })
      ] }),
      /* @__PURE__ */ jsxs15("section", { className: "max-w-4xl", children: [
        /* @__PURE__ */ jsx17("h2", { className: "text-2xl font-bold tracking-tight text-[#10243A]", children: "Heathrow Airport Transfers FAQs" }),
        /* @__PURE__ */ jsx17("div", { className: "mt-5", children: /* @__PURE__ */ jsx17(FaqAccordion, { items: airport.faqs, idPrefix: airport.slug }) })
      ] }),
      /* @__PURE__ */ jsxs15("section", { className: "max-w-4xl border-t border-[#DCE3EA] pt-8", children: [
        /* @__PURE__ */ jsx17("h2", { className: "text-lg font-semibold text-[#10243A]", children: "Official Heathrow & UK Licensing Information" }),
        /* @__PURE__ */ jsx17("p", { className: "mt-1.5 text-sm text-[#506072]", children: "Check live flight statuses, official terminal maps, and forecourt drop-off rules before travelling." }),
        /* @__PURE__ */ jsx17("ul", { className: "mt-4 space-y-2.5 text-sm", children: [...officialReferences, GOV_UK_PHV_REFERENCES[0]].map((ref) => /* @__PURE__ */ jsxs15("li", { className: "leading-relaxed", children: [
          /* @__PURE__ */ jsxs15(
            "a",
            {
              href: ref.url,
              target: "_blank",
              rel: "noopener noreferrer",
              className: "inline-flex items-center gap-1.5 font-semibold text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
              children: [
                /* @__PURE__ */ jsx17("span", { children: ref.label }),
                /* @__PURE__ */ jsx17(ExternalLink3, { className: "h-3.5 w-3.5 shrink-0", "aria-hidden": "true" })
              ]
            }
          ),
          /* @__PURE__ */ jsxs15("span", { className: "text-[#506072]", children: [
            " \u2014 ",
            ref.description
          ] })
        ] }, ref.url)) })
      ] }),
      /* @__PURE__ */ jsxs15("section", { className: "border-t border-[#DCE3EA] pt-8", children: [
        /* @__PURE__ */ jsx17("h2", { className: "text-lg font-semibold text-[#10243A]", children: "Other UK Airport Transfer Guides" }),
        /* @__PURE__ */ jsx17("ul", { className: "mt-4 grid grid-cols-1 gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2 lg:grid-cols-3", children: otherAirports.map((a) => /* @__PURE__ */ jsx17("li", { children: /* @__PURE__ */ jsxs15(
          Link,
          {
            to: a.routePath,
            className: "text-[#506072] hover:text-[#0F7E69] underline-offset-4 hover:underline",
            children: [
              a.name,
              " Transfers (",
              a.iata,
              ")"
            ]
          }
        ) }, a.slug)) })
      ] })
    ] })
  ] });
}

// src/pages/HomePage.tsx
import { ArrowRight as ArrowRight5, Check as Check3 } from "lucide-react";

// src/data/faqs.ts
var HOMEPAGE_FAQS = [
  {
    question: "How does the GO CAB UK booking enquiry work?",
    answer: "Enter your pickup address, destination, travel date, passenger count, and luggage details in the booking form. Our team reviews every enquiry manually to check availability across our own fleet and send a clear fixed-fare written quotation before you confirm."
  },
  {
    question: "Will I be charged when I submit the booking form?",
    answer: "No. Submitting an enquiry does not take any payment and does not commit you to a booking. Payment instructions will only be shared once we confirm availability and you accept the written quotation."
  },
  {
    question: "Are drivers and vehicles licensed?",
    answer: "Yes. GO CAB UK operates its own fleet and drivers directly as a UK private hire transport service, providing dependable pre-booked journeys and direct customer communication."
  },
  {
    question: "Do you cover every postcode in the United Kingdom?",
    answer: "GO CAB UK focuses primarily on Heathrow Airport transfers while serving customers across England, Wales, and Scotland. Submitting an enquiry lets our team check availability directly across our own fleet for your postcode and date before issuing a written quote."
  },
  {
    question: "How do airport pickups and meeting points work?",
    answer: "Pickup arrangements vary by airport and terminal \u2014 some use designated short-stay car park meeting points while others permit authorised forecourt pickup areas. Exact meeting instructions, operator contact details, and any car park entry notes are supplied with your confirmed booking."
  },
  {
    question: "What happens if my flight is delayed?",
    answer: "Include your flight number when submitting your booking enquiry so the GO CAB UK team can plan your airport collection accordingly. Please contact GO CAB UK directly if your flight is diverted or significantly rescheduled so pickup arrangements can be reviewed."
  },
  {
    question: "How much waiting time is included for airport arrivals?",
    answer: "Standard waiting allowances and any applicable airport car park or drop-off charges are set out clearly in your written quotation before confirmation, so there are no surprises after landing."
  },
  {
    question: "How do I choose the right vehicle size for my luggage?",
    answer: 'Include both checked suitcases and hand luggage items in the enquiry form. If you are travelling with oversized bags, golf clubs, ski equipment, or a folding pram, add a note in the additional requirements field or select "Recommend the right vehicle".'
  },
  {
    question: "Can I cancel or amend a confirmed booking?",
    answer: "Yes. Enquiries can be changed or withdrawn freely before confirmation. For confirmed bookings, cancellation notice periods and refund terms depend on how close the request is to the scheduled pickup time and will be stated in our Cancellation Policy and booking confirmation."
  }
];

// src/pages/HomePage.tsx
import { Fragment as Fragment12, jsx as jsx18, jsxs as jsxs16 } from "react/jsx-runtime";
var WHY_CHOOSE_ITEMS2 = [
  {
    title: "Competitive pricing",
    detail: "Straightforward per-vehicle quotations reviewed manually to keep airport and long-distance travel affordable."
  },
  {
    title: "Our own fleet",
    detail: "Direct transport operated with our own vehicles and drivers, giving you one point of contact throughout."
  },
  {
    title: "Easy online booking",
    detail: "Submit your pickup, return trip, passengers, and luggage in one clear enquiry form from mobile or desktop."
  },
  {
    title: "Direct customer service",
    detail: "Every enquiry and journey confirmation is managed directly by the GO CAB UK team with clear written communication."
  },
  {
    title: "Airport pickup assistance",
    detail: "Clear terminal car park and meeting point instructions are issued ahead of travel with every confirmed booking."
  },
  {
    title: "Flight number awareness",
    detail: "Include your flight number in your enquiry so our team can plan your airport pickup around your scheduled arrival."
  },
  {
    title: "Customer support",
    detail: "Direct email enquiry handling for journey questions, luggage advice, and return-trip updates before travel."
  },
  {
    title: "Heathrow focus & UK coverage",
    detail: "Heathrow Airport transfers are our main focus, alongside direct private hire journeys across England, Wales, and Scotland."
  }
];
var HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Enter your journey details",
    description: "Provide pickup, destination, travel dates, passenger count, and luggage details using our enquiry form."
  },
  {
    step: "02",
    title: "Receive your quotation",
    description: "Our team checks availability across our own fleet and sends a clear fixed-fare written quotation."
  },
  {
    step: "03",
    title: "Confirm your booking",
    description: "Review the terms, airport notes, and total price. Nothing is charged unless you choose to proceed."
  },
  {
    step: "04",
    title: "Receive driver and pickup information",
    description: "Once confirmed, GO CAB UK sends clear meeting instructions and direct pickup contact details."
  },
  {
    step: "05",
    title: "Enjoy your journey",
    description: "Travel directly door-to-door in a saloon, estate, or MPV from our fleet suited to your group."
  }
];
function HomePage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationSchema(),
      {
        "@type": "WebSite",
        name: SITE_CONFIG.brandName,
        url: `${SITE_CONFIG.domain}/`,
        description: "Direct UK airport transfer and private hire service operating our own fleet across the United Kingdom."
      },
      {
        "@type": "FAQPage",
        mainEntity: HOMEPAGE_FAQS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer
          }
        }))
      }
    ]
  };
  return /* @__PURE__ */ jsxs16(Fragment12, { children: [
    /* @__PURE__ */ jsx18(
      SeoHead,
      {
        title: "GO CAB UK \u2013 Affordable Airport Transfers Across the UK",
        description: "Request affordable airport transfer and private hire quotes across the UK. GO CAB UK operates its own fleet, focusing on Heathrow Airport and UK-wide travel.",
        canonicalPath: "/",
        jsonLd: faqSchema
      }
    ),
    /* @__PURE__ */ jsx18("section", { className: "bg-[#F3F6F8] border-b border-[#DCE3EA]", children: /* @__PURE__ */ jsxs16("div", { className: "mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8", children: [
      /* @__PURE__ */ jsxs16("div", { className: "max-w-2xl", children: [
        /* @__PURE__ */ jsx18("h1", { className: "text-[clamp(1.75rem,3.4vw,2.65rem)] font-bold leading-[1.12] tracking-tight text-[#10243A]", children: "Affordable Airport Transfers Across the UK" }),
        /* @__PURE__ */ jsx18("p", { className: "mt-2 text-sm sm:text-base leading-relaxed text-[#506072]", children: "Reliable private taxis, competitive fixed fares and convenient airport transfers wherever you need to travel." })
      ] }),
      /* @__PURE__ */ jsx18("div", { className: "mt-4 sm:mt-5", children: /* @__PURE__ */ jsx18(
        BookingForm,
        {
          id: "home-booking-form",
          heading: "Get Your Fixed-Fare Quote",
          ctaLabel: "Get My Quote",
          heroMode: true
        }
      ) }),
      /* @__PURE__ */ jsxs16("ul", { className: "mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-sm text-[#202B38]", children: [
        /* @__PURE__ */ jsxs16("li", { className: "inline-flex items-center gap-1.5", children: [
          /* @__PURE__ */ jsx18(Check3, { className: "h-3.5 w-3.5 shrink-0 text-[#0F7E69]", "aria-hidden": "true" }),
          /* @__PURE__ */ jsx18("span", { children: "Manual quote before you confirm" })
        ] }),
        /* @__PURE__ */ jsxs16("li", { className: "inline-flex items-center gap-1.5", children: [
          /* @__PURE__ */ jsx18(Check3, { className: "h-3.5 w-3.5 shrink-0 text-[#0F7E69]", "aria-hidden": "true" }),
          /* @__PURE__ */ jsx18("span", { children: "Our own fleet and drivers" })
        ] }),
        /* @__PURE__ */ jsxs16("li", { className: "inline-flex items-center gap-1.5", children: [
          /* @__PURE__ */ jsx18(Check3, { className: "h-3.5 w-3.5 shrink-0 text-[#0F7E69]", "aria-hidden": "true" }),
          /* @__PURE__ */ jsx18("span", { children: "No payment taken on enquiry" })
        ] })
      ] }),
      /* @__PURE__ */ jsx18("div", { className: "mt-4 overflow-hidden rounded-lg border border-[#DCE3EA] bg-white", children: /* @__PURE__ */ jsxs16("picture", { children: [
        /* @__PURE__ */ jsx18(
          "source",
          {
            type: "image/avif",
            srcSet: `${SITE_CONFIG.heroImageAvifMobile} 720w, ${SITE_CONFIG.heroImageAvif} 1200w`,
            sizes: "(max-width: 640px) 100vw, 1024px"
          }
        ),
        /* @__PURE__ */ jsx18(
          "source",
          {
            type: "image/webp",
            srcSet: `${SITE_CONFIG.heroImageWebpMobile} 720w, ${SITE_CONFIG.heroImageWebp} 1200w`,
            sizes: "(max-width: 640px) 100vw, 1024px"
          }
        ),
        /* @__PURE__ */ jsx18(
          "img",
          {
            src: SITE_CONFIG.heroImage,
            alt: SITE_CONFIG.heroImageAlt,
            width: 1200,
            height: 670,
            fetchPriority: "high",
            decoding: "async",
            referrerPolicy: "no-referrer",
            className: "h-36 w-full object-cover object-[center_58%] sm:h-48 lg:h-52"
          }
        )
      ] }) }),
      /* @__PURE__ */ jsx18("p", { className: "mt-2 text-xs text-[#506072]", children: "Our own fleet. Our own drivers. Direct airport transfers across the UK, with Heathrow Airport as our primary focus." })
    ] }) }),
    /* @__PURE__ */ jsxs16("section", { className: "mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12", children: [
      /* @__PURE__ */ jsxs16("div", { className: "flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3", children: [
        /* @__PURE__ */ jsxs16("div", { children: [
          /* @__PURE__ */ jsx18("h2", { className: "text-2xl sm:text-3xl font-bold tracking-tight text-[#10243A]", children: "Popular Airport Transfers" }),
          /* @__PURE__ */ jsx18("p", { className: "mt-1.5 text-sm sm:text-base text-[#506072] max-w-[60ch]", children: "Pickup, terminal, and road-access guides for ten major UK airports." })
        ] }),
        /* @__PURE__ */ jsxs16(
          Link,
          {
            to: "/airport-transfers",
            className: "inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F7E69] hover:text-[#10243A] whitespace-nowrap",
            children: [
              "View all airports ",
              /* @__PURE__ */ jsx18(ArrowRight5, { className: "h-4 w-4", "aria-hidden": "true" })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsx18("div", { className: "mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5", children: AIRPORTS.map((airport) => /* @__PURE__ */ jsxs16(
        Link,
        {
          to: airport.routePath,
          className: "group flex flex-col justify-between rounded-lg border border-[#DCE3EA] bg-white p-4 hover:border-[#16A58A] hover:bg-[#F9FBFC] transition-colors",
          children: [
            /* @__PURE__ */ jsxs16("div", { children: [
              /* @__PURE__ */ jsxs16("p", { className: "text-xs font-medium text-[#506072] tabular-nums", children: [
                airport.iata,
                " \xB7 ",
                airport.region
              ] }),
              /* @__PURE__ */ jsx18("h3", { className: "mt-1 text-base font-semibold text-[#10243A] group-hover:text-[#0F7E69]", children: airport.name })
            ] }),
            /* @__PURE__ */ jsxs16("span", { className: "mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0F7E69]", children: [
              "Transfer guide ",
              /* @__PURE__ */ jsx18(ArrowRight5, { className: "h-3.5 w-3.5", "aria-hidden": "true" })
            ] })
          ]
        },
        airport.slug
      )) }),
      /* @__PURE__ */ jsxs16("div", { className: "mt-7 border-t border-[#DCE3EA] pt-5", children: [
        /* @__PURE__ */ jsx18("p", { className: "text-sm font-semibold text-[#10243A]", children: "Common transfer routes" }),
        /* @__PURE__ */ jsx18("div", { className: "mt-2.5 flex flex-wrap gap-x-5 gap-y-2 text-sm", children: ROUTES.map((route) => /* @__PURE__ */ jsxs16(
          Link,
          {
            to: `/routes/${route.slug}`,
            className: "text-[#506072] hover:text-[#0F7E69] underline-offset-4 hover:underline",
            children: [
              route.from,
              " to ",
              route.to
            ]
          },
          route.slug
        )) })
      ] })
    ] }),
    /* @__PURE__ */ jsx18("section", { className: "bg-[#F3F6F8] border-t border-b border-[#DCE3EA]", children: /* @__PURE__ */ jsxs16("div", { className: "mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12", children: [
      /* @__PURE__ */ jsx18("h2", { className: "text-2xl sm:text-3xl font-bold tracking-tight text-[#10243A]", children: "Why Choose GO CAB UK" }),
      /* @__PURE__ */ jsxs16("p", { className: "mt-1.5 text-sm sm:text-base text-[#506072] max-w-[65ch]", children: [
        "Straightforward pricing, practical vehicles from our own fleet, and direct service.",
        " ",
        /* @__PURE__ */ jsx18(
          Link,
          {
            to: "/about-us",
            className: "font-semibold text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]",
            children: "Learn more about GO CAB UK"
          }
        ),
        "."
      ] }),
      /* @__PURE__ */ jsx18("div", { className: "mt-6 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4", children: WHY_CHOOSE_ITEMS2.map((item) => /* @__PURE__ */ jsxs16("div", { className: "border-t border-[#CBD5E1] pt-3.5", children: [
        /* @__PURE__ */ jsx18("h3", { className: "text-base font-semibold text-[#10243A]", children: item.title }),
        /* @__PURE__ */ jsx18("p", { className: "mt-1.5 text-sm leading-relaxed text-[#506072]", children: item.detail })
      ] }, item.title)) })
    ] }) }),
    /* @__PURE__ */ jsxs16("section", { className: "mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12", children: [
      /* @__PURE__ */ jsxs16("div", { className: "flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3", children: [
        /* @__PURE__ */ jsxs16("div", { children: [
          /* @__PURE__ */ jsx18("h2", { className: "text-2xl sm:text-3xl font-bold tracking-tight text-[#10243A]", children: "Our Fleet Categories" }),
          /* @__PURE__ */ jsx18("p", { className: "mt-1.5 text-sm sm:text-base text-[#506072] max-w-[65ch]", children: "Practical saloon, estate, and MPV vehicles from the GO CAB UK fleet for individuals, families, and groups." })
        ] }),
        /* @__PURE__ */ jsxs16(
          Link,
          {
            to: "/our-fleet",
            className: "inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F7E69] hover:text-[#10243A] whitespace-nowrap",
            children: [
              "Compare vehicle specs ",
              /* @__PURE__ */ jsx18(ArrowRight5, { className: "h-4 w-4", "aria-hidden": "true" })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsx18("div", { className: "mt-6", children: /* @__PURE__ */ jsx18(FleetGrid, { compact: true }) })
    ] }),
    /* @__PURE__ */ jsx18("section", { className: "bg-[#10243A] text-white", children: /* @__PURE__ */ jsxs16("div", { className: "mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12", children: [
      /* @__PURE__ */ jsx18("h2", { className: "text-2xl sm:text-3xl font-bold tracking-tight text-white", children: "How It Works" }),
      /* @__PURE__ */ jsx18("p", { className: "mt-1.5 text-sm sm:text-base text-[#C7D3DF] max-w-[62ch]", children: "A clear five-step enquiry process \u2014 review and approve your fare before committing." }),
      /* @__PURE__ */ jsx18("ol", { className: "mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5", children: HOW_IT_WORKS_STEPS.map((item) => /* @__PURE__ */ jsxs16("li", { className: "border-t border-white/25 pt-3.5", children: [
        /* @__PURE__ */ jsxs16("span", { className: "text-sm font-semibold text-[#4FE0C3] tabular-nums", children: [
          item.step,
          "."
        ] }),
        /* @__PURE__ */ jsx18("h3", { className: "mt-1 text-base font-semibold text-white", children: item.title }),
        /* @__PURE__ */ jsx18("p", { className: "mt-1.5 text-sm leading-relaxed text-[#C7D3DF]", children: item.description })
      ] }, item.step)) }),
      /* @__PURE__ */ jsx18("div", { className: "mt-7", children: /* @__PURE__ */ jsx18(
        "a",
        {
          href: "#home-booking-form",
          className: "inline-flex items-center rounded-md bg-[#0F7E69] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#16A58A] transition-colors whitespace-nowrap",
          children: "Get My Quote"
        }
      ) })
    ] }) }),
    /* @__PURE__ */ jsx18("section", { className: "border-b border-[#DCE3EA] bg-[#F3F6F8]", children: /* @__PURE__ */ jsx18("div", { className: "mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8", children: /* @__PURE__ */ jsxs16("div", { className: "max-w-2xl", children: [
      /* @__PURE__ */ jsx18("h2", { className: "text-xl sm:text-2xl font-bold tracking-tight text-[#10243A]", children: "Customer Reviews" }),
      /* @__PURE__ */ jsx18("p", { className: "mt-2 text-sm sm:text-base leading-relaxed text-[#506072]", children: "We only publish verified feedback from passengers who have completed a journey arranged through GO CAB UK. Genuine customer reviews will appear here as journeys are completed." }),
      /* @__PURE__ */ jsxs16("p", { className: "mt-2 text-sm text-[#506072]", children: [
        "Want to share genuine feedback?",
        " ",
        /* @__PURE__ */ jsx18(
          Link,
          {
            to: "/contact-us?type=feedback",
            className: "font-semibold text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]",
            children: "Contact us"
          }
        ),
        "."
      ] })
    ] }) }) }),
    /* @__PURE__ */ jsxs16("section", { className: "mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12", children: [
      /* @__PURE__ */ jsx18("h2", { className: "text-2xl sm:text-3xl font-bold tracking-tight text-[#10243A]", children: "Frequently Asked Questions" }),
      /* @__PURE__ */ jsx18("p", { className: "mt-1.5 text-sm sm:text-base text-[#506072]", children: "Answers about manual quotes, airport meeting points, luggage, flight delays, and cancellations." }),
      /* @__PURE__ */ jsx18("div", { className: "mt-6", children: /* @__PURE__ */ jsx18(FaqAccordion, { items: HOMEPAGE_FAQS, idPrefix: "home-faq" }) })
    ] })
  ] });
}

// src/pages/NotFoundPage.tsx
import { Fragment as Fragment13, jsx as jsx19, jsxs as jsxs17 } from "react/jsx-runtime";
function NotFoundPage() {
  return /* @__PURE__ */ jsxs17(Fragment13, { children: [
    /* @__PURE__ */ jsx19(
      SeoHead,
      {
        title: "Page Not Found | GO CAB UK",
        description: "The page you requested could not be found on GO CAB UK.",
        canonicalPath: "/404",
        noindex: true
      }
    ),
    /* @__PURE__ */ jsxs17("div", { className: "mx-auto max-w-2xl px-4 py-20 text-center sm:px-6", children: [
      /* @__PURE__ */ jsx19("p", { className: "text-sm font-semibold text-[#0F7E69]", children: "404" }),
      /* @__PURE__ */ jsx19("h1", { className: "mt-2 text-3xl font-bold tracking-tight text-[#10243A]", children: "Page not found" }),
      /* @__PURE__ */ jsx19("p", { className: "mt-3 text-base text-[#506072]", children: "We could not find that page. Return to the homepage or browse our UK airport transfer guides." }),
      /* @__PURE__ */ jsxs17("div", { className: "mt-7 flex flex-wrap justify-center gap-3", children: [
        /* @__PURE__ */ jsx19(
          Link,
          {
            to: "/",
            className: "rounded-md bg-[#10243A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1A3654]",
            children: "Back to Home"
          }
        ),
        /* @__PURE__ */ jsx19(
          Link,
          {
            to: "/airport-transfers",
            className: "rounded-md border border-[#DCE3EA] bg-white px-5 py-2.5 text-sm font-semibold text-[#10243A] hover:bg-[#F3F6F8]",
            children: "Airport Transfers"
          }
        )
      ] })
    ] })
  ] });
}

// src/pages/PolicyPage.tsx
import { Fragment as Fragment14, jsx as jsx20, jsxs as jsxs18 } from "react/jsx-runtime";
var SITE_HOSTNAME = SITE_CONFIG.domain.replace(/^https?:\/\//, "");
var POLICY_CONTENT = {
  privacy: {
    title: "Privacy Policy",
    seoTitle: "Privacy Policy \u2013 Enquiry Data Handling | GO CAB UK",
    description: "Read how GO CAB UK collects, stores, and handles booking enquiry information responsibly in line with UK data protection principles.",
    path: "/privacy-policy",
    sections: [
      {
        heading: "1. Information We Collect",
        body: "When you submit a booking or contact enquiry, we collect journey details (pickup, destination, dates, flight numbers, passenger and luggage counts) alongside contact details (name, email address, and phone number) solely to prepare a quotation and coordinate licensed private hire fulfilment."
      },
      {
        heading: "2. Direct Data Handling",
        body: "Your journey details are handled directly by the GO CAB UK team to check availability across our own fleet, prepare your written quotation, and manage confirmed bookings. We do not sell customer data to third-party advertisers."
      },
      {
        heading: "3. Data Retention & Pre-Launch Notice",
        body: "This frontend preview stores submitted enquiries locally in your browser until live backend hosting is connected. Prior to public launch, final UK GDPR controller details, registered address, retention schedules, and contact channels will be published here."
      },
      {
        heading: "4. Your Rights",
        body: "Under UK GDPR, individuals have the right to request access, correction, or deletion of personal information held about them. Contact details for data protection enquiries will be published prior to commercial launch."
      }
    ]
  },
  terms: {
    title: "Terms & Conditions",
    seoTitle: "Terms & Conditions | GO CAB UK",
    description: "Terms governing booking enquiries, written quotations, direct fleet fulfilment, and passenger responsibilities for GO CAB UK.",
    path: "/terms-and-conditions",
    sections: [
      {
        heading: "1. Booking Enquiry Status",
        body: `Submitting an enquiry through ${SITE_HOSTNAME} does not form a confirmed booking or contract of carriage. A booking is only confirmed once a written quotation is issued, accepted, and confirmed in writing alongside any required payment arrangement.`
      },
      {
        heading: "2. Direct Service & Fleet",
        body: "GO CAB UK operates pre-booked private hire journeys directly using our own fleet and drivers across the United Kingdom. Availability depends on fleet availability for your requested pickup location and date."
      },
      {
        heading: "3. Luggage, Passengers & Vehicle Suitability",
        body: "Passengers must provide accurate passenger, suitcase, hand-bag, and oversized-item counts when submitting enquiries. Licensed drivers may decline carriage if baggage exceeds safe legal capacity for the quoted vehicle."
      },
      {
        heading: "4. Airport Fees, Tolls & Waiting Time",
        body: "Applicable airport drop-off charges, short-stay car park fees, London Congestion Charge, or crossing tolls are specified clearly inside your written quotation before confirmation."
      },
      {
        heading: "5. Legal Review Notice",
        body: "These terms provide a structured launch draft and must be reviewed and completed with registered UK company details prior to accepting paid customer bookings."
      }
    ]
  },
  cancellation: {
    title: "Cancellation Policy",
    seoTitle: "Cancellation Policy | GO CAB UK",
    description: "Cancellation and amendment guidance for unconfirmed enquiries and confirmed private hire journeys arranged through GO CAB UK.",
    path: "/cancellation-policy",
    sections: [
      {
        heading: "1. Unconfirmed Enquiries",
        body: "Because no payment is taken when submitting an enquiry, you may amend or withdraw an enquiry at any time prior to accepting a written quotation with no fee."
      },
      {
        heading: "2. Confirmed Bookings",
        body: "Final cancellation windows, refund percentages, and short-notice amendment terms for confirmed bookings will be stated explicitly on your written quotation and booking confirmation before you pay."
      },
      {
        heading: "3. Flight Delays & Cancellations",
        body: "If your airline reschedules or cancels a flight, notify GO CAB UK directly as soon as possible so pickup arrangements can be adjusted where fleet availability permits."
      }
    ]
  }
};
function PolicyPage({ type }) {
  const content = POLICY_CONTENT[type];
  return /* @__PURE__ */ jsxs18(Fragment14, { children: [
    /* @__PURE__ */ jsx20(
      SeoHead,
      {
        title: content.seoTitle,
        description: content.description,
        canonicalPath: content.path
      }
    ),
    /* @__PURE__ */ jsxs18("div", { className: "mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14", children: [
      /* @__PURE__ */ jsx20(Breadcrumbs, { items: [{ label: "Home", to: "/" }, { label: content.title }] }),
      /* @__PURE__ */ jsx20("h1", { className: "text-3xl sm:text-4xl font-bold tracking-tight text-[#10243A]", children: content.title }),
      /* @__PURE__ */ jsx20("p", { className: "mt-3 text-sm text-[#506072]", children: "Draft policy structure ready for final legal review before commercial launch." }),
      /* @__PURE__ */ jsx20("div", { className: "mt-8 space-y-7 border-t border-[#DCE3EA] pt-8", children: content.sections.map((section) => /* @__PURE__ */ jsxs18("section", { children: [
        /* @__PURE__ */ jsx20("h2", { className: "text-xl font-semibold text-[#10243A]", children: section.heading }),
        /* @__PURE__ */ jsx20("p", { className: "mt-2 text-[15px] leading-relaxed text-[#506072]", children: section.body })
      ] }, section.heading)) })
    ] })
  ] });
}

// src/pages/RouteDetailPage.tsx
import { ExternalLink as ExternalLink4 } from "lucide-react";
import { Fragment as Fragment15, jsx as jsx21, jsxs as jsxs19 } from "react/jsx-runtime";
function RouteDetailPage({ route }) {
  const reverseRoute = route.reverseRouteSlug ? ROUTES.find((r) => r.slug === route.reverseRouteSlug) : void 0;
  const relatedAirportSlugs = route.relatedAirportSlugs ?? (route.relatedAirportSlug ? [route.relatedAirportSlug] : []);
  const relatedAirports = relatedAirportSlugs.map((slug) => AIRPORTS.find((a) => a.slug === slug)).filter((a) => Boolean(a));
  const relatedDestinations = (route.relatedDestinationSlugs ?? []).map((slug) => DESTINATIONS.find((d) => d.slug === slug)).filter((d) => Boolean(d));
  const relatedServices = (route.relatedServiceSlugs ?? []).map((slug) => SERVICES.find((s) => s.slug === slug)).filter((s) => Boolean(s));
  const relatedRoutes = (route.relatedRouteSlugs ?? []).filter((slug) => slug !== route.reverseRouteSlug && slug !== route.slug).map((slug) => ROUTES.find((r) => r.slug === slug)).filter((r) => Boolean(r));
  const canonicalPath = `/routes/${route.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: route.h1,
        description: route.metaDescription,
        url: `${SITE_CONFIG.domain}${canonicalPath}`,
        provider: buildOrganizationSchema(),
        areaServed: { "@type": "Country", name: "United Kingdom" }
      },
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Destinations", path: "/destinations" },
        { name: `${route.from} to ${route.to}`, path: canonicalPath }
      ]),
      ...route.faqs.length > 0 ? [
        {
          "@type": "FAQPage",
          mainEntity: route.faqs.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer }
          }))
        }
      ] : []
    ]
  };
  return /* @__PURE__ */ jsxs19(Fragment15, { children: [
    /* @__PURE__ */ jsx21(
      SeoHead,
      {
        title: route.seoTitle,
        description: route.metaDescription,
        canonicalPath,
        jsonLd
      }
    ),
    /* @__PURE__ */ jsx21("section", { className: "bg-[#F3F6F8] border-b border-[#DCE3EA]", children: /* @__PURE__ */ jsxs19("div", { className: "mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8", children: [
      /* @__PURE__ */ jsx21(
        Breadcrumbs,
        {
          items: [
            { label: "Home", to: "/" },
            { label: "Destinations", to: "/destinations" },
            { label: `${route.from} to ${route.to}` }
          ]
        }
      ),
      /* @__PURE__ */ jsxs19("p", { className: "text-sm font-semibold text-[#0F7E69]", children: [
        route.approximateDistance,
        " \xB7 ",
        route.roadCorridor
      ] }),
      /* @__PURE__ */ jsx21("h1", { className: "mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#10243A]", children: route.h1 }),
      /* @__PURE__ */ jsx21("p", { className: "mt-4 max-w-[68ch] text-base leading-relaxed text-[#506072]", children: route.intro })
    ] }) }),
    /* @__PURE__ */ jsx21("div", { className: "mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8", children: /* @__PURE__ */ jsxs19("div", { className: "grid grid-cols-1 gap-10 lg:grid-cols-12", children: [
      /* @__PURE__ */ jsxs19("div", { className: "lg:col-span-6 space-y-8", children: [
        /* @__PURE__ */ jsxs19("section", { children: [
          /* @__PURE__ */ jsx21("h2", { className: "text-xl font-semibold text-[#10243A]", children: "Route Planning Notes" }),
          /* @__PURE__ */ jsx21("ul", { className: "mt-3 space-y-2.5 text-[15px] leading-relaxed text-[#506072] list-disc pl-5", children: route.planningNotes.map((note) => /* @__PURE__ */ jsx21("li", { children: note }, note)) })
        ] }),
        route.sections?.map((section) => /* @__PURE__ */ jsxs19("section", { className: "space-y-3", children: [
          /* @__PURE__ */ jsx21("h2", { className: "text-xl font-semibold text-[#10243A]", children: section.heading }),
          section.paragraphs.map((paragraph) => /* @__PURE__ */ jsx21(
            "p",
            {
              className: "text-[15px] leading-relaxed text-[#506072]",
              children: paragraph
            },
            paragraph.slice(0, 48)
          )),
          section.bullets && section.bullets.length > 0 && /* @__PURE__ */ jsx21("ul", { className: "space-y-2 text-[15px] leading-relaxed text-[#506072] list-disc pl-5", children: section.bullets.map((item) => /* @__PURE__ */ jsx21("li", { children: item }, item)) })
        ] }, section.heading)),
        /* @__PURE__ */ jsxs19("section", { className: "rounded-lg bg-[#F3F6F8] p-5", children: [
          /* @__PURE__ */ jsx21("h2", { className: "text-base font-semibold text-[#10243A]", children: "Fare Quotation Policy" }),
          /* @__PURE__ */ jsx21("p", { className: "mt-2 text-sm leading-relaxed text-[#506072]", children: "We do not display estimated or invented prices. Submit your travel date, passenger number, and suitcase count so our team can confirm availability across our own fleet and send a clear fixed-fare written quote. No payment is taken when you submit an enquiry." })
        ] }),
        /* @__PURE__ */ jsxs19("section", { className: "space-y-2 text-sm", children: [
          /* @__PURE__ */ jsx21("h2", { className: "text-base font-semibold text-[#10243A]", children: "Related Guides" }),
          /* @__PURE__ */ jsxs19("div", { className: "flex flex-col gap-2", children: [
            reverseRoute && /* @__PURE__ */ jsxs19(
              Link,
              {
                to: `/routes/${reverseRoute.slug}`,
                className: "text-[#0F7E69] font-medium underline underline-offset-4 hover:text-[#10243A]",
                children: [
                  "Return route: ",
                  reverseRoute.from,
                  " to ",
                  reverseRoute.to
                ]
              }
            ),
            relatedRoutes.map((relRoute) => /* @__PURE__ */ jsxs19(
              Link,
              {
                to: `/routes/${relRoute.slug}`,
                className: "text-[#0F7E69] font-medium underline underline-offset-4 hover:text-[#10243A]",
                children: [
                  relRoute.from,
                  " to ",
                  relRoute.to,
                  " route guide"
                ]
              },
              relRoute.slug
            )),
            relatedAirports.map((airport) => /* @__PURE__ */ jsxs19(
              Link,
              {
                to: airport.routePath,
                className: "text-[#0F7E69] font-medium underline underline-offset-4 hover:text-[#10243A]",
                children: [
                  airport.name,
                  " (",
                  airport.iata,
                  ") transfer guide"
                ]
              },
              airport.slug
            )),
            relatedDestinations.map((dest) => /* @__PURE__ */ jsxs19(
              Link,
              {
                to: `/destinations/${dest.slug}`,
                className: "text-[#0F7E69] font-medium underline underline-offset-4 hover:text-[#10243A]",
                children: [
                  dest.city,
                  " private hire transfers"
                ]
              },
              dest.slug
            )),
            route.includeDestinationsHubLink && /* @__PURE__ */ jsx21(
              Link,
              {
                to: "/destinations",
                className: "text-[#0F7E69] font-medium underline underline-offset-4 hover:text-[#10243A]",
                children: "Browse UK destinations & coverage guides"
              }
            ),
            relatedServices.map((service) => /* @__PURE__ */ jsx21(
              Link,
              {
                to: `/services/${service.slug}`,
                className: "text-[#0F7E69] font-medium underline underline-offset-4 hover:text-[#10243A]",
                children: service.title
              },
              service.slug
            )),
            /* @__PURE__ */ jsx21(
              Link,
              {
                to: "/our-fleet",
                className: "text-[#0F7E69] font-medium underline underline-offset-4 hover:text-[#10243A]",
                children: "Compare saloon, estate & MPV vehicles for this route"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxs19("section", { children: [
          /* @__PURE__ */ jsx21("h2", { className: "text-xl font-semibold text-[#10243A]", children: "Route FAQs" }),
          /* @__PURE__ */ jsx21("div", { className: "mt-4", children: /* @__PURE__ */ jsx21(FaqAccordion, { items: route.faqs, idPrefix: route.slug }) })
        ] }),
        route.officialReferences && route.officialReferences.length > 0 && /* @__PURE__ */ jsxs19("section", { className: "border-t border-[#DCE3EA] pt-6", children: [
          /* @__PURE__ */ jsx21("h2", { className: "text-lg font-semibold text-[#10243A]", children: "Official Transport & Road Information" }),
          /* @__PURE__ */ jsx21("ul", { className: "mt-3 space-y-2.5 text-sm", children: route.officialReferences.map((ref) => /* @__PURE__ */ jsxs19("li", { className: "leading-relaxed", children: [
            /* @__PURE__ */ jsxs19(
              "a",
              {
                href: ref.url,
                target: "_blank",
                rel: "noopener noreferrer",
                className: "inline-flex items-center gap-1.5 font-semibold text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
                children: [
                  /* @__PURE__ */ jsx21("span", { children: ref.label }),
                  /* @__PURE__ */ jsx21(ExternalLink4, { className: "h-3.5 w-3.5 shrink-0", "aria-hidden": "true" })
                ]
              }
            ),
            /* @__PURE__ */ jsxs19("span", { className: "text-[#506072]", children: [
              " \u2014 ",
              ref.description
            ] })
          ] }, ref.url)) })
        ] })
      ] }),
      /* @__PURE__ */ jsx21("div", { className: "lg:col-span-6", children: /* @__PURE__ */ jsx21(
        BookingForm,
        {
          id: `route-form-${route.slug}`,
          heading: `Enquire: ${route.from} to ${route.to}`,
          initialPickup: route.from,
          initialDestination: route.to,
          compact: true
        }
      ) })
    ] }) })
  ] });
}

// src/pages/ServiceDetailPage.tsx
import { ArrowRight as ArrowRight6, Check as Check4 } from "lucide-react";
import { Fragment as Fragment16, jsx as jsx22, jsxs as jsxs20 } from "react/jsx-runtime";
var CITY_TO_CITY_SLUGS = [
  "london",
  "manchester",
  "birmingham",
  "bristol",
  "oxford",
  "cambridge",
  "leeds",
  "edinburgh",
  "glasgow"
];
var FEATURED_AIRPORT_SLUGS = [
  "heathrow-airport",
  "gatwick-airport",
  "manchester-airport",
  "birmingham-airport",
  "edinburgh-airport"
];
function ServiceDetailPage({ service }) {
  const recommendedFleet = FLEET_CATEGORIES.filter(
    (v) => service.suggestedVehicles.includes(v.id)
  );
  const featuredAirports = AIRPORTS.filter((a) => FEATURED_AIRPORT_SLUGS.includes(a.slug));
  const cityToCityDestinations = CITY_TO_CITY_SLUGS.map(
    (slug) => DESTINATIONS.find((d) => d.slug === slug)
  ).filter((d) => Boolean(d));
  const canonicalPath = `/services/${service.slug}`;
  const isFamilyService = service.slug === "family-airport-transfers";
  const ogImage = isFamilyService ? `${SITE_CONFIG.domain}/src/assets/images/fleet_mpv7_1797707585476.jpg` : SITE_CONFIG.defaultOgImage;
  const ogImageAlt = isFamilyService ? "Seven-seater MPV private hire vehicle suitable for UK family airport transfers and luggage" : service.slug === "airport-transfers" ? "Dark blue private hire saloon representing how GO CAB UK pre-booked airport transfers work" : `Private hire vehicle for GO CAB UK ${service.title.toLowerCase()}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: service.h1,
        description: service.metaDescription,
        url: `${SITE_CONFIG.domain}${canonicalPath}`,
        provider: buildOrganizationSchema(),
        areaServed: { "@type": "Country", name: "United Kingdom" }
      },
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Our Services", path: "/our-services" },
        { name: service.title, path: canonicalPath }
      ]),
      ...service.faqs.length > 0 ? [
        {
          "@type": "FAQPage",
          mainEntity: service.faqs.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer }
          }))
        }
      ] : []
    ]
  };
  return /* @__PURE__ */ jsxs20(Fragment16, { children: [
    /* @__PURE__ */ jsx22(
      SeoHead,
      {
        title: service.seoTitle,
        description: service.metaDescription,
        canonicalPath,
        ogImage,
        ogImageAlt,
        jsonLd
      }
    ),
    /* @__PURE__ */ jsx22("section", { className: "bg-[#F3F6F8] border-b border-[#DCE3EA]", children: /* @__PURE__ */ jsxs20("div", { className: "mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8", children: [
      /* @__PURE__ */ jsx22(
        Breadcrumbs,
        {
          items: [
            { label: "Home", to: "/" },
            { label: "Our Services", to: "/our-services" },
            { label: service.title }
          ]
        }
      ),
      /* @__PURE__ */ jsx22("h1", { className: "text-3xl sm:text-4xl font-bold tracking-tight text-[#10243A]", children: service.h1 }),
      /* @__PURE__ */ jsx22("p", { className: "mt-4 max-w-[68ch] text-base leading-relaxed text-[#506072]", children: service.intro })
    ] }) }),
    /* @__PURE__ */ jsx22("div", { className: "mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8", children: /* @__PURE__ */ jsxs20("div", { className: "grid grid-cols-1 gap-10 lg:grid-cols-12", children: [
      /* @__PURE__ */ jsxs20("div", { className: "lg:col-span-6 space-y-8", children: [
        service.processSteps && service.processSteps.length > 0 && /* @__PURE__ */ jsxs20("section", { children: [
          /* @__PURE__ */ jsx22("h2", { className: "text-xl font-semibold text-[#10243A]", children: "Step-by-Step Booking Process" }),
          /* @__PURE__ */ jsx22("ol", { className: "mt-4 space-y-4", children: service.processSteps.map((item) => /* @__PURE__ */ jsxs20(
            "li",
            {
              className: "rounded-lg border border-[#DCE3EA] bg-white p-4",
              children: [
                /* @__PURE__ */ jsxs20("p", { className: "text-xs font-semibold text-[#0F7E69] tabular-nums", children: [
                  "Step ",
                  item.step
                ] }),
                /* @__PURE__ */ jsx22("h3", { className: "mt-1 text-base font-semibold text-[#10243A]", children: item.title }),
                /* @__PURE__ */ jsx22("p", { className: "mt-1 text-sm leading-relaxed text-[#506072]", children: item.description })
              ]
            },
            item.step
          )) })
        ] }),
        /* @__PURE__ */ jsxs20("section", { children: [
          /* @__PURE__ */ jsx22("h2", { className: "text-xl font-semibold text-[#10243A]", children: "Ideal For" }),
          /* @__PURE__ */ jsx22("ul", { className: "mt-3 space-y-2 text-[15px] text-[#202B38]", children: service.whoItSuits.map((item) => /* @__PURE__ */ jsxs20("li", { className: "flex items-start gap-2.5", children: [
            /* @__PURE__ */ jsx22(Check4, { className: "h-4 w-4 shrink-0 text-[#0F7E69] mt-1", "aria-hidden": "true" }),
            /* @__PURE__ */ jsx22("span", { children: item })
          ] }, item)) })
        ] }),
        /* @__PURE__ */ jsxs20("section", { children: [
          /* @__PURE__ */ jsx22("h2", { className: "text-xl font-semibold text-[#10243A]", children: "What to Expect" }),
          /* @__PURE__ */ jsx22("ul", { className: "mt-3 space-y-2 text-[15px] text-[#506072] list-disc pl-5", children: service.includedHighlights.map((item) => /* @__PURE__ */ jsx22("li", { children: item }, item)) })
        ] }),
        /* @__PURE__ */ jsxs20("section", { children: [
          /* @__PURE__ */ jsx22("h2", { className: "text-xl font-semibold text-[#10243A]", children: "Typical Vehicle Options" }),
          /* @__PURE__ */ jsx22("div", { className: "mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm", children: recommendedFleet.map((v) => /* @__PURE__ */ jsxs20(
            Link,
            {
              to: `/book?vehicle=${v.id}`,
              className: "font-medium text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]",
              children: [
                v.name,
                " (up to ",
                v.maxPassengers,
                " pax)"
              ]
            },
            v.id
          )) }),
          /* @__PURE__ */ jsxs20("p", { className: "mt-3 text-sm text-[#506072]", children: [
            "Compare passenger and luggage capacities across all vehicle classes on",
            " ",
            /* @__PURE__ */ jsx22(
              Link,
              {
                to: "/our-fleet",
                className: "font-medium text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]",
                children: "our fleet page"
              }
            ),
            "."
          ] })
        ] }),
        service.slug === "city-to-city-transfers" && /* @__PURE__ */ jsxs20("section", { children: [
          /* @__PURE__ */ jsx22("h2", { className: "text-xl font-semibold text-[#10243A]", children: "UK Cities Covered" }),
          /* @__PURE__ */ jsx22("p", { className: "mt-2 text-sm leading-relaxed text-[#506072]", children: "Explore transfer notes and nearby airports for the major UK cities we connect:" }),
          /* @__PURE__ */ jsx22("ul", { className: "mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3", children: cityToCityDestinations.map((dest) => /* @__PURE__ */ jsx22("li", { children: /* @__PURE__ */ jsx22(
            Link,
            {
              to: `/destinations/${dest.slug}`,
              className: "font-medium text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]",
              children: dest.city
            }
          ) }, dest.slug)) })
        ] }),
        service.slug === "long-distance-transfers" && /* @__PURE__ */ jsxs20("section", { children: [
          /* @__PURE__ */ jsx22("h2", { className: "text-xl font-semibold text-[#10243A]", children: "Popular Long-Distance Route Guides" }),
          /* @__PURE__ */ jsx22("ul", { className: "mt-3 divide-y divide-[#DCE3EA] border-t border-b border-[#DCE3EA] text-sm", children: ROUTES.map((route) => /* @__PURE__ */ jsxs20(
            "li",
            {
              className: "flex flex-wrap items-center justify-between gap-2 py-2.5",
              children: [
                /* @__PURE__ */ jsxs20(
                  Link,
                  {
                    to: `/routes/${route.slug}`,
                    className: "font-medium text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]",
                    children: [
                      route.from,
                      " to ",
                      route.to
                    ]
                  }
                ),
                /* @__PURE__ */ jsx22("span", { className: "text-xs text-[#506072]", children: route.approximateDistance })
              ]
            },
            route.slug
          )) })
        ] }),
        service.slug === "private-taxi-transfers" && /* @__PURE__ */ jsxs20("section", { className: "rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] p-5", children: [
          /* @__PURE__ */ jsx22("h2", { className: "text-lg font-semibold text-[#10243A]", children: "Plan Your Journey" }),
          /* @__PURE__ */ jsxs20("p", { className: "mt-2 text-sm leading-relaxed text-[#506072]", children: [
            "Learn more about GO CAB UK and our own fleet on our",
            " ",
            /* @__PURE__ */ jsx22(
              Link,
              {
                to: "/about-us",
                className: "font-medium text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]",
                children: "About Us"
              }
            ),
            " ",
            "page, browse coverage notes across",
            " ",
            /* @__PURE__ */ jsx22(
              Link,
              {
                to: "/destinations",
                className: "font-medium text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]",
                children: "UK destinations"
              }
            ),
            ", or open the",
            " ",
            /* @__PURE__ */ jsx22(
              Link,
              {
                to: "/book",
                className: "font-medium text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]",
                children: "booking enquiry form"
              }
            ),
            " ",
            "to request a written quote."
          ] })
        ] }),
        service.hubLink && /* @__PURE__ */ jsxs20("section", { className: "rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] p-5", children: [
          /* @__PURE__ */ jsx22("h2", { className: "text-lg font-semibold text-[#10243A]", children: service.hubLink.heading ?? "Explore UK Airport Transfers" }),
          service.hubLink.description && /* @__PURE__ */ jsx22("p", { className: "mt-2 text-sm leading-relaxed text-[#506072]", children: service.hubLink.description }),
          /* @__PURE__ */ jsxs20(
            Link,
            {
              to: service.hubLink.to,
              className: "mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F7E69] hover:text-[#10243A] underline underline-offset-4",
              children: [
                /* @__PURE__ */ jsx22("span", { children: service.hubLink.label }),
                /* @__PURE__ */ jsx22(ArrowRight6, { className: "h-4 w-4", "aria-hidden": "true" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxs20("section", { children: [
          /* @__PURE__ */ jsx22("h2", { className: "text-xl font-semibold text-[#10243A]", children: "Popular UK Airport Transfer Guides" }),
          /* @__PURE__ */ jsx22("ul", { className: "mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2", children: featuredAirports.map((a) => /* @__PURE__ */ jsx22("li", { children: /* @__PURE__ */ jsxs20(
            Link,
            {
              to: a.routePath,
              className: "font-medium text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]",
              children: [
                a.name,
                " transfers (",
                a.iata,
                ")"
              ]
            }
          ) }, a.slug)) })
        ] }),
        /* @__PURE__ */ jsxs20("section", { children: [
          /* @__PURE__ */ jsx22("h2", { className: "text-xl font-semibold text-[#10243A]", children: "FAQs" }),
          /* @__PURE__ */ jsx22("div", { className: "mt-4", children: /* @__PURE__ */ jsx22(FaqAccordion, { items: service.faqs, idPrefix: service.slug }) })
        ] })
      ] }),
      /* @__PURE__ */ jsx22("div", { className: "lg:col-span-6", children: /* @__PURE__ */ jsx22(
        BookingForm,
        {
          id: `service-form-${service.slug}`,
          heading: `Request a ${service.title} Quote`,
          compact: true
        }
      ) })
    ] }) })
  ] });
}

// src/pages/ServicesHubPage.tsx
import { ArrowRight as ArrowRight7 } from "lucide-react";
import { Fragment as Fragment17, jsx as jsx23, jsxs as jsxs21 } from "react/jsx-runtime";
var SERVICE_LINK_LABELS = {
  "airport-transfers": "See booking process",
  "private-taxi-transfers": "Explore private taxi transfers",
  "long-distance-transfers": "Explore long-distance transfers",
  "city-to-city-transfers": "Explore city-to-city transfers",
  "family-airport-transfers": "Explore family airport transfers"
};
function ServicesHubPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Our Services", path: "/our-services" }
      ])
    ]
  };
  return /* @__PURE__ */ jsxs21(Fragment17, { children: [
    /* @__PURE__ */ jsx23(
      SeoHead,
      {
        title: "Our Transfer Services \u2013 Airport, Taxi & Intercity | GO CAB UK",
        description: "Explore GO CAB UK services including airport transfers, private taxi journeys, long-distance rides, city-to-city transfers, family MPVs, and corporate travel.",
        canonicalPath: "/our-services",
        jsonLd
      }
    ),
    /* @__PURE__ */ jsxs21("div", { className: "mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14", children: [
      /* @__PURE__ */ jsx23(Breadcrumbs, { items: [{ label: "Home", to: "/" }, { label: "Our Services" }] }),
      /* @__PURE__ */ jsx23("h1", { className: "text-3xl sm:text-4xl font-bold tracking-tight text-[#10243A]", children: "Our Transfer Services" }),
      /* @__PURE__ */ jsx23("p", { className: "mt-3 max-w-[68ch] text-base leading-relaxed text-[#506072]", children: "Every journey booked with GO CAB UK is operated with our own fleet and quoted manually before confirmation, with Heathrow Airport transfers as our primary focus and coverage across the UK." }),
      /* @__PURE__ */ jsxs21("div", { className: "mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3", children: [
        SERVICES.map((service) => /* @__PURE__ */ jsxs21(
          "article",
          {
            className: "flex flex-col rounded-lg border border-[#DCE3EA] bg-white p-6",
            children: [
              /* @__PURE__ */ jsx23("h2", { className: "text-xl font-semibold text-[#10243A]", children: /* @__PURE__ */ jsx23(Link, { to: `/services/${service.slug}`, className: "hover:text-[#0F7E69]", children: service.title }) }),
              /* @__PURE__ */ jsx23("p", { className: "mt-2.5 text-sm leading-relaxed text-[#506072]", children: service.shortDescription }),
              /* @__PURE__ */ jsxs21("div", { className: "mt-auto pt-5 flex flex-wrap items-center gap-x-4 gap-y-2", children: [
                /* @__PURE__ */ jsxs21(
                  Link,
                  {
                    to: `/services/${service.slug}`,
                    className: "inline-flex items-center gap-1 text-sm font-semibold text-[#0F7E69] hover:text-[#10243A]",
                    children: [
                      SERVICE_LINK_LABELS[service.slug] ?? `Explore ${service.title.toLowerCase()}`,
                      " ",
                      /* @__PURE__ */ jsx23(ArrowRight7, { className: "h-4 w-4", "aria-hidden": "true" })
                    ]
                  }
                ),
                service.slug === "airport-transfers" && /* @__PURE__ */ jsx23(
                  Link,
                  {
                    to: "/airport-transfers",
                    className: "text-xs font-medium text-[#506072] hover:text-[#10243A] underline underline-offset-4",
                    children: "UK airport guides"
                  }
                )
              ] })
            ]
          },
          service.slug
        )),
        /* @__PURE__ */ jsxs21("article", { className: "flex flex-col rounded-lg border border-[#DCE3EA] bg-[#F3F6F8] p-6", children: [
          /* @__PURE__ */ jsx23("h2", { className: "text-xl font-semibold text-[#10243A]", children: /* @__PURE__ */ jsx23(Link, { to: "/corporate-travel", className: "hover:text-[#0F7E69]", children: "Corporate Travel" }) }),
          /* @__PURE__ */ jsx23("p", { className: "mt-2.5 text-sm leading-relaxed text-[#506072]", children: "Practical, affordable private hire enquiries for staff airport runs, visiting clients, and multi-city business schedules." }),
          /* @__PURE__ */ jsx23("div", { className: "mt-auto pt-5", children: /* @__PURE__ */ jsxs21(
            Link,
            {
              to: "/corporate-travel",
              className: "inline-flex items-center gap-1 text-sm font-semibold text-[#0F7E69] hover:text-[#10243A]",
              children: [
                "Explore Corporate Travel ",
                /* @__PURE__ */ jsx23(ArrowRight7, { className: "h-4 w-4", "aria-hidden": "true" })
              ]
            }
          ) })
        ] })
      ] }),
      /* @__PURE__ */ jsxs21("section", { className: "mt-14 border-t border-[#DCE3EA] pt-10", children: [
        /* @__PURE__ */ jsx23("h2", { className: "text-2xl font-bold tracking-tight text-[#10243A]", children: "Choosing the Right Service for Your Journey" }),
        /* @__PURE__ */ jsx23("p", { className: "mt-2 max-w-[70ch] text-sm sm:text-base leading-relaxed text-[#506072]", children: "All journeys are managed directly by GO CAB UK using our own fleet and drivers. Submit your pickup, destination, and luggage details to receive a clear written quotation before confirming." }),
        /* @__PURE__ */ jsxs21("div", { className: "mt-6 grid grid-cols-1 gap-6 md:grid-cols-3", children: [
          /* @__PURE__ */ jsxs21("div", { className: "rounded-lg border border-[#DCE3EA] bg-white p-5", children: [
            /* @__PURE__ */ jsx23("h3", { className: "text-base font-semibold text-[#10243A]", children: "Airport Transfers (Heathrow & UK-Wide)" }),
            /* @__PURE__ */ jsxs21("p", { className: "mt-2 text-sm leading-relaxed text-[#506072]", children: [
              "Our primary focus is",
              " ",
              /* @__PURE__ */ jsx23(
                Link,
                {
                  to: "/heathrow-airport-transfers/",
                  className: "font-medium text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]",
                  children: "Heathrow Airport transfers"
                }
              ),
              " ",
              "across Terminals 2, 3, 4 and 5, alongside nine other major UK airports. Share your flight number and terminal so pickup car parks and approach roads are planned clearly in advance."
            ] })
          ] }),
          /* @__PURE__ */ jsxs21("div", { className: "rounded-lg border border-[#DCE3EA] bg-white p-5", children: [
            /* @__PURE__ */ jsx23("h3", { className: "text-base font-semibold text-[#10243A]", children: "Long-Distance & Intercity Travel" }),
            /* @__PURE__ */ jsx23("p", { className: "mt-2 text-sm leading-relaxed text-[#506072]", children: "Skip multiple rail changes and platform transfers when travelling between airports, cities, hotels, or university accommodation. Motorway journeys can include short comfort stops on request\u2014simply note your preference when enquiring." })
          ] }),
          /* @__PURE__ */ jsxs21("div", { className: "rounded-lg border border-[#DCE3EA] bg-white p-5", children: [
            /* @__PURE__ */ jsx23("h3", { className: "text-base font-semibold text-[#10243A]", children: "Family & Group MPV Transfers" }),
            /* @__PURE__ */ jsxs21("p", { className: "mt-2 text-sm leading-relaxed text-[#506072]", children: [
              "Travelling with children, pushchairs, or extra checked suitcases? Choose from Estate and MPV 6, 7 or 8 seater categories on",
              " ",
              /* @__PURE__ */ jsx23(
                Link,
                {
                  to: "/our-fleet",
                  className: "font-medium text-[#0F7E69] underline underline-offset-4 hover:text-[#10243A]",
                  children: "our fleet page"
                }
              ),
              " ",
              "so your whole group and luggage travel together in one direct vehicle."
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs21("div", { className: "mt-7 flex flex-wrap items-center gap-4", children: [
          /* @__PURE__ */ jsx23(
            Link,
            {
              to: "/book",
              className: "inline-flex items-center rounded-md bg-[#0F7E69] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0C6957] transition-colors",
              children: "Request a Written Quote"
            }
          ),
          /* @__PURE__ */ jsx23(
            Link,
            {
              to: "/destinations",
              className: "text-sm font-semibold text-[#10243A] underline underline-offset-4 hover:text-[#0F7E69]",
              children: "Browse UK destinations"
            }
          )
        ] })
      ] })
    ] })
  ] });
}

// src/entry-server.tsx
import { jsx as jsx24 } from "react/jsx-runtime";
function getPublicRoutes() {
  return [
    "/",
    "/book",
    "/airport-transfers",
    "/destinations",
    "/our-fleet",
    "/our-services",
    "/corporate-travel",
    "/about-us",
    "/contact-us",
    "/privacy-policy",
    "/terms-and-conditions",
    "/cancellation-policy",
    ...AIRPORTS.map((a) => a.routePath),
    ...DESTINATIONS.map((d) => `/destinations/${d.slug}`),
    ...ROUTES.map((r) => `/routes/${r.slug}`),
    ...SERVICES.map((s) => `/services/${s.slug}`)
  ];
}
function normalizePath(rawUrl) {
  const parsed = new URL(rawUrl, SITE_CONFIG.domain);
  if (!parsed.pathname || parsed.pathname === "/") return "/";
  const cleaned = parsed.pathname.replace(/\/+$/, "");
  return cleaned === "" ? "/" : cleaned;
}
function resolvePageElement(rawUrl) {
  const pathname = normalizePath(rawUrl);
  if (pathname === "/") return /* @__PURE__ */ jsx24(HomePage, {});
  if (pathname === "/book") return /* @__PURE__ */ jsx24(BookPage, {});
  if (pathname === "/airport-transfers") return /* @__PURE__ */ jsx24(AirportHubPage, {});
  if (pathname === "/destinations") return /* @__PURE__ */ jsx24(DestinationsHubPage, {});
  if (pathname === "/our-fleet") return /* @__PURE__ */ jsx24(FleetPage, {});
  if (pathname === "/our-services") return /* @__PURE__ */ jsx24(ServicesHubPage, {});
  if (pathname === "/corporate-travel") return /* @__PURE__ */ jsx24(CorporateTravelPage, {});
  if (pathname === "/about-us") return /* @__PURE__ */ jsx24(AboutPage, {});
  if (pathname === "/contact-us") return /* @__PURE__ */ jsx24(ContactPage, {});
  if (pathname === "/privacy-policy") return /* @__PURE__ */ jsx24(PolicyPage, { type: "privacy" });
  if (pathname === "/terms-and-conditions") return /* @__PURE__ */ jsx24(PolicyPage, { type: "terms" });
  if (pathname === "/cancellation-policy") return /* @__PURE__ */ jsx24(PolicyPage, { type: "cancellation" });
  const directAirport = AIRPORTS.find((a) => a.routePath.replace(/\/+$/, "") === pathname);
  if (directAirport) {
    return directAirport.slug === "heathrow-airport" ? /* @__PURE__ */ jsx24(HeathrowAirportPage, { airport: directAirport }) : /* @__PURE__ */ jsx24(AirportDetailPage, { airport: directAirport });
  }
  if (pathname.startsWith("/destinations/")) {
    const slug = pathname.slice("/destinations/".length);
    const destination = DESTINATIONS.find((d) => d.slug === slug);
    if (destination) return /* @__PURE__ */ jsx24(DestinationDetailPage, { destination });
  }
  if (pathname.startsWith("/routes/")) {
    const slug = pathname.slice("/routes/".length);
    const route = ROUTES.find((r) => r.slug === slug);
    if (route) return /* @__PURE__ */ jsx24(RouteDetailPage, { route });
  }
  if (pathname.startsWith("/services/")) {
    const slug = pathname.slice("/services/".length);
    const service = SERVICES.find((s) => s.slug === slug);
    if (service) return /* @__PURE__ */ jsx24(ServiceDetailPage, { service });
  }
  return /* @__PURE__ */ jsx24(NotFoundPage, {});
}
function renderRoute(url) {
  const collector = { meta: null };
  const pageElement = resolvePageElement(url);
  const html = renderToString(
    /* @__PURE__ */ jsx24(RouterProvider, { initialUrl: url, children: /* @__PURE__ */ jsx24(SeoCollectorProvider, { collector, children: /* @__PURE__ */ jsx24(Layout, { children: pageElement }) }) })
  );
  return { html, seo: collector.meta };
}
export {
  getPublicRoutes,
  renderRoute
};
