"use client";
import type { CSSProperties } from "react";
import { useRef } from "react";
import Image from "next/image";
import { SceneShell } from "./SceneShell";
import { PicHotspots } from "./BlessingsSection";
import { contentTimeline, GoldRule } from "./CastSection";
import { PortraitFrame } from "@/components/characters/PortraitFrame";
import { Words } from "@/components/motion/Words";
import { useScene } from "@/components/motion/useScene";
import { characters, copy, media, wedding } from "@/data/wedding";
import { registerGsap } from "@/lib/motion";
import { ART } from "@/lib/art";
import { sceneTimeline, wordsIn } from "@/lib/scene";
import ui from "@/../content/ui/family.json";
import "@/styles/celebrations.css";
import "@/styles/blessings-family.css";

/* art.js ships a few more drawing helpers than its .d.ts declares; they are pure string builders. */
const AX = ART as typeof ART & {
  swag(x1: number, x2: number, y: number, sag: number, r?: number, kind?: "mari" | "rose"): string;
  strand(x: number, y0: number, L: number, kind?: "mari" | "rose" | "jasmine", r?: number, end?: "bell" | "rose" | ""): string;
};

const LEN = 470;
const PIC = media.familyInvite;
const f = (n: number) => n.toFixed(1);

/* ------------------------------------------------------------------ */
/*  The family's living room, drawn after their "Mom & Dad" picture   */
/*  (viewBox 1600×1000, bottom-anchored like every other backdrop)    */
/* ------------------------------------------------------------------ */

/** A framed picture on the wall: carved wood, gold slip, a marigold-and-rose garland. Contents are painted ornaments, not people. */
function wallFrame(x: number, y: number, w: number, h: number, art: "temple" | "lotus" | "sun", k: number) {
  const ix = x + 9, iy = y + 9, iw = w - 18, ih = h - 18;
  let inner = `<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="url(#frSepia)"/>`;
  const cx = ix + iw / 2, by = iy + ih;
  if (art === "temple") {
    inner += `<circle cx="${f(cx + iw * 0.18)}" cy="${f(iy + ih * 0.38)}" r="${f(iw * 0.14)}" fill="#ffe2a0" opacity=".9"/>` +
      `<path d="M${ix} ${f(by - ih * 0.28)}H${f(ix + iw * 0.2)}V${f(by - ih * 0.42)}H${f(ix + iw * 0.32)}L${f(ix + iw * 0.42)} ${f(by - ih * 0.7)}L${f(ix + iw * 0.52)} ${f(by - ih * 0.42)}H${f(ix + iw * 0.7)}V${f(by - ih * 0.36)}H${ix + iw}V${by}H${ix}Z" fill="#7a3a1c" opacity=".85"/>` +
      `<rect x="${ix}" y="${f(by - ih * 0.16)}" width="${iw}" height="${f(ih * 0.16)}" fill="#c9783a" opacity=".6"/>`;
  } else if (art === "lotus") {
    for (let i = -2; i <= 2; i++) inner += `<path d="M${f(cx)} ${f(by - ih * 0.22)}Q${f(cx + i * iw * 0.12 - iw * 0.08)} ${f(by - ih * 0.5)} ${f(cx + i * iw * 0.13)} ${f(by - ih * 0.66 + Math.abs(i) * ih * 0.08)}Q${f(cx + i * iw * 0.12 + iw * 0.08)} ${f(by - ih * 0.5)} ${f(cx)} ${f(by - ih * 0.22)}Z" fill="${i % 2 ? "#e8779a" : "#f4a3b4"}" stroke="#b3172b" stroke-width=".8"/>`;
    inner += `<path d="M${f(ix + iw * 0.1)} ${f(by - ih * 0.2)}Q${f(cx)} ${f(by - ih * 0.1)} ${f(ix + iw * 0.9)} ${f(by - ih * 0.2)}" stroke="#4e7a3a" stroke-width="3" fill="none"/>`;
  } else {
    inner += `<circle cx="${f(cx)}" cy="${f(iy + ih * 0.5)}" r="${f(Math.min(iw, ih) * 0.3)}" fill="#ffcf6b"/>` +
      `<g transform="translate(${f(cx)} ${f(iy + ih * 0.5)})" opacity=".8">${ART.mandala(Math.min(iw, ih) * 0.42, "#a0521f", "")}</g>`;
  }
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="url(#frWood)" stroke="#2a1307" stroke-width="2"/>` +
    `<rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" fill="none" stroke="#e6c27a" stroke-width="1.6"/>` + inner;
  // garland draped round the frame: marigold top, rose down the sides
  s += AX.swag(x - 4, x + w + 4, y - 2, 16, 6, k % 2 ? "rose" : "mari");
  s += AX.strand(x - 4, y, h * 0.7, "rose", 6, "") + AX.strand(x + w + 4, y, h * 0.7, "mari", 6, "");
  return s;
}

