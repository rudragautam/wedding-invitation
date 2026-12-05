"use client";
import type { CSSProperties } from "react";
import { useRef } from "react";
import Image from "next/image";
import { SceneShell } from "./SceneShell";
import { Words } from "@/components/motion/Words";
import { useScene } from "@/components/motion/useScene";
import { onSectionLink } from "@/components/ui/NavBar";
import { copy, media, navSections, type ScenePic } from "@/data/wedding";
import { ART } from "@/lib/art";
import { useInvite } from "@/lib/invite";
import { sceneTimeline, wordsIn } from "@/lib/scene";
import ui from "@/../content/ui/blessings.json";
import "@/styles/finale.css";
import "@/styles/blessings-family.css";

/* art.js ships a few more drawing helpers than its .d.ts declares; they are pure string builders. */
const AX = ART as typeof ART & {
  swag(x1: number, x2: number, y: number, sag: number, r?: number, kind?: "mari" | "rose"): string;
  strand(x: number, y0: number, L: number, kind?: "mari" | "rose" | "jasmine", r?: number, end?: "bell" | "rose" | ""): string;
  lantern(x: number, y0: number, len: number, s?: number, col?: string, d?: number): string;
};

const PIC = media.divineBlessings;
const LEN = 480;

/* ------------------------------------------------------------------ */
/*  Real links over a picture's painted icon bar (shared with Family)  */
/* ------------------------------------------------------------------ */

/**
 * Transparent, keyboard-reachable links laid over a picture's painted icon
 * bar, split evenly across `navBar`. Renders nothing when the picture has no
 * bar (the current pictures have had their bars cropped off).
 */
export function PicHotspots({ pic, className = "" }: { pic: ScenePic; className?: string }) {
  const { shown } = useInvite();
  const bar = pic.navBar;
  if (!bar || pic.navItems.length === 0) return null;
  const n = pic.navItems.length;
  const edge = (k: number) => bar.left + ((bar.right - bar.left) * k) / n;
  return (
    <nav className={`bf-hotbar ${className}`} aria-label={ui.jumpLinksLabel}>
      {pic.navItems.map((id, i) => {
        if (!shown(id)) return null; // keeps the other links over their own painted icons
        const label = navSections.find((s) => s.id === id)?.label ?? id;
        return (
          <a
            key={id}
            href={`#${id}`}
            onClick={(e) => onSectionLink(e, id)}
            className="bf-hot"
            aria-label={label}
            title={label}
            style={{
              left: `${edge(i) * 100}%`,
              width: `${(edge(i + 1) - edge(i)) * 100}%`,
              top: `${bar.top * 100}%`,
              height: `${(bar.bottom - bar.top) * 100}%`,
            }}
          />
        );
      })}
    </nav>
  );
}

/* ------------------------------------------------------------------ */

/** Marigold + rose swags strung across the top, like the family's printed card. */
const GARLAND = (() => {
  let s = `<rect x="0" y="4" width="1200" height="6" rx="3" fill="url(#gGold)"/>`;
  for (let i = 0; i < 3; i++) {
    s += AX.swag(i * 400, (i + 1) * 400, 10, 30, 8, "rose") + AX.swag(i * 400, (i + 1) * 400, 12, 56, 11, "mari");
  }
  [0, 400, 800, 1200].forEach((x, i) => {
    s += `<g class="orn-sway" style="transform-origin:${x}px 10px;--dur:${6 + i * 0.7}s;--del:${-i * 1.3}s">${AX.strand(x, 10, 74 + (i % 2) * 18, "mari", 8, "rose")}</g>`;
  });
  return s;
})();

const LAMP = AX.lantern(0, 0, 60, 1, "#ffcf6b", 0.8);

/** A gold mandala that turns slowly behind the picture. */
const MANDALA = `<g transform="translate(500 500)">${ART.mandala(480, "#ffd77a", "")}<g opacity=".7">${ART.mandala(300, "#fff0c2", "")}</g></g>`;

/** Marigold strand wound down a pillar. */
const PILLAR_STRAND = AX.strand(30, 0, 520, "mari", 9, "rose");

