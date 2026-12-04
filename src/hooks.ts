import { useEffect, useState } from "react";

/** Reactive media query, correct on first render (no layout flash). */
export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches,
  );

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}

/** Phones get a tighter crop of each landscape. */
export const useNarrow = () => useMediaQuery("(max-width: 640px)");

/**
 * Page-level motion, set up once:
 *  - [data-reveal]  fades up once at 15% intersection
 *  - [data-inview] lets ambient loops run only while on screen
 */
export function usePageMotion() {
  useEffect(() => {
    const revealIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          revealIO.unobserve(entry.target);
        }
      },
      { threshold: 0.15 },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => revealIO.observe(el));

    const sceneIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle("is-inview", entry.isIntersecting);
        }
      },
      { threshold: 0.02 },
    );
    document.querySelectorAll("[data-inview]").forEach((el) => sceneIO.observe(el));

    return () => {
      revealIO.disconnect();
      sceneIO.disconnect();
    };
  }, []);
}