/** A carved wooden puja niche with a small Ganesha, lit diyas and marigold strands. */
function pujaShelf(x: number, y: number) {
  const w = 230, h = 300;
  let s = `<g transform="translate(${x} ${y})">`;
  // glow behind
  s += `<circle class="glowp" cx="${w / 2}" cy="${h * 0.52}" r="190" fill="url(#gFire)" style="--dur:3.4s"/>`;
  // carved arched frame
  s += `<path d="M0 ${h}V80Q0 40 40 28Q${w / 2} -30 ${w - 40} 28Q${w} 40 ${w} 80V${h}Z" fill="url(#frWood)" stroke="#2a1307" stroke-width="2"/>`;
  s += `<path d="M22 ${h - 10}V92Q22 62 52 52Q${w / 2} 6 ${w - 52} 52Q${w - 22} 62 ${w - 22} 92V${h - 10}Z" fill="#3a1608"/>`;
  s += `<path d="M30 ${h - 12}V96Q30 68 58 58Q${w / 2} 16 ${w - 58} 58Q${w - 30} 68 ${w - 30} 96V${h - 12}Z" fill="url(#frNiche)"/>`;
  s += `<path d="M22 92Q22 62 52 52Q${w / 2} 6 ${w - 52} 52Q${w - 22} 62 ${w - 22} 92" fill="none" stroke="#e6c27a" stroke-width="2" stroke-dasharray="3 4"/>`;
  // finial
  s += `<path d="M${w / 2 - 14} 6Q${w / 2} -30 ${w / 2 + 14} 6Z" fill="url(#gGold)"/><circle cx="${w / 2}" cy="-18" r="5" fill="url(#gGold)"/>`;
  // Ganesha
  s += ART.ganesha().replace("<svg ", `<svg x="${w / 2 - 62}" y="${h - 176}" width="124" height="143" `);
  // shelf + diyas
  s += `<rect x="-14" y="${h - 14}" width="${w + 28}" height="18" rx="3" fill="url(#frWood)" stroke="#2a1307" stroke-width="1.5"/>`;
  s += `<rect x="-14" y="${h - 14}" width="${w + 28}" height="3" fill="#e6c27a" opacity=".7"/>`;
  for (const dx of [10, 46, w - 46, w - 10]) s += ART.diya(dx, h - 16, 0.8);
  // marigold strands either side
  s += AX.strand(-8, 20, h - 40, "mari", 8, "rose") + AX.strand(w + 8, 20, h - 40, "mari", 8, "rose");
  s += AX.swag(-8, w + 8, 22, 34, 8, "mari");
  return s + `</g>`;
}

const ROOM_DEFS =
  `<defs>` +
  `<linearGradient id="frWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9cf9f"/><stop offset=".5" stop-color="#f3dfb6"/><stop offset="1" stop-color="#d8b07a"/></linearGradient>` +
  `<radialGradient id="frWarm" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#fff3d2" stop-opacity=".9"/><stop offset=".55" stop-color="#ffd99a" stop-opacity=".25"/><stop offset="1" stop-color="#b27a3e" stop-opacity="0"/></radialGradient>` +
  `<linearGradient id="frWood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7d4320"/><stop offset=".5" stop-color="#4f240f"/><stop offset="1" stop-color="#6b3519"/></linearGradient>` +
  `<linearGradient id="frSepia" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d79c"/><stop offset="1" stop-color="#d79a5a"/></linearGradient>` +
  `<radialGradient id="frNiche" cx=".5" cy=".65" r=".7"><stop offset="0" stop-color="#ffd27a"/><stop offset=".6" stop-color="#e0761a"/><stop offset="1" stop-color="#7a2a10"/></radialGradient>` +
  `<radialGradient id="frWindow" cx=".5" cy=".55" r=".65"><stop offset="0" stop-color="#fff2c8"/><stop offset=".55" stop-color="#ffc56b"/><stop offset="1" stop-color="#d9822e"/></radialGradient>` +
  `<pattern id="frDamask" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M32 8Q40 20 32 32Q24 20 32 8ZM32 32Q44 40 32 56Q20 40 32 32Z" fill="#b8844a" opacity=".22"/><circle cx="0" cy="0" r="3" fill="#b8844a" opacity=".2"/><circle cx="64" cy="64" r="3" fill="#b8844a" opacity=".2"/></pattern>` +
  `<pattern id="frRug" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#8e1f2e"/><path d="M18 3L33 18L18 33L3 18Z" fill="#b3172b" stroke="#e6c27a" stroke-width="1"/><circle cx="18" cy="18" r="4" fill="#1f3f6e"/></pattern>` +
  `</defs>`;

