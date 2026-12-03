"use client";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { MapPin, RotateCcw } from "lucide-react";
import { SceneShell } from "./SceneShell";
import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { useScene } from "@/components/motion/useScene";
import { copy, wedding, weddingEvent } from "@/data/wedding";
import { ART } from "@/lib/art";
import { fxBurst, fxSet, reducedMotion, registerGsap } from "@/lib/motion";
import { sceneTimeline } from "@/lib/scene";
import "@/styles/wedding-card.css";
import ui from "@/../content/ui/wedding.json";

/** Replaces {name} placeholders in an editable string. */
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in v ? String(v[k]) : m));

/* ------------------------------------------------------------------ *
 * Card text, all derived from data/wedding.ts                          *
 * ------------------------------------------------------------------ */

/** "11 DECEMBER 2026" — formatted from the ISO date in the venue's time zone. */
const datePill = weddingEvent.dateTime
  ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })
      .format(new Date(weddingEvent.dateTime))
      .toUpperCase()
  : weddingEvent.dateLabel;
/** "With love, Singh Family" → ["With love,", "Singh Family"] for the two-line plaque. */
const signoff = (() => {
  const s: string = copy.invitation.signoff;
  const i = s.indexOf(",");
  return i > 0 ? [s.slice(0, i + 1), s.slice(i + 1).trim()] : [s];
})();
const [couple1, couple2] = wedding.parentCouples;
const blessingLine = (() => {
  // "With the Blessings of Our Beloved Parents" → sentence case, as printed on the card.
  const s: string = copy.parents.eyebrow;
  return s.charAt(0) + s.slice(1).toLowerCase();
})();

/** "Smt. Lakshmi & Shri Ajay Singh" → two balanced lines, broken after the "&". */
function Couple({ names }: { names: string }) {
  const i = names.indexOf("& ");
  if (i < 0) return <span>{names}</span>;
  return <span>{names.slice(0, i + 1)}<br />{names.slice(i + 2)}</span>;
}

/* ------------------------------------------------------------------ *
 * Hindu wedding motifs (SVG strings): kalash, mango-leaf toran,        *
 * banana leaves, rangoli. Shared with BrideSection.                    *
 * ------------------------------------------------------------------ */

const AX = ART as typeof ART & {
  swag(x1: number, x2: number, y: number, sag: number, r?: number, kind?: "mari" | "rose"): string;
  strand(x: number, y0: number, L: number, kind?: "mari" | "rose" | "jasmine", r?: number, end?: "bell" | "rose" | ""): string;
  mari(x: number, y: number, r: number, c?: [string, string]): string;
};
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Kalash with mango leaves and a coconut. Centre (0,0); spans about x ±32, y -62…46. */
export const KALASH = (() => {
  let s = "";
  [-62, -34, -10, 10, 34, 62].forEach((a, i) => {
    s += `<path d="M0 -14C8 -25 7 -42 0 -54C-7 -42 -8 -25 0 -14Z" fill="${i % 2 ? "#4f8a32" : "#3d7228"}" stroke="#2b5a1c" stroke-width=".8" transform="rotate(${a} 0 -14)"/>`;
  });
  s += `<path d="M-15 -13Q0 -5 15 -13L10 -24H-10Z" fill="#c8202e"/><path d="M-12 -15Q0 -9 12 -15" stroke="#ffcf3a" stroke-width="1.2" fill="none"/>`;
  s += `<ellipse cx="0" cy="-30" rx="10.5" ry="12.5" fill="#8a5426"/><path d="M-6 -40Q0 -45 6 -40M-8 -33Q0 -37 8 -33" stroke="#5b3416" stroke-width="1.1" fill="none"/>`;
  s += `<ellipse cx="0" cy="-13" rx="16" ry="3.8" fill="url(#gGold)" stroke="#8a6a22" stroke-width=".8"/>`;
  s += `<path d="M-9 -12H9L11 -4H-11Z" fill="url(#gGold)" stroke="#8a6a22" stroke-width=".8"/>`;
  s += `<path d="M-11 -4C-35 2 -35 34 -14 42H14C35 34 35 2 11 -4Z" fill="url(#gGold)" stroke="#8a6a22" stroke-width="1"/>`;
  s += `<path d="M-27 10Q0 19 27 10" stroke="#c8202e" stroke-width="3.2" fill="none"/><path d="M-28 15Q0 24 28 15" stroke="#ffcf3a" stroke-width="1.4" fill="none"/>`;
  s += `<circle cx="0" cy="29" r="4" fill="#c8202e"/><circle cx="0" cy="29" r="1.6" fill="#ffcf3a"/>`;
  s += `<path d="M-18 4Q-22 18 -15 30" stroke="#fff6d0" stroke-width="2" fill="none" opacity=".45"/>`;
  s += `<ellipse cx="0" cy="43" rx="16" ry="3.2" fill="#8a6a22"/>`;
  return s;
})();

