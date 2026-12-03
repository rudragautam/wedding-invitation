"use client";
import type { FxPreset } from "@/lib/particles";
import { fxSet, registerGsap, svgOrigin } from "@/lib/motion";

/**
 * Scroll-scene choreography.
 *
 * Scenes overlap (see `.scene.overlap` in globals.css): while the previous
 * scene is still pinned, the next one is already pinned on top of it and is
 * revealed with a shaped clip-path (portal, arch, sweep, splash, curtains…).
 * After that its own camera/content timeline plays, scrubbed by normal page
 * scrolling. Nothing here prevents or redirects the user's scroll.
 */
export const ENTRY = 0.6; // entry transition length, in viewport heights

const vh = () => window.innerHeight;
const q = <T extends Element = HTMLElement>(root: Element, sel: string) => root.querySelector<T>(sel);

export function sceneTimeline(
  root: HTMLElement,
  opts: { reduced: boolean; fx?: FxPreset; clip?: [string, string]; camFrom?: number; focus?: [number, number]; parallax?: boolean },
) {
  const { gsap, ScrollTrigger } = registerGsap();
  if (opts.fx) {
    const fx = opts.fx;
    ScrollTrigger.create({
      trigger: root, start: "top 45%", end: "bottom 55%",
      onToggle: (s) => { if (s.isActive) fxSet(fx); },
    });
  }
  if (opts.reduced) return null;

  const stage = q(root, ".stage")!;
  const cam = q(root, ".cam");
  if (opts.clip) {
    const t = gsap.timeline({
      scrollTrigger: { trigger: root, start: "top top", end: () => `+=${vh() * ENTRY}`, scrub: 0.3, invalidateOnRefresh: true },
    });
    t.fromTo(stage, { clipPath: opts.clip[0] }, { clipPath: opts.clip[1], ease: "power1.inOut", duration: 1 });
    if (cam) t.fromTo(cam, { scale: opts.camFrom ?? 1.22 }, { scale: 1, ease: "power2.out", duration: 1 }, 0);
  }

  const tl = gsap.timeline({
    defaults: { ease: "power2.out" },
    scrollTrigger: {
      trigger: root,
      start: opts.clip ? () => `top+=${vh() * ENTRY * 0.5} top` : "top top",
      end: "bottom bottom",
      scrub: 0.6,
      invalidateOnRefresh: true,
    },
  });

  // Parallax "camera dolly": deeper layers move less than near ones.
  const [fx, fy] = opts.focus ?? [800, 620];
  const layers: [string, number, number][] = [["sky", 1.03, -1], ["far", 1.07, -2], ["mid", 1.12, -3], ["near", 1.2, -2], ["front", 1.4, 3]];
  for (const [name, s, y] of opts.parallax === false ? [] : layers) {
    const el = q(root, `.layer-${name}`);
    if (!el) continue;
    tl.fromTo(el, { scale: 1, yPercent: 0 }, {
      scale: s, yPercent: y, ease: "none", duration: 10,
      transformOrigin: () => svgOrigin(el, fx, fy),
    }, 0);
  }
  return tl;
}

/** Masked word-by-word rise for every `.w > span` inside `el`. */
export function wordsIn(el: Element | null) {
  return el ? el.querySelectorAll(".w > span") : [];
}