/** Wall, moulding, carved jharokha window and the framed pictures. */
const WALL = (() => {
  let s = ROOM_DEFS + `<rect width="1600" height="1000" fill="url(#frWall)"/><rect width="1600" height="790" fill="url(#frDamask)"/>`;
  s += `<rect width="1600" height="1000" fill="url(#frWarm)"/>`;
  // crown moulding + dado
  s += `<rect y="0" width="1600" height="34" fill="#5c2d13"/><rect y="34" width="1600" height="5" fill="url(#gGold)"/>`;
  s += `<rect y="690" width="1600" height="100" fill="url(#frWood)"/><rect y="686" width="1600" height="6" fill="url(#gGold)"/>`;
  for (let x = 20; x < 1600; x += 130) s += `<rect x="${x}" y="706" width="110" height="68" rx="4" fill="none" stroke="#e6c27a" stroke-width="1.4" opacity=".55"/>`;
  return s;
})();

const ROOM_MID = (() => {
  // carved jharokha window, lit from behind
  const cx = 800, top = 150, w = 360, bot = 690;
  let s = `<circle class="glowp" cx="${cx}" cy="420" r="330" fill="url(#gGlow)" opacity=".55" style="--dur:5s"/>`;
  s += `<path d="M${cx - w / 2 - 30} ${bot}V${top + 120}Q${cx - w / 2 - 30} ${top - 10} ${cx} ${top - 50}Q${cx + w / 2 + 30} ${top - 10} ${cx + w / 2 + 30} ${top + 120}V${bot}Z" fill="url(#frWood)" stroke="#2a1307" stroke-width="3"/>`;
  s += `<path d="M${cx - w / 2} ${bot - 10}V${top + 130}Q${cx - w / 2} ${top + 20} ${cx} ${top - 14}Q${cx + w / 2} ${top + 20} ${cx + w / 2} ${top + 130}V${bot - 10}Z" fill="url(#frWindow)"/>`;
  s += `<path d="M${cx - w / 2} ${bot - 10}V${top + 130}Q${cx - w / 2} ${top + 20} ${cx} ${top - 14}Q${cx + w / 2} ${top + 20} ${cx + w / 2} ${top + 130}V${bot - 10}Z" fill="url(#pJaali)" opacity=".9"/>`;
  s += `<path d="M${cx - w / 2} ${bot - 10}V${top + 130}Q${cx - w / 2} ${top + 20} ${cx} ${top - 14}Q${cx + w / 2} ${top + 20} ${cx + w / 2} ${top + 130}V${bot - 10}" fill="none" stroke="#e6c27a" stroke-width="3"/>`;
  s += `<rect x="${cx - 4}" y="${top - 10}" width="8" height="${bot - top}" fill="#4f240f"/>`;
  for (let y = top + 140; y < bot; y += 130) s += `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="7" fill="#4f240f"/>`;
  // marigold toran over the window
  s += AX.swag(cx - w / 2 - 40, cx, top - 30, 70, 10, "mari") + AX.swag(cx, cx + w / 2 + 40, top - 30, 70, 10, "mari");
  s += AX.swag(cx - w / 2 - 40, cx + w / 2 + 40, top - 40, 40, 7, "rose");
  // framed pictures
  s += wallFrame(250, 190, 130, 160, "temple", 0) + wallFrame(410, 250, 110, 130, "lotus", 1) + wallFrame(270, 400, 100, 120, "sun", 1);
  s += wallFrame(1070, 220, 120, 150, "sun", 0) + wallFrame(1060, 410, 100, 120, "temple", 1);
  // puja niche on the right wall, a brass lamp stand on the left
  s += pujaShelf(1230, 290);
  s += `<g transform="translate(150 690)"><rect x="-6" y="-300" width="12" height="300" fill="url(#gGold)"/><ellipse cx="0" cy="-2" rx="44" ry="10" fill="url(#gGold)"/>` +
    [-300, -220, -140].map((y, i) => `<ellipse cx="0" cy="${y}" rx="${34 - i * 4}" ry="7" fill="url(#gGold)"/>${ART.diya(-22 + i * 2, y - 2, 0.55)}${ART.diya(22 - i * 2, y - 2, 0.55)}`).join("") +
    `${ART.diya(0, -306, 0.75)}</g>`;
  return s;
})();

