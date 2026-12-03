import { ImageResponse } from "next/og";
import { wedding, weddingEvent } from "@/data/wedding";
import seo from "@/../content/ui/seo.json";

/** Replaces {name} placeholders in an editable string. */
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in v ? String(v[k]) : m));


export const alt = fill(seo.imageAlt, { bride: wedding.bride, groom: wedding.groom });
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Code-drawn preview card for WhatsApp / social shares (no photos, no external images).
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center",
          background: "radial-gradient(circle at 50% 40%, #741f32 0%, #4a1425 55%, #21171a 100%)",
        }}
      >
        <div
          style={{
            position: "absolute", top: 28, left: 28, right: 28, bottom: 28, display: "flex",
            border: "3px solid #c5a46d", borderRadius: 24,
          }}
        />
        <div
          style={{
            position: "absolute", top: 42, left: 42, right: 42, bottom: 42, display: "flex",
            border: "1px solid rgba(231,212,166,.5)", borderRadius: 16,
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", color: "#f6f0e5" }}>
          <div style={{ fontSize: 26, letterSpacing: 10, color: "#e7d4a6", textTransform: "uppercase" }}>
            {fill(seo.imageInviteLine, { familyName: wedding.familyName })}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 36, marginTop: 30, fontSize: 108, color: "#e7d4a6" }}>
            <span>{wedding.bride}</span>
            <span style={{ fontSize: 64, color: "#d8a9a2" }}>&</span>
            <span>{wedding.groom}</span>
          </div>
          <div style={{ width: 360, height: 2, background: "#c5a46d", marginTop: 28 }} />
          <div style={{ fontSize: 34, marginTop: 28, color: "#f6f0e5" }}>
            {fill(seo.imageDateLine, { date: weddingEvent.dateLabel, city: weddingEvent.city })}
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