const DIYAS: { left: string; bottom: string; size: string; del: number }[] = [
  { left: "3%", bottom: "4svh", size: "clamp(34px, 4vw, 56px)", del: 0 },
  { left: "13%", bottom: "1.2svh", size: "clamp(28px, 3.4vw, 48px)", del: 1.4 },
  { left: "86%", bottom: "1.5svh", size: "clamp(28px, 3.4vw, 48px)", del: 0.7 },
  { left: "94%", bottom: "4.6svh", size: "clamp(34px, 4vw, 56px)", del: 2.1 },
];

/** The row of lamps lit before the picture. */
const DIYA_ROW = Array.from({ length: 9 }, (_, i) => ({ s: i % 2 ? 0.9 : 1.1, del: (i * 0.37) % 1.6 }));

/** Lotus and marigold petals drifting up through the light around the picture.
 *  Performance: 12 on desktop, phones show the first 6 (blessings-family.css). */
const PETALS = Array.from({ length: 12 }, (_, i) => ({
  x: `${(i * 37 + 9) % 96 + 2}%`,
  s: 10 + ((i * 7) % 4) * 4,
  dur: 9 + (i % 5) * 1.6,
  del: -((i * 1.9) % 11),
  dx: `${(i % 2 ? 1 : -1) * (14 + (i % 3) * 10)}px`,
  k: i % 3 === 2 ? "m" : "l",
}));

const narrow = () => window.matchMedia("(max-width: 760px)").matches;

/**
 * 2 · Divine Blessings — sunrise over the temple: marigolds, swinging brass
 * bells, diyas and Lord Ganesha (drawn, kept at the family's request) with the
 * shloka. Scrolling on, the temple blazes saffron: pillars slide in, a gold
 * mandala opens and the family's "Divine Blessings" picture (Ganesha, Shiva &
 * Parvati) turns in from deep perspective to fill the stage, shown whole.
 */
