"use client";

import { useEffect } from "react";

// Fades [data-reveal] blocks in as they scroll into view. Content stays fully
// visible without JavaScript or with reduced motion: nothing is hidden until
// this runs and marks the page ready.
export function Reveal() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".enra-page");
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-revealed", "");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 },
    );

    // Anything already on screen at load shows straight away, without a flash.
    const viewportBottom = window.innerHeight;
    for (const el of targets) {
      if (el.getBoundingClientRect().top < viewportBottom * 0.88) {
        el.setAttribute("data-revealed", "");
      } else {
        observer.observe(el);
      }
    }
    root.setAttribute("data-reveal-ready", "");

    return () => observer.disconnect();
  }, []);

  return null;
}
