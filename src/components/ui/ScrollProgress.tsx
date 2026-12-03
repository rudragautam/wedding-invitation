"use client";
import { useEffect, useRef } from "react";
import { registerGsap, reducedMotion } from "@/lib/motion";

/** Thin gold reading-progress line at the top of the screen. */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const { gsap, ScrollTrigger } = registerGsap();
    const el = ref.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: (s) => gsap.set(el, { scaleX: s.progress }),
    });
    if (reducedMotion()) gsap.set(el, { scaleX: 0 });
    return () => st.kill();
  }, []);
  return <div ref={ref} className="progress" aria-hidden="true" />;
}