export function BlessingsSection() {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, ({ reduced, root }) => {
    const tl = sceneTimeline(root, {
      reduced, fx: "divine",
      clip: ["circle(0% at 50% 55%)", "circle(75% at 50% 55%)"],
      camFrom: 1.35, focus: [800, 520],
    });
    if (!tl) return;
    const $$ = (s: string) => root.querySelectorAll<HTMLElement>(s);
    const vw = () => window.innerWidth;

    // Act 1 · the shloka and the drawn Ganesha
    tl.fromTo($$(".lightRays"), { opacity: 0 }, { opacity: 1, duration: 3 }, 0)
      .fromTo(".bl-glow", { opacity: 0.25 }, { opacity: 1, duration: 3.4, ease: "sine.inOut" }, 0)
      .fromTo(".bl-rays", { autoAlpha: 0, scale: 0.85, transformOrigin: "50% 0%" }, { autoAlpha: 1, scale: 1, duration: 3 }, 0.2)
      .fromTo(".orn-garland-wrap", { yPercent: -110 }, { yPercent: 0, duration: 1.4, ease: "back.out(1.4)" }, 0.1)
      .fromTo(".bl-bell", { yPercent: -70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.8, stagger: 0.25, ease: "back.out(1.2)" }, 0.4)
      .fromTo(".bl-lamp", { yPercent: -100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.6, stagger: 0.2, ease: "back.out(1.3)" }, 0.6)
      .fromTo(".deity", { autoAlpha: 0, y: 60, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 2.4 }, 0.3)
      .fromTo(".deity .g-halo", { scale: 0.6, transformOrigin: "50% 41%" }, { scale: 1, duration: 3 }, 0.3)
      .fromTo(".bl-diya", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.3 }, 1.4)
      .fromTo(".b-eyebrow", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 1 }, 0.8)
      // (opacity + transform only: a scrubbed blur filter repainted the text every frame)
      .fromTo(".b-shloka span", { autoAlpha: 0, y: 14, scale: 1.04 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.4, stagger: 0.6 }, 1.2)
      .fromTo(".b-trans", { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.4 }, 2.6);

    // Act 2 · the temple blazes saffron and the picture turns in to fill the stage
    tl.to(".bl-act1 .copy", { autoAlpha: 0, y: -60, duration: 0.9, ease: "power2.in" }, 4.1)
      .to(".deity", { autoAlpha: 0, y: 70, scale: 0.84, duration: 1 }, 4.1)
      .to($$(".bl-diya"), { autoAlpha: 0, y: 20, duration: 0.6 }, 4.3)
      .fromTo(".bl-sky", { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.4, ease: "sine.inOut" }, 4.2)
      .fromTo(".bl-godrays", { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 2 }, 4.4)
      .fromTo(".bl-pillar.l", { xPercent: -130 }, { xPercent: 0, duration: 1.4, ease: "power3.out" }, 4.4)
      .fromTo(".bl-pillar.r", { xPercent: 130 }, { xPercent: 0, duration: 1.4, ease: "power3.out" }, 4.4)
      .to($$(".bl-pillar"), { yPercent: -2.5, duration: 4, ease: "none" }, 6)
      .to($$(".bl-bell"), {
        // hang the bells over the pillars so they frame the picture; on phones they bow out
        x: (_: number, el: HTMLElement) => {
          if (narrow()) return 0;
          const c = el.offsetLeft + el.offsetWidth / 2;
          return (el.classList.contains("l") ? 0.05 : 0.95) * vw() - c;
        },
        autoAlpha: () => (narrow() ? 0 : 1),
        duration: 1.4, ease: "power2.inOut",
      }, 4.3)
      .fromTo(".bl-halo", { autoAlpha: 0, scale: 0.3 }, { autoAlpha: 1, scale: 1, duration: 2 }, 4.7)
      .fromTo(".bl-mandala", { autoAlpha: 0, scale: 0.25, rotation: -120 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 2.6, ease: "power3.out" }, 4.6)
      .fromTo(".bl-frame",
        { autoAlpha: 0, scale: 0.34, y: () => window.innerHeight * 0.16, rotationX: 64, rotationY: -26, rotationZ: -9, transformPerspective: 1200 },
        { autoAlpha: 1, scale: 1, y: 0, rotationX: 0, rotationY: 0, rotationZ: 0, duration: 2.6, ease: "power3.out" }, 4.9)
      // (scale instead of a letter-spacing tween, which re-laid-out the text every frame)
      .fromTo(".bl-head", { autoAlpha: 0, y: 18, scale: 1.12 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.2 }, 6.2)
      .fromTo(".bl-crest", { autoAlpha: 0, y: -26, scale: 0.6 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.9, ease: "back.out(1.6)" }, 6.6)
      .fromTo($$(".bl-corner"), { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.6, stagger: 0.08, ease: "back.out(2)" }, 6.7)
      .fromTo(".bl-shimmer", { xPercent: -160 }, { xPercent: 420, duration: 1.4, ease: "power1.inOut" }, 7.1)
      .fromTo(".bl-flare", { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1.2, duration: 0.6, ease: "sine.out" }, 7.2)
      .to(".bl-flare", { autoAlpha: 0, scale: 1.6, duration: 0.8, ease: "sine.in" }, 7.8)
      .fromTo(wordsIn(root.querySelector(".bl-cap")), { yPercent: 115 }, { yPercent: 0, duration: 0.6, stagger: 0.04, ease: "power3.out" }, 7.4)
      .fromTo($$(".bl-row-diya"), { autoAlpha: 0, y: 26, scale: 0.6 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.09, ease: "back.out(1.8)" }, 6.4)
      .fromTo(".bl-petals", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 6.6);
  });

  return (
    <SceneShell id="blessings" sectionRef={ref} env="temple" eager len={LEN} label={ui.sectionLabel}>
      <div className="bl-glow" aria-hidden="true" />
      <div className="bl-rays" aria-hidden="true" />

      {/* Act 2 sky: saffron-vermilion blaze with turning god-rays (sits under the bells and copy) */}
      <div className="bl-sky" aria-hidden="true">
        <span className="bl-godrays" />
      </div>
      {(["l", "r"] as const).map((s) => (
        <Pillar key={s} side={s} />
      ))}

      <div className="orn-garland-wrap" aria-hidden="true">
        <div className="bl-sway">
          <svg className="orn-garland" viewBox="0 0 1200 130" dangerouslySetInnerHTML={{ __html: GARLAND }} />
        </div>
      </div>
      <Bell side="l" dur={3.4} del={0} />
      <Bell side="r" dur={3.9} del={-1.6} />
      {(["l", "r"] as const).map((s) => (
        <svg key={s} className={`bl-lamp ${s}`} viewBox="-30 0 60 136" aria-hidden="true" dangerouslySetInnerHTML={{ __html: LAMP }} />
      ))}

      {/* Act 1 */}
      <div className="bl-act1">
        <div className="copy">
          <p className="b-eyebrow eyebrow text-champagne text-glow">{copy.blessings.eyebrow}</p>
          <p className="b-shloka mt-3 font-deva leading-relaxed text-glow gold-text" lang="sa" style={{ fontSize: "clamp(1.05rem, 4.2vw, 1.75rem)" }}>
            {copy.blessings.shloka.map((l) => (
              <span key={l} className="block">{l}</span>
            ))}
          </p>
          <p className="b-trans mx-auto mt-2 max-w-lg font-display italic text-ivory/90 text-glow" style={{ fontSize: "clamp(.92rem, 2.9vw, 1.12rem)" }}>
            “{copy.blessings.translation}”
          </p>
        </div>
        <div
          className="deity pointer-events-none absolute left-0 right-0 z-3 mx-auto"
          style={{ bottom: "calc(var(--nav-h) + 1.5svh)", width: "calc(min(40svh, 78vw) * 400 / 460)", aspectRatio: "400 / 460" }}
          role="img"
          aria-label={ui.ganeshaLabel}
          dangerouslySetInnerHTML={{ __html: ART.ganesha() }}
        />
      </div>

      {DIYAS.map((d, i) => (
        <span
          key={i}
          className="bl-diya"
          aria-hidden="true"
          style={{ left: `calc(${d.left} - ${d.size} / 2)`, bottom: `calc(var(--nav-h) + ${d.bottom})`, "--ds": d.size } as CSSProperties}
        >
          <span className="orn-bob block" style={{ "--del": `${-d.del}s`, "--dur": `${4 + i * 0.6}s` } as CSSProperties}>
            <svg viewBox="-42 -48 84 70" dangerouslySetInnerHTML={{ __html: AX.diya(0, 0, 1.1) }} />
          </span>
        </span>
      ))}

      {/* Act 2 · the family's picture, whole, as the hero of the scene */}
      <div className="bl-act2" style={{ "--par": `${PIC.width} / ${PIC.height}`, "--parn": PIC.width / PIC.height } as CSSProperties}>
        <div className="bl-halo" aria-hidden="true">
          <span className="bl-halo-glow" />
          <span className="bl-halo-rays" />
        </div>
        <div className="bl-mandala" aria-hidden="true">
          <svg viewBox="0 0 1000 1000" dangerouslySetInnerHTML={{ __html: MANDALA }} />
        </div>
        <div className="bl-petals" aria-hidden="true">
          {PETALS.map((p, i) => (
            <span
              key={i}
              className={`bl-petal ${p.k}`}
              style={{ left: p.x, "--ps": `${p.s}px`, "--dur": `${p.dur}s`, "--del": `${p.del}s`, "--dx": p.dx } as CSSProperties}
            />
          ))}
        </div>

        <div className="bl-hero">
          <p className="bl-head">{copy.blessings.eyebrow}</p>
          <figure className="bl-frame">
            <svg className="bl-crest" viewBox="0 0 220 70" aria-hidden="true">
              <path d="M10 66Q60 66 80 40Q96 20 110 4Q124 20 140 40Q160 66 210 66Z" fill="url(#gGold)" stroke="#8a6a22" strokeWidth="1" />
              <path d="M40 66Q74 60 92 38Q102 26 110 16Q118 26 128 38Q146 60 180 66" fill="none" stroke="#fff3c8" strokeWidth="1" opacity=".75" />
              {[-1, 1].map((d) => (
                <path key={d} d={`M110 58Q${110 + d * 22} 46 ${110 + d * 30} 26Q${110 + d * 12} 34 110 50Z`} fill="#f0a020" stroke="#c0390f" strokeWidth=".8" />
              ))}
              <path d="M110 58Q98 40 110 20Q122 40 110 58Z" fill="#ffd23f" stroke="#c0390f" strokeWidth=".8" />
              <circle cx="110" cy="62" r="4" fill="#c0390f" stroke="#f8e6a8" strokeWidth="1" />
            </svg>
            {(["tl", "tr", "bl", "br"] as const).map((c) => (
              <svg key={c} className={`bl-corner ${c}`} viewBox="0 0 40 40" aria-hidden="true">
                <path d="M3 37V12Q3 3 12 3H37Q24 6 18 13Q22 18 18 22Q13 18 13 22Q6 26 3 37Z" fill="url(#gGold)" stroke="#6b4612" strokeWidth=".8" />
                <circle cx="11" cy="11" r="3.6" fill="#c0390f" stroke="#f8e6a8" strokeWidth="1" />
              </svg>
            ))}
            <div className="bl-mat">
              <div className="bl-pic">
                <Image src={PIC.src} alt={PIC.alt} fill sizes="(max-width: 760px) 96vw, 1180px" style={{ objectFit: "contain" }} />
                <PicHotspots pic={PIC} />
                <span className="bl-shimmer" aria-hidden="true" />
              </div>
            </div>
            <span className="bl-flare" aria-hidden="true" />
          </figure>
          <p className="bl-cap">
            <Words text={copy.blessings.line} />
          </p>
        </div>

        <div className="bl-row" aria-hidden="true">
          {DIYA_ROW.map((d, i) => (
            <span key={i} className="bl-row-diya" style={{ "--s": d.s } as CSSProperties}>
              <span className="orn-bob block" style={{ "--del": `${-d.del}s`, "--dur": `${3.6 + (i % 3) * 0.5}s` } as CSSProperties}>
                <svg viewBox="-42 -48 84 70" dangerouslySetInnerHTML={{ __html: AX.diya(0, 0, 1.1) }} />
              </span>
            </span>
          ))}
        </div>
      </div>
    </SceneShell>
  );
}