/** Gold-only kalash (for the seal medallion). Same geometry as KALASH. */
const KALASH_GOLD = `<g fill="none" stroke="#f8e6a8" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
  <path d="M-11 -4C-35 2 -35 34 -14 42H14C35 34 35 2 11 -4Z"/><path d="M-9 -12H9L11 -4H-11Z"/><ellipse cx="0" cy="-13" rx="16" ry="3.8"/>
  <ellipse cx="0" cy="-30" rx="10.5" ry="12.5"/><path d="M-27 12Q0 21 27 12"/>
  <path d="M-14 -16C-24 -20 -30 -30 -32 -38C-24 -34 -18 -26 -14 -16ZM14 -16C24 -20 30 -30 32 -38C24 -34 18 -26 14 -16Z"/>
  </g><circle cx="0" cy="28" r="4" fill="#f8e6a8"/>`;

/** Mango-leaf + marigold toran for the top edge. viewBox 0 0 1200 90. */
export const TORAN = (() => {
  let s = `<rect x="0" y="3" width="1200" height="6" rx="3" fill="url(#gGold)"/>`;
  for (let x = 10, i = 0; x < 1200; x += 22, i++) {
    const L = 30 + (i % 3) * 4, a = i % 2 ? 5 : -5;
    s += `<g transform="translate(${x} 8) rotate(${a})"><path d="M0 0C8 ${r2(L * .3)} 7 ${r2(L * .75)} 0 ${L}C-7 ${r2(L * .75)} -8 ${r2(L * .3)} 0 0Z" fill="${i % 2 ? "#4f8a32" : "#3a6d25"}"/><path d="M0 2V${L - 3}" stroke="#2b5a1c" stroke-width=".9"/></g>`;
  }
  for (let i = 0; i < 5; i++) s += AX.swag(i * 240, (i + 1) * 240, 10, 40, 8.5, "mari");
  for (let i = 0; i <= 5; i++) s += AX.mari(i * 240, 10, 12, ["#e0435a", "#931329"]);
  return s;
})();

/** Three banana leaves rising from the bottom-left. viewBox 0 0 120 320. */
export const BANANA = (() => {
  const leaf = (a: number, L: number, w: number, c: string) => {
    let ribs = "";
    for (let t = .16; t < .92; t += .09) ribs += `<path d="M0 ${r2(-L * t)}l${r2(-w * .8)} ${r2(-L * .05)}M0 ${r2(-L * t)}l${r2(w * .8)} ${r2(-L * .05)}"/>`;
    return `<g transform="translate(34 320) rotate(${a})"><path d="M0 0C${-w} ${r2(-L * .25)} ${r2(-w * 1.1)} ${r2(-L * .75)} 0 ${-L}C${r2(w * 1.1)} ${r2(-L * .75)} ${w} ${r2(-L * .25)} 0 0Z" fill="${c}"/>` +
      `<g stroke="#2b5a1c" stroke-width=".7" opacity=".55">${ribs}</g><path d="M0 0V${-L}" stroke="#c9d98a" stroke-width="2"/></g>`;
  };
  return leaf(-14, 300, 22, "#3d7a2a") + leaf(16, 250, 20, "#4f8f34") + leaf(2, 200, 18, "#5fa03c");
})();

/** Floor rangoli (flat, viewBox -100 -100 200 200); squashed for perspective in CSS (.wm-rg-squash). */
export const RANGOLI = (() => {
  const ring = (n: number, R: number, rx: number, ry: number, c: string[]) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * 360;
      return `<ellipse cx="0" cy="${-R}" rx="${rx}" ry="${ry}" fill="${c[i % c.length]}" transform="rotate(${r2(a)})"/>`;
    }).join("");
  let s = `<circle r="96" fill="#7a0c1e" opacity=".55"/><circle r="92" fill="none" stroke="#ffd23f" stroke-width="2" stroke-dasharray="3 4"/>`;
  s += ring(20, 74, 8, 17, ["#ff8f1f", "#d42a45"]) + `<circle r="58" fill="#fff6e0" opacity=".9"/>`;
  s += ring(12, 44, 9, 14, ["#ffd23f", "#e0435a", "#4f8a32"]) + `<circle r="30" fill="#c8202e"/>`;
  s += ring(8, 18, 6, 10, ["#fff3b0", "#ffb31a"]) + `<circle r="7" fill="#ffd23f"/>`;
  s += Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return `<circle cx="${r2(Math.cos(a) * 86)}" cy="${r2(Math.sin(a) * 86)}" r="2.6" fill="#fffaf0"/>`; }).join("");
  // Spun as one composited HTML layer (see .wm-rg-spin), squashed by its HTML parent.
  return s;
})();

const DIYA = ART.diya(0, 0, 1);
const STRAND = AX.strand(20, 0, 420, "mari", 9, "bell");

