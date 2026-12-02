import { useState, useEffect } from 'react';

// Section observer hook
export function useActiveSection(sectionIds: readonly string[]): string {
  const [activeId, setActiveId] = useState(sectionIds[0] || '');

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveId(id);
            }
          });
        },
        // No threshold: sections are >= 1 viewport tall, so a 0.3 ratio inside
        // this 30%-high band is never reached. Fire on enter/leave instead.
        { rootMargin: '-10% 0px -60% 0px' }
      );

      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, [sectionIds]);

  return activeId;
}

// Scroll progress hook
export function useScrollProgress(): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
          const scrollTop = window.scrollY;
          setProgress(scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return progress;
}

/**
 * Story progress: maps the scroll position onto chapters.
 * Returns t in [0, n] where chapter i covers [i, i + 1), measured at a reading
 * line (mid-screen on desktop, lower on mobile where the chart sits on top).
 */
export function useStoryProgress(chapterIds: readonly string[]): number {
  const [t, setT] = useState(0);

  useEffect(() => {
    let raf = 0;
    const compute = () => {
      raf = 0;
      const line = window.innerHeight * (window.innerWidth < 1024 ? 0.78 : 0.5);
      let value = 0;
      chapterIds.forEach((id, i) => {
        const el = document.getElementById(id);
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (line >= r.top) value = i + Math.min(1, (line - r.top) / r.height);
      });
      setT(value);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };

    compute();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(raf);
    };
  }, [chapterIds]);

  return t;
}
