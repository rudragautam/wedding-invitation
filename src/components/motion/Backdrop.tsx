"use client";
import { useLayoutEffect, useRef } from "react";
import { ART } from "@/lib/art";
import type { EnvName } from "@/lib/art";

const LAYERS = ["sky", "far", "mid", "near", "front"] as const;
const svg = (body: string) =>
  `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">${body}</svg>`;

/**
 * Code-drawn scenery split into depth layers (sky → front) so the scroll
 * "camera" can move them at different speeds. The SVG is generated on the
 * client only when the scene comes near the viewport, which keeps the HTML
 * small; CSS ambient motion is paused while the scene is off-screen.
 */
export function Backdrop({ env, night, eager = false, extra }: { env: EnvName; night?: boolean; eager?: boolean; extra?: string }) {
  const extras = extra ? extra.split(",") : [];
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const scene = root.closest(".scene, .panel-art") as HTMLElement | null;
    let built = false;
    const build = () => {
      if (built) return;
      built = true;
      const data = ART.ENV[env](night);
      for (const name of LAYERS) {
        const el = root.querySelector<HTMLElement>(`.layer-${name}`);
        if (el) el.innerHTML = svg(data[name] || "");
      }
      for (const name of extra ? extra.split(",") : []) {
        const el = root.querySelector<HTMLElement>(`.layer-x-${name}`);
        if (el && data.extra?.[name]) el.innerHTML = svg(data.extra[name]);
      }
    };
    if (eager) build();
    const near = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && build(), { rootMargin: "150% 0px" });
    const on = new IntersectionObserver((es) => es.forEach((e) => scene?.classList.toggle("on", e.isIntersecting)));
    near.observe(root);
    if (scene) on.observe(scene);
    return () => { near.disconnect(); on.disconnect(); };
  }, [env, night, eager, extra]);

  return (
    <div ref={ref} className="backdrop" aria-hidden="true">
      {LAYERS.map((l) => (
        <div key={l} className={`layer layer-${l}`} />
      ))}
      {extras.map((x) => (
        <div key={x} className={`layer layer-x-${x}`} />
      ))}
    </div>
  );
}
