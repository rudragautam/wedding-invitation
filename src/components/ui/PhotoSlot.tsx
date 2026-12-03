"use client";
/* eslint-disable @next/next/no-img-element -- plain <img> so a photo dropped into /public/photos works without a code change */
import { useCallback, useState, type CSSProperties, type ReactNode } from "react";
import { photos, type PhotoSlotId } from "@/data/photos";
import "@/styles/photo-slot.css";

/**
 * Tiny (32px wide) copy of a local photo from the Next image optimizer. Stretched
 * to fill the frame, the browser's upscaling makes it a soft blur — far cheaper
 * on phones than a CSS `filter: blur()` over the full-size picture.
 */
const tinySrc = (src: string) =>
  src.startsWith("/") && !src.startsWith("//") ? `/_next/image?url=${encodeURIComponent(src)}&w=32&q=75` : null;

/**
 * A swappable, gold-framed photo. Shows /public/photos/<file> whole (contain)
 * over a soft, blurry copy of itself; if the file is missing it shows an ornate
 * "coming soon" frame. Pass `icon` to decorate the placeholder.
 */
export function PhotoSlot({
  slot,
  aspect = "4 / 5",
  icon,
  className = "",
  showLabel = true,
  tone = "maroon",
}: {
  slot: PhotoSlotId;
  /** CSS aspect-ratio of the frame window. */
  aspect?: string;
  icon?: ReactNode;
  className?: string;
  showLabel?: boolean;
  tone?: "maroon" | "emerald" | "turmeric";
}) {
  const p = photos[slot];
  const [state, setState] = useState<"loading" | "ok" | "missing">("loading");
  const tiny = tinySrc(p.src);
  // A cached photo can finish loading before React hydrates, so onLoad never
  // fires and the sharp picture stays hidden behind the blurry backdrop.
  // Check the element itself as soon as it is attached.
  const imgRef = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete) setState(img.naturalWidth > 0 ? "ok" : "missing");
  }, []);

  return (
    <figure className={`ps ps-${tone} ${className}`} style={{ "--ps-ar": aspect } as CSSProperties} data-state={state}>
      <div className="ps-frame">
        <span className="ps-corner ps-tl" aria-hidden="true" />
        <span className="ps-corner ps-tr" aria-hidden="true" />
        <span className="ps-corner ps-bl" aria-hidden="true" />
        <span className="ps-corner ps-br" aria-hidden="true" />
        <div className="ps-window">
          {state !== "missing" && (
            <>
              {tiny && <img className="ps-blur" src={tiny} alt="" aria-hidden="true" loading="lazy" decoding="async" />}
              <img
                ref={imgRef}
                className="ps-img"
                src={p.src}
                alt={p.alt}
                loading="lazy"
                decoding="async"
                onLoad={() => setState("ok")}
                onError={() => setState("missing")}
              />
              <span className="ps-glint" aria-hidden="true" />
            </>
          )}
          {state === "missing" && (
            <div className="ps-empty" role="img" aria-label={p.placeholder}>
              <div className="ps-empty-icon" aria-hidden="true">{icon ?? "✿"}</div>
              <div className="ps-empty-text">{p.placeholder}</div>
            </div>
          )}
        </div>
      </div>
      {showLabel && <figcaption className="ps-label">{p.label}</figcaption>}
    </figure>
  );
}