const ROOM_NEAR = (() => {
  // polished wood floor + patterned rug in perspective
  let s = `<rect y="790" width="1600" height="210" fill="#5a2c12"/>`;
  for (let i = 0; i < 9; i++) s += `<path d="M${f(800 + (i - 4) * 200)} 790L${f(800 + (i - 4) * 520)} 1000" stroke="#3b1a08" stroke-width="2" opacity=".5"/>`;
  s += `<rect y="790" width="1600" height="210" fill="url(#frWarm)" opacity=".5"/>`;
  s += `<path d="M420 812H1180L1360 1000H240Z" fill="#c5a46d"/><path d="M436 818H1164L1334 1000H266Z" fill="#1f3f6e"/>` +
    `<path d="M456 826H1144L1302 1000H298Z" fill="url(#frRug)"/>` +
    `<ellipse cx="800" cy="925" rx="230" ry="48" fill="#f0a020" stroke="#e6c27a" stroke-width="3"/><ellipse cx="800" cy="925" rx="170" ry="34" fill="#7a1f2b"/>` +
    `<ellipse cx="800" cy="925" rx="60" ry="13" fill="#e6c27a"/>`;
  // potted plants by the walls
  for (const [x, d] of [[90, 1], [1510, -1]] as const) {
    s += `<path d="M${x - 40} 860H${x + 40}L${x + 30} 960H${x - 30}Z" fill="#a0521f" stroke="#5a2c12" stroke-width="2"/><rect x="${x - 44}" y="852" width="88" height="12" rx="3" fill="url(#gGold)"/>`;
    for (let k = 0; k < 6; k++) s += `<path d="M${x} 856Q${f(x + (k - 2.5) * 40 * d)} ${f(760 - k * 8)} ${f(x + (k - 2.5) * 70)} ${f(700 - (k % 3) * 30)}Q${f(x + (k - 2.5) * 20)} 780 ${x} 856Z" fill="${["#4e7a3a", "#5f8f45", "#3d6a2e"][k % 3]}"/>`;
  }
  return s;
})();

/** Marigold and rose swags hung under the curtain pelmet. */
const GARLAND = (() => {
  let s = "";
  for (let i = 0; i < 4; i++) s += AX.swag(i * 300, (i + 1) * 300, 4, 44, 9, "mari") + AX.swag(i * 300, (i + 1) * 300, 2, 22, 7, "rose");
  [0, 300, 600, 900, 1200].forEach((x, i) => {
    s += `<g class="fr-sway" style="transform-origin:${x}px 4px;--dur:${5.5 + i * 0.6}s;--del:${-i * 1.1}s">${AX.strand(x, 4, 70 + (i % 2) * 22, "mari", 8, "rose")}</g>`;
  });
  return s;
})();

/* Fairy lights. Performance: the bulbs used to twinkle one by one inside the
   SVG (54 + 132 animated SVG groups — every frame repainted the whole drawing).
   Now each string is one static SVG (wire, sockets, dim bulbs) plus two
   overlay SVGs holding the lit bulbs of alternate sets; only those two
   overlays fade in and out (opacity — composited, no repaint). */
type Twinkle = { base: string; a: string; b: string };