/** A carved sandstone-and-gold temple pillar with a marigold strand wound down it. */
function Pillar({ side }: { side: "l" | "r" }) {
  return (
    <div className={`bl-pillar ${side}`} aria-hidden="true">
      <svg className="bl-pillar-cap" viewBox="0 0 120 120" preserveAspectRatio="xMidYMax meet">
        <path d="M0 0H120V14H0Z" fill="#7a2a10" />
        <path d="M-4 14H124L116 30H4Z" fill="url(#gGold)" stroke="#6b3a12" strokeWidth="1" />
        <path d="M8 30H112Q104 54 92 60H28Q16 54 8 30Z" fill="#d98a2e" stroke="#6b3a12" strokeWidth="1" />
        {[22, 42, 60, 78, 98].map((x) => (
          <path key={x} d={`M${x} 32Q${x + 4} 46 ${x} 56`} stroke="#8a3f12" strokeWidth="1.4" fill="none" />
        ))}
        {/* lotus band */}
        {[18, 38, 60, 82, 102].map((x) => (
          <path key={x} d={`M${x} 86Q${x - 9} 74 ${x} 62Q${x + 9} 74 ${x} 86Z`} fill="#f0a020" stroke="#c0390f" strokeWidth=".8" />
        ))}
        <path d="M14 60H106V64H14Z" fill="url(#gGold)" />
        <path d="M12 86H108L104 98H16Z" fill="url(#gGold)" stroke="#6b3a12" strokeWidth=".8" />
        <path d="M18 98H102V120H18Z" fill="#b8692a" />
        <circle cx="60" cy="109" r="6" fill="#c0390f" stroke="#f8e6a8" strokeWidth="1.4" />
      </svg>
      <div className="bl-pillar-shaft">
        <svg className="bl-pillar-strand" viewBox="0 0 60 560" preserveAspectRatio="xMidYMin meet" dangerouslySetInnerHTML={{ __html: PILLAR_STRAND }} />
      </div>
      <svg className="bl-pillar-base" viewBox="0 0 120 80" preserveAspectRatio="xMidYMin meet">
        <path d="M16 0H104V10H16Z" fill="url(#gGold)" />
        <path d="M10 10H110L114 30H6Z" fill="#c9792a" stroke="#6b3a12" strokeWidth="1" />
        {[20, 40, 60, 80, 100].map((x) => (
          <path key={x} d={`M${x} 12Q${x - 7} 21 ${x} 28Q${x + 7} 21 ${x} 12Z`} fill="#ffd23f" opacity=".85" />
        ))}
        <path d="M2 30H118V46H2Z" fill="url(#gGold)" stroke="#6b3a12" strokeWidth="1" />
        <path d="M-4 46H124V80H-4Z" fill="#7a2a10" />
      </svg>
    </div>
  );
}