/** Paisley (ambi) for the shagun envelope corners. */
const Ambi = ({ x, y, m = 1 }: { x: number; y: number; m?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${m} 1)`} fill="none" stroke="#f3d98c" strokeLinecap="round">
    <path d="M0 0C-10 -2 -13 -16 -3 -23C5 -28 15 -22 12 -12C10 -5 5 -2 0 0Z" strokeWidth=".7" />
    <path d="M2 -6C-4 -7 -6 -15 0 -18C5 -20 9 -16 7 -12" strokeWidth=".45" opacity=".8" />
    <circle cx="3" cy="-13" r="1.2" fill="#f3d98c" />
    {[[-14, -8], [-12, -18], [-5, -28], [7, -29], [17, -21]].map(([a, b]) => <circle key={`${a}${b}`} cx={a} cy={b} r=".7" fill="#f3d98c" />)}
  </g>
);

/**
 * Blurred mandap photographs as scenery (stock photos with small watermarks —
 * they are always shown softly blurred, never sharp). Also marks the scene
 * as on-screen so its CSS ambient motion runs only while visible.
 */
export function MandapBackdrop({ photos, className = "" }: { photos: ("mandap-1" | "mandap-2")[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const scene = ref.current?.closest(".scene");
    if (!scene) return;
    const io = new IntersectionObserver(([e]) => scene.classList.toggle("on", e.isIntersecting));
    io.observe(scene);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`mb-bg ${className}`} aria-hidden="true">
      {photos.map((p, i) => (
        <div key={p} className={`mb-photo mb-p${i + 1}`}>
          <div className="mb-kb">
            {/* Pre-blurred copies (sharp, from the originals) — no runtime CSS blur. */}
            <Image src={`/assets/media/${p}-blur.jpg`} alt="" fill unoptimized style={{ objectFit: "cover" }} />
          </div>
        </div>
      ))}
      <span className="mb-warm" />
    </div>
  );
}

/** Mandap dressing drawn over the photos: toran, gold pillars, banana leaves, kalash, diyas, rangoli, fire glow, bokeh. */
export function MandapDecor({ toran = true, rangoli = true }: { toran?: boolean; rangoli?: boolean }) {
  return (
    <div className="wm-decor" aria-hidden="true">
      <span className="wm-fire" />
      {Array.from({ length: 12 }, (_, i) => (
        <i key={i} className="wm-bokeh" style={{ left: `${(i * 37 + 7) % 100}%`, top: `${(i * 23 + 11) % 62}%`, "--d": `${-i * 0.9}s`, "--s": `${10 + (i % 4) * 7}px` } as CSSProperties} />
      ))}
      <span className="wm-pillar l" />
      <span className="wm-pillar r" />
      <svg className="wm-strand l" viewBox="0 0 40 460" dangerouslySetInnerHTML={{ __html: STRAND }} />
      <svg className="wm-strand r" viewBox="0 0 40 460" dangerouslySetInnerHTML={{ __html: STRAND }} />
      <svg className="wm-banana l" viewBox="0 0 120 320" dangerouslySetInnerHTML={{ __html: BANANA }} />
      <svg className="wm-banana r" viewBox="0 0 120 320" dangerouslySetInnerHTML={{ __html: BANANA }} />
      <svg className="wm-kalash l" viewBox="-40 -64 80 112" dangerouslySetInnerHTML={{ __html: KALASH }} />
      <svg className="wm-kalash r" viewBox="-40 -64 80 112" dangerouslySetInnerHTML={{ __html: KALASH }} />
      {rangoli && (
        <div className="wm-rangoli">
          <div className="wm-rg-squash">
            <svg className="wm-rg-spin" viewBox="-100 -100 200 200" dangerouslySetInnerHTML={{ __html: RANGOLI }} />
          </div>
        </div>
      )}
      {(["l", "r"] as const).map((side) => (
        <div key={side} className={`wm-diyas ${side}`}>
          {[0, 1, 2].map((i) => <svg key={i} viewBox="-42 -48 84 70" dangerouslySetInnerHTML={{ __html: DIYA }} />)}
        </div>
      ))}
      {toran && (
        <div className="wm-toran">
          <svg viewBox="0 0 1200 90" dangerouslySetInnerHTML={{ __html: TORAN }} />
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Drawn card ornaments (SVG): marigold swags, roses, gold filigree     *
 * ------------------------------------------------------------------ */

type Pt = [number, number];
const quad = (a: Pt, c: Pt, b: Pt, t: number): Pt => [
  (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0],
  (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1],
];

/** A marigold string along a quadratic curve. */
function Strand({ a, c, b, r = 1.7, n }: { a: Pt; c: Pt; b: Pt; r?: number; n: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = quad(a, c, b, i / (n - 1));
        return <circle key={i} cx={x} cy={y} r={r} fill={i % 3 === 1 ? "url(#wc-mg2)" : "url(#wc-mg1)"} stroke="#b9530c" strokeWidth=".28" strokeDasharray=".45 .3" />;
      })}
    </g>
  );
}

/** Stylised red rose (unit radius) with two leaves. */
function Rose({ x, y, s, rot = 0 }: { x: number; y: number; s: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M.55 .45Q1.9 .2 2.35 1.2Q1.3 1.45.55 .45Z" fill="#3f6b2e" />
      <path d="M-.5 .55Q-1.6 1.6-2.4.9Q-1.6.1-.5.55Z" fill="#4e7a3a" />
      <circle r="1" fill="#8e0c1f" />
      <path d="M-.96.15A.97.97 0 0 0 .96.15Q0 .62-.96.15Z" fill="#6a0815" />
      <circle cx=".04" cy="-.06" r=".74" fill="#b3172b" />
      <circle cx=".04" cy="-.1" r=".46" fill="#c8243a" />
      <g fill="none" stroke="#6a0815" strokeWidth=".07" strokeLinecap="round">
        <path d="M-.66-.05Q0-.8.68-.08" />
        <path d="M-.48.22Q.02.55.5.18" />
        <path d="M-.2-.05A.22.22 0 1 1 .12.16A.13.13 0 1 1 .02-.1" />
      </g>
      <path d="M-.5-.5Q-.1-.86.42-.6" fill="none" stroke="#ff8a96" strokeWidth=".07" opacity=".55" />
    </g>
  );
}

/** Tiny white jasmine sprinkles. */
const Breath = ({ pts }: { pts: Pt[] }) => (
  <g fill="#fffaf0" stroke="#e8dcc0" strokeWidth=".12">
    {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? .55 : .75} />)}
  </g>
);

/** Gold corner filigree, drawn for the top-left corner (mirror with transform). */
const Filigree = () => (
  <g fill="none" stroke="#b8892e" strokeWidth=".35" strokeLinecap="round">
    <path d="M7 24Q7 11 14 9Q20 7.5 20 12Q20 15 17 15Q15 15 15.4 13" />
    <path d="M7 30Q8.5 20 12 17.5Q14 16 15.5 17" />
    <path d="M11 34Q10.5 27 13.5 23.5" opacity=".7" />
    <circle cx="15.4" cy="13" r=".55" fill="#b8892e" />
  </g>
);

/** Top half of the unfolded card: marigold swags + roses + filigree. viewBox 100 × 83.33. */
const TopArt = () => (
  <svg className="inv-art" viewBox="0 0 100 83.33" aria-hidden="true">
    <defs>
      <radialGradient id="wc-mg1"><stop offset="0" stopColor="#ffd45e" /><stop offset=".65" stopColor="#f5a623" /><stop offset="1" stopColor="#e0761a" /></radialGradient>
      <radialGradient id="wc-mg2"><stop offset="0" stopColor="#ffb347" /><stop offset=".6" stopColor="#ef7d1a" /><stop offset="1" stopColor="#c95510" /></radialGradient>
    </defs>
    <g opacity=".9"><Filigree /></g>
    <g transform="translate(100 0) scale(-1 1)" opacity=".9"><Filigree /></g>
    <Strand a={[2, 2]} c={[18, 22]} b={[38, 1]} n={17} />
    <Strand a={[98, 2]} c={[82, 22]} b={[62, 1]} n={17} />
    <Strand a={[14, 1]} c={[26, 13]} b={[44, -1]} r={1.35} n={14} />
    <Strand a={[86, 1]} c={[74, 13]} b={[56, -1]} r={1.35} n={14} />
    <Strand a={[3, 3]} c={[2.4, 30]} b={[3.4, 56]} r={1.55} n={19} />
    <Strand a={[97, 3]} c={[97.6, 30]} b={[96.6, 56]} r={1.55} n={19} />
    <Rose x={3.4} y={58.4} s={1.9} rot={10} />
    <Rose x={96.6} y={58.4} s={1.9} rot={-10} />
    <Rose x={38} y={1.4} s={1.5} rot={20} />
    <Rose x={62} y={1.4} s={1.5} rot={-20} />
    <Breath pts={[[13, 3.5], [16.5, 6], [10, 9], [87, 3.5], [83.5, 6], [90, 9], [21, 4], [79, 4]]} />
    <Rose x={4.2} y={4.2} s={4.4} rot={-15} />
    <Rose x={11.5} y={2.4} s={3} rot={30} />
    <Rose x={95.8} y={4.2} s={4.4} rot={15} />
    <Rose x={88.5} y={2.4} s={3} rot={-30} />
  </svg>
);

/** Bottom half: a kalash on each side + rose corners. viewBox 100 × 83.33. */
const BotArt = () => (
  <svg className="inv-art" viewBox="0 0 100 83.33" aria-hidden="true">
    <g transform="translate(100 83.33) scale(1 -1)" opacity=".9"><g transform="translate(100 0) scale(-1 1)"><Filigree /></g></g>
    <g transform="translate(0 83.33) scale(1 -1)" opacity=".9"><Filigree /></g>
    <g transform="translate(15 72.5) scale(.15)" dangerouslySetInnerHTML={{ __html: KALASH }} />
    <g transform="translate(85 72.5) scale(.15)" dangerouslySetInnerHTML={{ __html: KALASH }} />
    <path d="M8 82.5H92" stroke="#b8892e" strokeWidth=".3" />
    <Breath pts={[[3, 70], [8, 74], [13, 80], [97, 70], [92, 74], [87, 80], [5, 64], [95, 64]]} />
    <Rose x={4} y={79} s={4.2} rot={10} />
    <Rose x={2.6} y={70.5} s={2.4} rot={40} />
    <Rose x={96} y={79} s={4.2} rot={-10} />
    <Rose x={97.4} y={70.5} s={2.4} rot={-40} />
  </svg>
);

/** Gold-foil print on the shagun envelope pocket. viewBox 145 × 100 (envelope ratio 1.45). */
const PocketArt = () => (
  <svg className="env-art" viewBox="0 0 145 100" preserveAspectRatio="none" aria-hidden="true">
    <g fill="none" stroke="#f3d98c" strokeLinecap="round">
      <path d="M2 2L72.5 57.6L143 2" strokeWidth=".8" opacity=".9" />
      <path d="M6 7L72.5 60.8L139 7" strokeWidth=".3" opacity=".7" strokeDasharray="1 1.2" />
      <rect x="4.5" y="4.5" width="136" height="91" rx="2" strokeWidth=".35" opacity=".6" />
    </g>
    <Ambi x={14} y={92} />
    <Ambi x={131} y={92} m={-1} />
  </svg>
);

/** Gold-foil print on the flap: a mango-leaf toran along the top edge and a lotus. viewBox 145 × 62. */
const FlapArt = () => (
  <svg className="env-art" viewBox="0 0 145 62" preserveAspectRatio="none" aria-hidden="true">
    <g fill="none" stroke="#f3d98c" strokeLinecap="round">
      <path d="M7 3.5H138L72.5 56.5Z" strokeWidth=".6" opacity=".85" />
      <path d="M14 6.5H131L72.5 52Z" strokeWidth=".25" opacity=".6" strokeDasharray="1 1" />
      <g strokeWidth=".45" opacity=".85">
        <path d="M72.5 14Q67 20 72.5 28Q78 20 72.5 14Z" />
        <path d="M62 18Q66 25 72.5 28Q79 25 83 18" />
        <path d="M56 22Q63 29 72.5 30Q82 29 89 22" opacity=".7" />
      </g>
    </g>
    <g fill="#f3d98c" opacity=".85">
      {Array.from({ length: 13 }, (_, i) => {
        const x = 24 + i * 8;
        return <path key={i} d={`M${x} 3.5q1.6 2.4 0 5q-1.6-2.6 0-5Z`} />;
      })}
    </g>
  </svg>
);

/** Ring of marigold blooms around the kalash seal. The HTML wrapper takes the GSAP
 *  open tween; the inner svg spins as one composited layer. */
const SealGarland = () => (
  <span className="garland" aria-hidden="true">
  <svg className="wc-spin" viewBox="-50 -50 100 100">
    <defs>
      <radialGradient id="wc-sg1"><stop offset="0" stopColor="#ffd45e" /><stop offset=".65" stopColor="#f5a623" /><stop offset="1" stopColor="#d9680f" /></radialGradient>
      <radialGradient id="wc-sg2"><stop offset="0" stopColor="#ffb347" /><stop offset=".6" stopColor="#ef7d1a" /><stop offset="1" stopColor="#b84a0c" /></radialGradient>
    </defs>
    <g>
      {Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2;
        const x = r2(Math.cos(a) * 41), y = r2(Math.sin(a) * 41);
        return <circle key={i} cx={x} cy={y} r="7.6" fill={i % 2 ? "url(#wc-sg2)" : "url(#wc-sg1)"} stroke="#a8480c" strokeWidth=".9" strokeDasharray="1.6 1" />;
      })}
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d="M0-49Q4-53 2-58Q-2-54 0-49Z" fill="#4e7a3a" transform={`rotate(${i * 60 + 10})`} />
      ))}
    </g>
  </svg>
  </span>
);

/* ------------------------------------------------------------------ *
 * Layout of the opened card + the couple's photo                       *
 * ------------------------------------------------------------------ */

/** The couple photo's real proportions (public/photos/couple.jpg, 516 × 446). */
const COUPLE_AR = 516 / 446;
/** Thin gold border around the photo (px, each side) — matches .wc-photo .ps-frame padding. */
const BORDER = 3;

type Layout = {
  /** Card: translate + scale from its resting place in the envelope. */
  dx: number; dy: number; k: number;
  /** Photo: stage-relative position, picture width (px) and arrangement. */
  photo: { left: number; top: number; sw: number; row: boolean };
};

/**
 * Where the unfolded card and the couple's photo land. Wide screens: photo
 * left, card right. Narrow/portrait screens: photo on top, card below. Both
 * clear the nav bar and the replay button.
 */
function computeLayout(root: HTMLElement): Layout {
  const $ = (s: string) => root.querySelector<HTMLElement>(s)!;
  const stage = $(".stage"), card = $(".inv-card");
  const sr = stage.getBoundingClientRect();
  const prev = card.style.transform;
  card.style.transform = "none";
  const cr = card.getBoundingClientRect(); // untransformed card box
  card.style.transform = prev;
  const navH = $(".wc-navprobe").offsetHeight;
  const W = sr.width;
  const wide = W >= 760 && W / sr.height >= 1.05;
  const top = sr.top + (wide ? 18 : 10);
  const bottom = sr.bottom - navH - (wide ? 64 : 54);
  const H = bottom - top;
  const kMax = 1.7;
  const B2 = BORDER * 2;

  if (wide) {
    let cw = Math.min(H * 0.6, cr.width * kMax);
    const gap = Math.max(32, W * 0.04);
    let sw = H * 0.72 * COUPLE_AR;
    const room = W * 0.94 - cw - gap - B2;
    if (sw > room) sw = room;
    if (sw < 220) { sw = 220; cw = Math.min(cw, W * 0.94 - sw - gap - B2); }
    const fw = sw + B2, fh = sw / COUPLE_AR + B2;
    const x0 = sr.left + (W - (fw + gap + cw)) / 2;
    const cy = (top + bottom) / 2;
    return {
      dx: x0 + fw + gap + cw / 2 - (cr.left + cr.width / 2), dy: cy - (cr.top + cr.height / 2), k: cw / cr.width,
      photo: { left: x0 - sr.left, top: cy - fh / 2 - sr.top, sw, row: false },
    };
  }

  const gap = 12;
  let fh = Math.max(150, H * 0.27);
  const cw = Math.min((H - fh - gap) * 0.6, W * 0.92, cr.width * kMax);
  const ch = cw / 0.6;
  fh = Math.min(H - ch - gap, H * 0.42);
  let sw = (fh - B2) * COUPLE_AR;
  if (sw > W * 0.9) { sw = W * 0.9; fh = sw / COUPLE_AR + B2; }
  const fw = sw + B2;
  const y0 = top + (H - (fh + gap + ch)) / 2;
  return {
    dx: sr.left + W / 2 - (cr.left + cr.width / 2), dy: y0 + fh + gap + ch / 2 - (cr.top + cr.height / 2), k: cw / cr.width,
    photo: { left: (W - fw) / 2, top: y0 - sr.top, sw, row: true },
  };
}

/**
 * Wedding · the invitation in a red-and-gold shagun envelope, in a marigold
 * mandap. The envelope opens only when the guest presses the button (keyboard
 * and screen-reader accessible): the kalash seal glows and parts → flap opens →
 * card slides out → card and the couple's photo glide into place → it unfolds
 * → gold borders draw → the text appears line by line.
 */
export function InvitationSection() {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const ctxRef = useRef<gsap.Context | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useScene(ref, ({ reduced, root }) => {
    const tl = sceneTimeline(root, {
      reduced, fx: "wedding",
      clip: ["inset(0% 51% 0% 51%)", "inset(0% 0% 0% 0%)"],
      camFrom: 1.15, focus: [800, 420],
    });
    if (tl) {
      // The two blurred mandap photos cross-fade and drift as the scene scrolls.
      tl.fromTo(".mb-p1", { scale: 1, yPercent: 0 }, { scale: 1.08, yPercent: -2, ease: "none", duration: 10 }, 0)
        .fromTo(".mb-p2", { autoAlpha: 0, scale: 1.1 }, { autoAlpha: 1, scale: 1, ease: "none", duration: 5 }, 3.5)
        .fromTo(".wm-toran", { yPercent: -110 }, { yPercent: 0, duration: 1.2, ease: "back.out(1.4)" }, 0)
        .fromTo(".wm-pillar, .wm-strand", { scaleY: 0 }, { scaleY: 1, duration: 1.4, ease: "power3.out", stagger: 0.08 }, 0.1)
        .fromTo(".wm-banana, .wm-kalash", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.1 }, 0.5)
        .fromTo(".wm-diyas svg", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.08 }, 0.8)
        .fromTo(".wm-rangoli", { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 1.2 }, 0.9)
        .fromTo(".i-head", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1 }, 0.2)
        .fromTo(".env-wrap", { autoAlpha: 0, y: 80, rotateX: 18 }, { autoAlpha: 1, y: 0, rotateX: 0, duration: 2, ease: "power3.out" }, 0.4)
        .fromTo(".env-cta", { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 1.6);
    }
    return () => { ctxRef.current?.revert(); };
  });

  /** Put the photo where the layout says (stage-relative px + picture width). */
  const placePhoto = (el: HTMLElement, p: Layout["photo"]) => {
    const { gsap } = registerGsap();
    gsap.set(el, { left: p.left, top: p.top, "--sw": `${p.sw}px` });
  };

  // Keep the opened card + photo fitted when the window is resized or rotated.
  useEffect(() => {
    if (!open) return;
    let t = 0;
    const onResize = () => {
      clearTimeout(t);
      t = window.setTimeout(() => {
        const root = ref.current, ctx = ctxRef.current, tl = tlRef.current;
        if (!root || !ctx || !tl || tl.progress() < 1) return;
        const L = computeLayout(root);
        const { gsap } = registerGsap();
        ctx.add(() => {
          gsap.set(".inv-card", { x: L.dx, y: L.dy, yPercent: 0, scale: L.k });
          placePhoto(root.querySelector<HTMLElement>(".wc-photo")!, L.photo);
        });
      }, 200);
    };
    window.addEventListener("resize", onResize);
    return () => { clearTimeout(t); window.removeEventListener("resize", onResize); };
  }, [open]);

  const play = () => {
    const root = ref.current;
    if (!root || open) return;
    setOpen(true);
    const { gsap } = registerGsap();
    const $ = (s: string) => root.querySelector<HTMLElement>(s)!;
    const card = $(".inv-card"), photo = $(".wc-photo");
    const L = computeLayout(root);
    const seal = $(".env-seal").getBoundingClientRect();
    const row = L.photo.row;

    ctxRef.current = gsap.context(() => {
      placePhoto(photo, L.photo);
      const t = gsap.timeline({ defaults: { ease: "power2.inOut" } });
      tlRef.current = t;
      t.to(".env-cta", { autoAlpha: 0, duration: 0.3 }, 0)
        .to(".i-head-inner", { autoAlpha: 0, duration: 0.6 }, 0)
        .to(".wc-halo", { autoAlpha: 0, duration: 0.4 }, 0)
        .to(".env-seal .ring", { boxShadow: "0 0 0 14px rgba(255,215,120,.0), 0 0 60px 26px rgba(255,205,110,.85)", duration: 0.7, ease: "sine.inOut" }, 0)
        .to(".env-seal", { scale: 1.12, duration: 0.6, ease: "sine.inOut" }, 0)
        .call(() => fxBurst(seal.left + seal.width / 2, seal.top + seal.height / 2, 26, "wedding"), [], 0.7)
        .to(".env-seal .garland", { scale: 1.35, rotate: 25, autoAlpha: 0, duration: 0.8, ease: "power2.out" }, 0.72)
        .to(".env-seal .half.l", { x: "-38%", y: "18%", rotate: -32, autoAlpha: 0, duration: 0.8, ease: "power2.in" }, 0.72)
        .to(".env-seal .half.r", { x: "38%", y: "22%", rotate: 30, autoAlpha: 0, duration: 0.8, ease: "power2.in" }, 0.72)
        .to(".env-seal .mono, .env-seal .ring", { autoAlpha: 0, duration: 0.3 }, 0.72)
        .set(".env-seal", { autoAlpha: 0 }, 1.6)
        .to(".env-flap", { rotateX: 180, transformPerspective: 1400, duration: 1.1 }, 1.0)
        .set(".env-flap", { zIndex: 1 }, 1.55)
        .to(card, { yPercent: -48, duration: 1.2, ease: "power2.out" }, 1.7)
        .to(".env-back, .env-pocket, .env-flap", { y: () => window.innerHeight * 0.7, autoAlpha: 0, duration: 1.1, ease: "power2.in" }, 2.8)
        .to(".wc-dim", { autoAlpha: 1, duration: 1.4 }, 2.9)
        .to(card, { x: L.dx, y: L.dy, yPercent: 0, scale: L.k, duration: 1.4, ease: "power3.inOut" }, 2.9)
        // The couple's photo: rises softly into focus.
        .fromTo(photo, { autoAlpha: 0, y: row ? -30 : 50, scale: 0.86 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 1.5, ease: "power3.out" }, 3.2)
        .call(() => {
          const r = photo.getBoundingClientRect();
          fxBurst(r.left + r.width / 2, r.top + r.height * 0.2, 18, "wedding");
        }, [], 4.2)
        .fromTo(".inv-bot", { rotateX: -92, autoAlpha: 0, transformPerspective: 1200 }, { rotateX: 0, autoAlpha: 1, duration: 1.1, ease: "power2.out" }, 4.0)
        .fromTo(".inv-head", { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.4 }, 4.2)
        .fromTo(".inv-border path, .inv-border rect", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.8, ease: "power1.inOut", stagger: 0.1 }, 4.4)
        .fromTo(".inv-text > *", { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.2, ease: "power2.out" }, 4.7)
        .call(() => {
          const r = card.getBoundingClientRect();
          fxBurst(r.left + r.width / 2, r.top + r.height * 0.12, 16, "finale");
        }, [], 7.2)
        // Marigold petals keep drifting while the guest reads.
        .call(() => fxSet("wedding"), [], 7.6);
      if (reducedMotion()) t.progress(1);
    }, root);
  };

  const reset = () => {
    ctxRef.current?.revert();
    ctxRef.current = null;
    tlRef.current = null;
    setOpen(false);
    fxSet("wedding");
    requestAnimationFrame(() => ref.current?.querySelector<HTMLButtonElement>(".env-open")?.focus());
  };

  const liveText = [
    blessingLine, fill(ui.screenReaderParents, { couple1, couple2 }), copy.parents.together,
    `${wedding.bride} & ${wedding.groom}.`, copy.invitation.tagline,
    `${datePill}, ${weddingEvent.title}, ${weddingEvent.timeLabel}, ${weddingEvent.venue}${weddingEvent.city ? `, ${weddingEvent.city}` : ""}.`,
    copy.invitation.closing, copy.invitation.signoff,
  ].join(" ");

  return (
    <SceneShell
      id="wedding"
      sectionRef={ref}
      backdrop={<MandapBackdrop photos={["mandap-1", "mandap-2"]} />}
      label={ui.sectionLabel}
      len={260}
      shade="radial-gradient(ellipse at 50% 48%, rgb(255 170 80 / .1) 0%, transparent 40%, rgb(40 6 4 / .5) 100%), linear-gradient(180deg, rgb(70 10 6 / .45), transparent 26%, transparent 66%, rgb(40 6 4 / .6))"
    >
      <span className="wc-navprobe" aria-hidden="true" />
      <MandapDecor />
      <div className="wc-dim" aria-hidden="true">
        <span className="wc-rays" />
      </div>
      <div className="copy i-head">
        <div className="i-head-inner">
          <p className="eyebrow text-champagne text-glow">{copy.invitation.eyebrow}</p>
          <h2 className="mt-2 font-script leading-none gold-text text-glow" style={{ fontSize: "clamp(2.6rem, 9vw, 4.4rem)" }}>
            {wedding.bride} &amp; {wedding.groom}
          </h2>
        </div>
      </div>

      <div className="wc-env-area absolute inset-0 z-6 flex items-center justify-center" style={{ perspective: "1400px" }}>
        <div className="env-wrap" style={{ "--ew": "min(84vw, 500px, 56svh * 1.45)" } as CSSProperties}>
          <div className="env-part env-back" />

          {/* The card (full height); the bottom half starts folded behind the top half. */}
          <div className="inv-card" aria-hidden={!open}>
            <div className="inv-top"><TopArt /></div>
            <div className="inv-bot"><BotArt /></div>
            <svg className="inv-border" viewBox="0 0 100 166.67" preserveAspectRatio="none" aria-hidden="true">
              <rect x="2.6" y="2.6" width="94.8" height="161.47" rx="2" fill="none" stroke="#b8892e" strokeWidth=".75" pathLength={1} strokeDasharray="1 1" />
              <rect x="4.4" y="4.4" width="91.2" height="157.87" rx="1.4" fill="none" stroke="#c5a46d" strokeWidth=".3" pathLength={1} strokeDasharray="1 1" />
              <path d="M30 4.4Q50 -1 70 4.4M30 162.27Q50 167.6 70 162.27" fill="none" stroke="#b8892e" strokeWidth=".55" pathLength={1} strokeDasharray="1 1" />
            </svg>
            <span className="inv-sheen" aria-hidden="true"><i /></span>
            <div className="inv-head">
              <div className="font-deva" style={{ fontSize: "6.4cqw", color: "#7a1f2b" }}>{ui.shubhVivah}</div>
              <div className="font-script" style={{ fontSize: "12cqw", color: "#b8892e", marginTop: "1cqw" }}>{ui.monogram}</div>
            </div>
            <div className="inv-text">
              <p className="bl">{blessingLine}</p>
              <p className="pc">
                <Couple names={couple1} />
                <i aria-hidden="true" />
                <Couple names={couple2} />
              </p>
              <p className="tg">{copy.parents.together}</p>
              <p className="nm">{wedding.bride}</p>
              <p className="amp"><i aria-hidden="true" /><span>&amp;</span><i aria-hidden="true" /></p>
              <p className="nm nm2">{wedding.groom}</p>
              <p className="tl">{copy.invitation.tagline}</p>
              <p className="dp"><span>{datePill}</span></p>
              <p className="ev">{fill(ui.ceremonyLine, { event: weddingEvent.title })}</p>
              <p className="tm">{weddingEvent.timeLabel}</p>
              <p className="vn">
                <MapPin aria-hidden="true" />
                <span>{weddingEvent.venue}{weddingEvent.city && <><br />{weddingEvent.city}</>}</span>
              </p>
              <p className="cl">{copy.invitation.closing}</p>
              <p className="pl">
                <span>{signoff[0]}</span>
                {signoff[1] && <span className="pl2">{signoff[1]}</span>}
              </p>
            </div>
          </div>

          <div className="env-part env-pocket" style={{ zIndex: 4 }}>
            <PocketArt />
            <span className="env-shubh font-deva" aria-hidden="true">{ui.shubhVivah}</span>
            <span className="wc-glint" aria-hidden="true" />
          </div>
          <div className="env-part env-flap" style={{ zIndex: 5 }}><FlapArt /></div>
          <div className="env-seal" aria-hidden="true">
            <span className="wc-halo" />
            <SealGarland />
            <span className="ring" />
            <span className="half l" />
            <span className="half r" />
            <svg className="mono" viewBox="-40 -60 80 108" dangerouslySetInnerHTML={{ __html: KALASH_GOLD }} />
          </div>
        </div>
      </div>

      {/* The couple's photo — just the picture, with a thin gold edge. */}
      <div className="wc-photo" aria-hidden={!open}>
        <PhotoSlot slot="couple" aspect="516 / 446" showLabel={false} />
      </div>

      <div className="wc-actions absolute left-0 right-0 z-10 flex flex-col items-center gap-2">
        {!open ? (
          <div className="env-cta flex flex-col items-center gap-2">
            {/* .wc-call draws the pulsing ring (transform/opacity only) outside the button's overflow clip. */}
            <span className="wc-call">
              <button type="button" className="env-open btn-gold" onClick={play} aria-controls="inv-card-text">
                {copy.invitation.open}
              </button>
            </span>
            <span className="text-xs tracking-wide text-champagne/85">{copy.invitation.hint}</span>
          </div>
        ) : (
          <button type="button" className="i-again btn-line wc-again" onClick={reset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> {ui.replayButton}
          </button>
        )}
      </div>
      <p id="inv-card-text" className="sr-only" aria-live="polite">
        {open ? liveText : ""}
      </p>
    </SceneShell>
  );
}
