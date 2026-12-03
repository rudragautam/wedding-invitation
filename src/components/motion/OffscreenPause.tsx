"use client";
import { useEffect } from "react";

/**
 * Performance: pauses every CSS animation inside a section while that section
 * is well away from the screen (marks it with data-off; see globals.css).
 * Hundreds of looping twinkles/petals otherwise keep the phone busy all the time.
 */
export function OffscreenPause() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("main > section, main > div > section"));
    if (!els.length || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) e.target.removeAttribute("data-off");
          else e.target.setAttribute("data-off", "");
        }
      },
      { rootMargin: "35% 0px 35% 0px" },
    );
    els.forEach((el) => {
      el.setAttribute("data-off", "");
      io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  return null;
}