/** A hanging brass temple bell on a gold chain, swinging gently. */
function Bell({ side, dur, del }: { side: "l" | "r"; dur: number; del: number }) {
  const g = `blBrass-${side}`;
  return (
    <div className={`bl-bell ${side}`} aria-hidden="true">
      <div className="bl-bell-swing" style={{ "--dur": `${dur}s`, "--del": `${del}s` } as CSSProperties}>
        <span className="bl-chain" />
        <svg viewBox="0 0 100 150">
          <defs>
            <linearGradient id={g} x1="0" x2="1">
              <stop offset="0" stopColor="#6b4612" />
              <stop offset=".28" stopColor="#f3d98c" />
              <stop offset=".55" stopColor="#c8952f" />
              <stop offset="1" stopColor="#5e3c0e" />
            </linearGradient>
          </defs>
          {/* red-and-yellow sacred thread with a marigold */}
          <path d="M44 4q6 8 12 0" stroke="#c8102e" strokeWidth="3" fill="none" />
          <path d="M46 6l-6 14M54 6l6 14" stroke="#e0761a" strokeWidth="2.4" />
          <circle cx="50" cy="12" r="7" fill="#f0a020" stroke="#e0761a" strokeWidth="3" strokeDasharray="3 2" />
          <circle cx="50" cy="12" r="2.2" fill="#c95f00" />
          {/* crown */}
          <rect x="42" y="20" width="16" height="10" rx="3" fill={`url(#${g})`} stroke="#5e3c0e" strokeWidth=".8" />
          <path d="M38 32h24l-3 6H41Z" fill={`url(#${g})`} stroke="#5e3c0e" strokeWidth=".8" />
          {/* dome */}
          <path d="M50 36C28 36 24 60 24 84C24 104 16 114 8 120H92C84 114 76 104 76 84C76 60 72 36 50 36Z" fill={`url(#${g})`} stroke="#5e3c0e" strokeWidth="1" />
          <path d="M27 62Q50 54 73 62M25 100Q50 94 75 100" stroke="#7a5418" strokeWidth="2" fill="none" />
          <path d="M26 66Q50 59 74 66" stroke="#fff0c0" strokeWidth=".8" fill="none" opacity=".7" />
          <g fill="#7a5418">{[34, 42, 50, 58, 66].map((x) => <circle key={x} cx={x} cy={x === 50 ? 80 : 82} r="1.8" />)}</g>
          <path d="M36 44Q31 70 32 100" stroke="#fff6d8" strokeWidth="4" fill="none" opacity=".35" strokeLinecap="round" />
          {/* rim + clapper */}
          <ellipse cx="50" cy="120" rx="43" ry="7" fill="#8a6a22" />
          <ellipse cx="50" cy="119" rx="36" ry="4.2" fill="#2e1a06" />
          <line x1="50" y1="119" x2="50" y2="134" stroke="#5e3c0e" strokeWidth="2.4" />
          <circle cx="50" cy="137" r="7" fill={`url(#${g})`} stroke="#5e3c0e" strokeWidth=".8" />
        </svg>
      </div>
    </div>
  );
}