/** Two strands of warm string lights sagging across the room. */
const LIGHTS: Twinkle = (() => {
  const out = { base: "", a: "", b: "" };
  const strand = (y0: number, sag: number, n: number, k: number) => {
    let d = "";
    for (let i = 0; i <= 60; i++) {
      const t = i / 60, x = t * 1200, y = y0 + Math.sin(t * Math.PI * 3) ** 2 * sag;
      d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    out.base += `<path d="${d}" fill="none" stroke="#5a3a1a" stroke-width="1.4" opacity=".85"/>`;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = (t * 1200).toFixed(1), y = y0 + Math.sin(t * Math.PI * 3) ** 2 * sag;
      const cy = (y + 7).toFixed(1);
      out.base += `<line x1="${x}" y1="${y.toFixed(1)}" x2="${x}" y2="${(y + 3).toFixed(1)}" stroke="#5a3a1a" stroke-width="2" opacity=".3"/>` +
        `<ellipse cx="${x}" cy="${cy}" rx="3.2" ry="4.4" fill="#fff1b8" opacity=".3"/>`;
      const lit = `<circle cx="${x}" cy="${cy}" r="13" fill="url(#fmBulbGlow)"/>` +
        `<line x1="${x}" y1="${y.toFixed(1)}" x2="${x}" y2="${(y + 3).toFixed(1)}" stroke="#5a3a1a" stroke-width="2"/>` +
        `<ellipse cx="${x}" cy="${cy}" rx="3.2" ry="4.4" fill="#fff1b8"/>`;
      if ((i + k) % 2) out.b += lit; else out.a += lit;
    }
  };
  strand(6, 34, 30, 0);
  strand(2, 58, 24, 1);
  out.base = `<defs><radialGradient id="fmBulbGlow"><stop offset="0" stop-color="#fff3c4" stop-opacity=".95"/><stop offset=".35" stop-color="#ffcf6b" stop-opacity=".55"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs>${out.base}`;
  return out;
})();

/** Vertical fairy-light curtains down the wall (desktop). */
const DROPS: Twinkle = (() => {
  const out = { base: "", a: "", b: "" };
  for (let c = 0; c < 6; c++) {
    const x = 6 + c * 9;
    out.base += `<line x1="${x}" y1="0" x2="${x}" y2="${8 + 10 * 26 + (c % 2) * 12}" stroke="#5a3a1a" stroke-width=".6" opacity=".6"/>`;
    for (let i = 0; i < 11; i++) {
      const y = 8 + i * 26 + (c % 2) * 12;
      out.base += `<circle cx="${x}" cy="${y}" r="1.9" fill="#fff1b8" opacity=".3"/>`;
      const lit = `<circle cx="${x}" cy="${y}" r="7" fill="url(#fmBulbGlow)"/><circle cx="${x}" cy="${y}" r="1.9" fill="#fff1b8"/>`;
      if ((c + i) % 2) out.b += lit; else out.a += lit;
    }
  }
  return out;
})();

/** A static string of lights plus its two twinkling overlays. */
function TwinkleSvg({ art, viewBox }: { art: Twinkle; viewBox: string }) {
  return (
    <>
      <svg viewBox={viewBox} dangerouslySetInnerHTML={{ __html: art.base }} />
      <svg className="fm-tw a" viewBox={viewBox} dangerouslySetInnerHTML={{ __html: art.a }} />
      <svg className="fm-tw b" viewBox={viewBox} dangerouslySetInnerHTML={{ __html: art.b }} />
    </>
  );
}

/** Rose and marigold petals drifting down across the room.
 *  Performance: 12 on desktop, phones show the first 6 (blessings-family.css). */
const PETALS = Array.from({ length: 12 }, (_, i) => ({
  x: `${(i * 29 + 5) % 97}%`,
  s: 9 + ((i * 5) % 4) * 3,
  dur: 8 + (i % 6) * 1.3,
  del: -((i * 2.3) % 12),
  dx: `${(i % 2 ? 1 : -1) * (30 + (i % 4) * 16)}px`,
  c: ["#e8779a", "#b3172b", "#f0a020", "#d94a5e", "#ffb31a"][i % 5],
}));

const DIYAS = [5, 15, 85, 95];

/** The drawn living room the whole scene plays in. */
function Room() {
  return (
    <div className="backdrop fr-room" aria-hidden="true">
      <div className="layer layer-far">
        <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" dangerouslySetInnerHTML={{ __html: WALL }} />
      </div>
      <div className="layer layer-mid">
        <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" dangerouslySetInnerHTML={{ __html: ROOM_MID }} />
      </div>
      <div className="layer layer-near">
        <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" dangerouslySetInnerHTML={{ __html: ROOM_NEAR }} />
      </div>
    </div>
  );
}

