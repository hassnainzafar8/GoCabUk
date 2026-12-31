import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ScrollMotionProps {
  pathname: string;
}

/**
 * ScrollMotion
 * - Homepage (`/`): Full scroll story using existing sections in their exact order,
 *   featuring a top progress line, a smoothly moving car indicator travelling across
 *   the progress track, subtle GPU-only transform reveals, and light hero/section parallax.
 * - All other public pages: simple fade + slight vertical slide reveals on sections.
 * - Strictly progressive enhancement: content remains 100% visible if animation fails,
 *   zero scroll hijacking, cleans up with gsap.context() on every route change,
 *   and respects prefers-reduced-motion.
 */
export function ScrollMotion({ pathname }: ScrollMotionProps) {
  const progressLineRef = useRef<HTMLDivElement | null>(null);
  const progressCarRef = useRef<HTMLDivElement | null>(null);
  const isHome = pathname === '/';

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isAdmin = pathname.startsWith('/admin');
    if (isAdmin) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const mainEl = document.getElementById('main-content');
    if (!mainEl) return;

    let ctx: gsap.Context | null = null;
    try {
      ctx = gsap.context(() => {
        if (isHome) {
          // 1. Progress line & moving car along the homepage scroll story
          if (progressLineRef.current) {
            gsap.fromTo(
              progressLineRef.current,
              { scaleX: 0 },
              {
                scaleX: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: mainEl,
                  start: 'top top',
                  end: 'bottom bottom',
                  scrub: 0.25,
                },
              }
            );
          }

          if (progressCarRef.current) {
            gsap.fromTo(
              progressCarRef.current,
              { x: '0vw' },
              {
                x: 'calc(100vw - 48px)',
                ease: 'none',
                scrollTrigger: {
                  trigger: mainEl,
                  start: 'top top',
                  end: 'bottom bottom',
                  scrub: 0.25,
                },
              }
            );
          }

          // 2. Light parallax on hero image (transform only)
          const heroMedia = mainEl.querySelector<HTMLElement>('[data-parallax="hero-media"]');
          if (heroMedia) {
            gsap.fromTo(
              heroMedia,
              { y: 0 },
              {
                y: 24,
                ease: 'none',
                scrollTrigger: {
                  trigger: heroMedia,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: true,
                },
              }
            );
          }

          // 3. Homepage section reveals (never hides section 0 hero)
          const sections = Array.from(mainEl.querySelectorAll<HTMLElement>('section')).slice(1);
          sections.forEach((sec) => {
            gsap.from(sec, {
              opacity: 0,
              y: 24,
              duration: 0.6,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: sec,
                start: 'top 88%',
                once: true,
              },
            });
          });
        } else {
          // Simple fade and slide reveals for all inner pages
          const sections = Array.from(mainEl.querySelectorAll<HTMLElement>('section')).slice(1);
          sections.forEach((sec) => {
            gsap.from(sec, {
              opacity: 0,
              y: 16,
              duration: 0.45,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: sec,
                start: 'top 90%',
                once: true,
              },
            });
          });
        }
      }, mainEl);

      // Refresh ScrollTrigger after lazy content settles
      const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => {
        cancelAnimationFrame(rafId);
        ctx?.revert();
      };
    } catch {
      ctx?.revert();
      return undefined;
    }
  }, [pathname, isHome]);

  if (!isHome) return null;

  return (
    <div
      aria-hidden="true"
      className="scroll-story-track pointer-events-none fixed left-0 right-0 top-0 z-50"
    >
      <div
        ref={progressLineRef}
        className="scroll-story-line h-full w-full origin-left"
        style={{ transform: 'scaleX(0)' }}
      />
      <div
        ref={progressCarRef}
        className="scroll-story-car"
      >
        <svg
          width="32"
          height="16"
          viewBox="0 0 32 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M3 10.5L5.5 5.2C6.1 3.9 7.4 3 8.9 3H19.4C20.9 3 22.3 3.8 23 5.1L25.2 9H28.5C29.9 9 31 10.1 31 11.5V12H1V11.5C1 10.9 1.4 10.5 2 10.5H3Z"
            fill="#0B1F3A"
          />
          <path
            d="M8.5 5H18.5C19.2 5 19.9 5.4 20.3 6L21.8 8.5H6.8L8.5 5Z"
            fill="#F8F7F3"
            fillOpacity="0.88"
          />
          <circle cx="8" cy="12.5" r="2.5" fill="#FFB81C" stroke="#0B1F3A" strokeWidth="1" />
          <circle cx="24" cy="12.5" r="2.5" fill="#FFB81C" stroke="#0B1F3A" strokeWidth="1" />
        </svg>
      </div>
    </div>
  );
}
