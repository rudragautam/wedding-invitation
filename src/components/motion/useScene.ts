"use client";
import { useEffect, type RefObject } from "react";
import { registerGsap, reducedMotion } from "@/lib/motion";

type Build = (ctx: { reduced: boolean; root: HTMLElement }) => void | (() => void);

/**
 * Runs a GSAP build function scoped to `ref` inside gsap.context, so every
 * tween and ScrollTrigger it creates is reverted on unmount (no leaks on
 * route changes / hot reload).
 */
export function useScene(ref: RefObject<HTMLElement | null>, build: Build) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const { gsap } = registerGsap();
    let extra: void | (() => void);
    const ctx = gsap.context(() => {
      extra = build({ reduced: reducedMotion(), root });
    }, root);
    return () => {
      if (typeof extra === "function") extra();
      ctx.revert();
    };
    // build is intentionally run once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