/**
 * 3 · Family Invite — the family's festive living room: carved wood, maroon
 * velvet curtains, fairy lights, marigolds and the puja corner. First the
 * family's "Mom & Dad Invite You" picture swings in, whole, in a carved frame;
 * scrolling on, it is lifted away and the parents' portraits rise beside the
 * card naming both parent couples.
 */
export function FamilySection() {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, ({ reduced, root }) => {
    // Ambient CSS motion only runs while the scene is on screen (see `.scene:not(.on)` in globals.css).
    const on = new IntersectionObserver((es) => es.forEach((e) => root.classList.toggle("on", e.isIntersecting)));
    on.observe(root);
    const stop = () => on.disconnect();

    sceneTimeline(root, {
      reduced,
      fx: "gold",
      // rising palace arch
      clip: ["inset(100% 0% 0% 0% round 50% 50% 0% 0%)", "inset(0% 0% 0% 0% round 0% 0% 0% 0%)"],
      camFrom: 1.25,
      focus: [800, 560],
    });
    if (reduced) return stop;
    const $ = (s: string) => root.querySelectorAll<HTMLElement>(s);
    const tl = contentTimeline(root, LEN);

    // Staggered fromTo tweens in this scrubbed timeline pre-apply their from-state only to
    // the FIRST target, so later items showed before their turn. Each staggered group's
    // from-state is set on every target up front (reverted with the scene's gsap.context).
    const from = {
      drops: { autoAlpha: 0, scaleY: 0.2, transformOrigin: "50% 0%" },
      corner: { autoAlpha: 0, scale: 0 },
      diya: { autoAlpha: 0, y: 30 },
      couple: { autoAlpha: 0, x: (i: number) => (i ? 34 : -34) },
      rule: { scaleX: 0, autoAlpha: 0 },
    };
    const { gsap } = registerGsap();
    gsap.set($(".fr-drops"), from.drops);
    gsap.set($(".fm-corner"), from.corner);
    gsap.set($(".fm-diya"), from.diya);
    gsap.set($(".fam-couple"), from.couple);
    gsap.set($(".fam-rule"), from.rule);
    const msgWords = wordsIn(root.querySelector(".fm-msg"));
    const togetherWords = wordsIn(root.querySelector(".fam-together"));
    gsap.set([...msgWords, ...togetherWords], { yPercent: 115 });

    // Act 1 · the lights come up and the family's picture swings in on its cords
    tl.fromTo(".fr-garland", { yPercent: -100 }, { yPercent: 0, duration: 0.9, ease: "back.out(1.4)" }, 0)
      .fromTo(".fm-lights", { yPercent: -100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1, ease: "back.out(1.4)" }, 0.2)
      .fromTo($(".fr-drops"), from.drops, { autoAlpha: 1, scaleY: 1, duration: 1.2, stagger: 0.15 }, 0.3)
      // (the right curtain is mirrored with `scale: -1 1`, so the same xPercent draws both open)
      .fromTo($(".fr-curtain"), { xPercent: 70 }, { xPercent: 0, duration: 1.4, ease: "power2.out" }, 0)
      .fromTo(".fm-veil", { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 0.3)
      .fromTo(".fm-hang", { autoAlpha: 0, y: () => -window.innerHeight * 0.75, rotation: -11 },
        { autoAlpha: 1, y: 0, rotation: 6, duration: 1.4, ease: "power2.out" }, 0.4)
      .to(".fm-hang", { rotation: -3.2, duration: 0.6, ease: "sine.inOut" }, 1.8)
      .to(".fm-hang", { rotation: 1.4, duration: 0.5, ease: "sine.inOut" }, 2.4)
      .to(".fm-hang", { rotation: 0, duration: 0.4, ease: "sine.out" }, 2.9)
      .fromTo($(".fm-corner"), from.corner, { autoAlpha: 1, scale: 1, duration: 0.5, stagger: 0.08, ease: "back.out(2)" }, 1.4)
      .fromTo(".fm-glint", { xPercent: -120 }, { xPercent: 380, duration: 1.2, ease: "power1.inOut" }, 1.9)
      .fromTo(".fm-msg", { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(1.6)" }, 2)
      .fromTo(msgWords, { yPercent: 115 }, { yPercent: 0, duration: 0.6, stagger: 0.03, ease: "power3.out" }, 2.1)
      .fromTo(".fm-petals", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 1.2)
      .fromTo($(".fm-diya"), from.diya, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.15 }, 1.6);

    // Act 2 · the picture is lifted away; the parents' portraits and card take the room
    tl.to(".fm-msg", { autoAlpha: 0, y: 20, duration: 0.6 }, 4.4)
      .to(".fm-hang", { y: () => -window.innerHeight * 1.1, rotation: -4, duration: 1.3, ease: "power2.in" }, 4.5)
      .to(".fm-veil", { autoAlpha: 0, duration: 1 }, 4.8)
      // Father and mother rise TOGETHER, mirrored, only once the picture has lifted away.
      // (No `stagger` here: in this scrubbed timeline a staggered fromTo only pre-applies
      // the from-state to its first target, which left the mother visible behind act 1.)
      .fromTo($(".fam .portrait"), { autoAlpha: 0, y: 90, x: (i: number) => (i ? 60 : -60), scale: 0.9 },
        { autoAlpha: 1, y: 0, x: 0, scale: 1, duration: 1.4, ease: "power3.out" }, 5.3)
      .fromTo($(".fam .pf-plate"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 6.3)
      // (transform/opacity rise instead of a scrubbed clip-path, which repainted the
      // card and its shadows every frame; the end-state clip is kept, set once)
      .set(".fam-card", { clipPath: "inset(0% 0% 0% 0% round 0% 0% 0% 0%)" }, 0)
      .fromTo(".fam-card", { autoAlpha: 0, y: 70, scale: 0.94, transformOrigin: "50% 100%" },
        { autoAlpha: 1, y: 0, scale: 1, duration: 1.5, ease: "power2.inOut" }, 5.9)
      .fromTo(".fam-eyebrow", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 6.8)
      .fromTo($(".fam-couple"), from.couple, { autoAlpha: 1, x: 0, duration: 0.9, stagger: 0.18 }, 7.1)
      .fromTo(".fam-div", { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.7 }, 7.3)
      .fromTo(togetherWords, { yPercent: 115 }, { yPercent: 0, duration: 0.6, stagger: 0.03, ease: "power3.out" }, 7.6)
      .fromTo(".fam-names", { clipPath: "inset(-30% 100% -30% 0%)" }, { clipPath: "inset(-30% 0% -30% 0%)", duration: 1.4, ease: "power1.inOut" }, 8.1)
      .fromTo($(".fam-rule"), from.rule, { scaleX: 1, autoAlpha: 1, duration: 0.9, stagger: 0.2 }, 8.4)
      .to({}, { duration: 0.8 });
    return stop;
  });

  const [coupleA, coupleB] = wedding.parentCouples;

  return (
    <SceneShell
      id="family"
      sectionRef={ref}
      backdrop={<Room />}
      len={LEN}
      label={ui.sectionLabel}
      shade="radial-gradient(ellipse 85% 70% at 50% 45%, transparent 55%, rgb(74 32 14 / .38) 100%)"
    >
      {/* Room dressing in front of the backdrop: velvet curtains, pelmet garland, fairy lights */}
      {(["l", "r"] as const).map((s) => (
        <div key={s} className={`fr-curtain ${s}`} aria-hidden="true">
          <span className="fr-tie" />
        </div>
      ))}
      {(["l", "r"] as const).map((s) => (
        <div key={s} className={`fr-drops ${s}`} aria-hidden="true">
          <TwinkleSvg art={DROPS} viewBox="0 0 60 300" />
        </div>
      ))}
      <div className="fr-pelmet" aria-hidden="true" />
      <div className="fm-lights" aria-hidden="true">
        <TwinkleSvg art={LIGHTS} viewBox="0 0 1200 90" />
      </div>
      <div className="fr-garland" aria-hidden="true">
        <svg viewBox="0 0 1200 110" dangerouslySetInnerHTML={{ __html: GARLAND }} />
      </div>

      <div className="fm-veil" aria-hidden="true" />
      <div className="fm-petals" aria-hidden="true">
        {PETALS.map((p, i) => (
          <span
            key={i}
            className="fm-petal"
            style={{ left: p.x, "--ps": `${p.s}px`, "--dur": `${p.dur}s`, "--del": `${p.del}s`, "--dx": p.dx, "--pc": p.c } as CSSProperties}
          />
        ))}
      </div>

      {/* Act 1 · the family's picture, whole, in a carved wooden frame */}
      <div className="fm-act" style={{ "--par": `${PIC.width} / ${PIC.height}`, "--parn": PIC.width / PIC.height } as CSSProperties}>
        <div className="fm-hang">
          <div className="fm-sway">
            <span className="fm-cord l" aria-hidden="true" />
            <span className="fm-cord r" aria-hidden="true" />
            <figure className="fm-frame">
              <svg className="fm-crest" viewBox="0 0 200 54" aria-hidden="true">
                <path d="M4 52Q40 52 58 34Q76 14 100 6Q124 14 142 34Q160 52 196 52Z" fill="#6b3a1c" stroke="#c5a46d" strokeWidth="1.4" />
                <path d="M30 50Q62 46 76 30Q88 18 100 14Q112 18 124 30Q138 46 170 50" fill="none" stroke="#e6c27a" strokeWidth="1" strokeDasharray="2 3" />
                {[-1, 1].map((d) => (
                  <path key={d} d={`M100 44Q${100 + d * 24} 40 ${100 + d * 34} 26Q${100 + d * 16} 26 100 40Z`} fill="#8e5428" stroke="#e6c27a" strokeWidth=".8" />
                ))}
                <circle cx="100" cy="34" r="9" fill="#f0a020" stroke="#e0761a" strokeWidth="3" strokeDasharray="3 2" />
                <circle cx="100" cy="34" r="3" fill="#c95f00" />
              </svg>
              {(["tl", "tr", "bl", "br"] as const).map((c) => (
                <svg key={c} className={`fm-corner ${c}`} viewBox="0 0 40 40" aria-hidden="true">
                  <path d="M4 36V14Q4 4 14 4H36Q26 8 22 14Q28 18 22 24Q16 20 14 24Q8 28 4 36Z" fill="#8e5428" stroke="#e6c27a" strokeWidth="1" />
                  <circle cx="12" cy="12" r="5" fill="#b3172b" stroke="#f3d98c" strokeWidth="1.2" />
                  <circle cx="12" cy="12" r="1.8" fill="#f3d98c" />
                </svg>
              ))}
              <div className="fm-pic">
                <Image src={PIC.src} alt={PIC.alt} fill sizes="(max-width: 760px) 96vw, 1120px" style={{ objectFit: "contain" }} />
                <span className="fm-glint" aria-hidden="true" />
                <PicHotspots pic={PIC} />
              </div>
            </figure>
          </div>
        </div>
        <p className="fm-msg">
          <Words text={copy.parents.message} />
        </p>
      </div>

      {/* Act 2 · the parents' portraits and the card naming both parent couples */}
      <div className="fam cel-layer">
        <div className="fam-cast">
          <PortraitFrame character={characters.father} height="var(--pfh)" sizes="(max-width: 899px) 38vw, 20vw" />
          <PortraitFrame character={characters.mother} height="var(--pfh)" sizes="(max-width: 899px) 48vw, 26vw" floatDelay={1.3} />
        </div>

        <div className="fam-card parchment">
          <GoldRule className="fam-rule fam-rule--top" />
          <p className="fam-eyebrow">{copy.parents.eyebrow}</p>
          <div className="fam-couples">
            <p className="fam-couple">{coupleA}</p>
            <span className="fam-div" aria-hidden="true" />
            <p className="fam-couple">{coupleB}</p>
          </div>
          <p className="fam-together">
            <Words text={copy.parents.together} />
          </p>
          <h2 className="fam-names script-maroon">
            <span>{wedding.bride}</span> <span className="fam-amp">&amp;</span> <span>{wedding.groom}</span>
          </h2>
          <GoldRule className="fam-rule" />
        </div>
      </div>

      <div className="fm-diyas" aria-hidden="true">
        {DIYAS.map((x, i) => (
          <svg key={x} className="fm-diya" style={{ left: `${x}%` }} viewBox="-42 -48 84 70" dangerouslySetInnerHTML={{ __html: ART.diya(0, 0, 1 + (i % 2) * 0.1) }} />
        ))}
      </div>
    </SceneShell>
  );
}
