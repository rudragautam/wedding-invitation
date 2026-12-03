"use client";
import { useEffect, useRef } from "react";
import { createFX } from "@/lib/particles";
import { reducedMotion, setFxInstance } from "@/lib/motion";

/** Fixed, pointer-transparent particle canvas shared by all scenes. Off for reduced motion. */
export function FxCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ref.current || reducedMotion()) return;
    const fx = createFX(ref.current);
    setFxInstance(fx);
    return () => { setFxInstance(null); fx.destroy(); };
  }, []);
  return <canvas ref={ref} className="fx-canvas" aria-hidden="true" />;
}
