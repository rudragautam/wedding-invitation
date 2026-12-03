"use client";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { FX, FxPreset } from "@/lib/particles";

let registered = false;
export function registerGsap() {
  if (!registered && typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    gsap.defaults({ ease: "power2.out" });
    registered = true;
  }
  return { gsap, ScrollTrigger };
}

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const isMobile = () =>
  typeof window !== "undefined" && window.matchMedia("(max-width: 760px), (pointer: coarse)").matches;

/* One shared particle canvas for the whole page. Scenes switch its preset. */
let fx: FX | null = null;
export const setFxInstance = (f: FX | null) => { fx = f; };
export const fxSet = (p: FxPreset) => fx?.set(p);
export const fxBurst = (x: number, y: number, n: number, p?: FxPreset) => fx?.burst(x, y, n, p);

/** Map an SVG (1600×1000, xMidYMax slice) point to a CSS transform-origin inside an element. */
export function svgOrigin(el: Element, x: number, y: number) {
  const r = el.getBoundingClientRect();
  const s = Math.max(r.width / 1600, r.height / 1000);
  const ox = r.width / 2 + (x - 800) * s;
  const oy = r.height - (1000 - y) * s;
  return `${ox}px ${oy}px`;
}
