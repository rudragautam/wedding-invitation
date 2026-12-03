"use client";
/* eslint-disable @next/next/no-img-element -- plain <img> so a photo dropped into /public/photos works without a code change */
import { useState, type CSSProperties, type ReactNode } from "react";
import { photos, type PhotoSlotId } from "@/data/photos";
import "@/styles/photo-slot.css";

/**
 * A swappable, gold-framed photo. Shows /public/photos/<file> whole (contain)
 * over a blurred copy of itself; if the file is missing it shows an ornate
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
              <img className="ps-blur" src={p.src} alt="" aria-hidden="true" loading="lazy" decoding="async" />
              <img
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
