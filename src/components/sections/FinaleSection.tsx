"use client";
import type { CSSProperties, MouseEvent } from "react";
import { useRef } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, MessageCircle } from "lucide-react";
import { SceneShell } from "./SceneShell";
import { Words } from "@/components/motion/Words";
import { useScene } from "@/components/motion/useScene";
import { ContactCard, WaGlyph, formatPhone } from "@/components/ui/ContactCard";
import { contacts, copy, media, photoShare, waLink, wedding } from "@/data/wedding";
import { ART } from "@/lib/art";
import { fxBurst, registerGsap } from "@/lib/motion";
import { ENTRY, sceneTimeline, wordsIn } from "@/lib/scene";
import "@/styles/finale.css";
import ui from "@/../content/ui/thanks.json";

/** Replaces {name} placeholders in an editable string. */
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in v ? String(v[k]) : m));

const AX = ART as typeof ART & {
  swag(x1: number, x2: number, y: number, sag: number, r?: number, kind?: "mari" | "rose"): string;
  strand(x: number, y0: number, L: number, kind?: "mari" | "rose" | "jasmine", r?: number, end?: "bell" | "rose" | ""): string;
  lantern(x: number, y0: number, len: number, s?: number, col?: string, d?: number): string;
};

/** The family picture (painted icon bar already cropped off) — shown whole at its own aspect ratio. */
const PIC = media.familyGhat;

/** Scroll to a section (local helper; the shared nav helper lives in the NavBar). */
function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const extra = !reduce && el.classList.contains("overlap") ? window.innerHeight * ENTRY : 0;
  const top = id === "top" ? 0 : el.getBoundingClientRect().top + window.scrollY + extra;
  window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  history.replaceState(null, "", `#${id}`);
}
const onNav = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
  e.preventDefault();
  goTo(id);
};

const GARLAND = (() => {
  let s = `<rect x="0" y="4" width="1200" height="6" rx="3" fill="url(#gGold)"/>`;
  for (let i = 0; i < 4; i++) s += AX.swag(i * 300, (i + 1) * 300, 10, 22, 7, "rose") + AX.swag(i * 300, (i + 1) * 300, 12, 46, 10, "mari");
  return s;
})();
const HANG = AX.strand(15, 0, 290, "mari", 9, "rose");
/** Long marigold strings hanging inside the palace arch (like the reference card). */
const STRANDS_L = AX.strand(16, 0, 420, "mari", 10, "bell") + AX.strand(42, 0, 300, "mari", 8.5, "rose");
const STRANDS_R = AX.strand(44, 0, 420, "mari", 10, "bell") + AX.strand(18, 0, 300, "mari", 8.5, "rose");

/** Cusped (multifoil) palace arch: carved wood band with the opening cut out. Stretches to the stage width. */
const ARCH_IN = "M960 170C960 118 900 72 842 64Q806 38 762 50Q706 18 644 34Q576 4 500 20Q424 4 356 34Q294 18 238 50Q194 38 158 64C100 72 40 118 40 170";

/** Deterministic sparkles + petals (no Math.random, so server and client agree).
 *  Desktop: 12 sparkles + 8 petals; phones: 6 + 5 (the rest are display:none). */
const SPARKS = Array.from({ length: 12 }, (_, i) => ({
  left: `${6 + ((i * 53) % 88)}%`,
  top: `${10 + ((i * 29) % 62)}%`,
  s: 6 + ((i * 7) % 10),
  dur: `${1.8 + ((i * 3) % 7) / 4}s`,
  del: `${-((i * 0.37) % 2.4).toFixed(2)}s`,
  cls: i % 2 ? "hidden md:block" : "",
}));
const PETALS = Array.from({ length: 8 }, (_, i) => ({
  left: `${(i * 41 + 9) % 100}%`,
  dur: `${9 + ((i * 5) % 7)}s`,
  del: `${-((i * 11) % 13)}s`,
  s: 0.7 + ((i * 3) % 5) / 10,
  c: ["#ffb31a", "#ff8f1f", "#f6c445", "#e0761a"][i % 4],
  cls: i >= 5 ? "hidden md:block" : "",
}));

/** Small heap of marigolds for the diya ledge. */
const Heap = () => (
  <svg viewBox="-26 -18 52 26" className="fi-heap">
    {[[-14, 0, 8, "#ff8f1f"], [14, 0, 8, "#ffb31a"], [0, -6, 9.5, "#ffc22e"], [-4, 2, 7, "#e0761a"], [7, 3, 6.5, "#ff9d2e"]].map(([x, y, r, c], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill={c as string} stroke="#c95f00" strokeWidth={(r as number) * 0.4} strokeDasharray={`${(r as number) * 0.34} ${(r as number) * 0.22}`} />
    ))}
    <path d="M-22 6Q-12 0-4 6M4 6Q14 0 22 6" stroke="#4e7a3a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
  </svg>
);

type Lamp = { x: string; len: number; s: number; cls: string; d: number };
const LAMPS: Lamp[] = [
  { x: "15%", len: 30, s: 1, cls: "", d: 0 },
  { x: "85%", len: 30, s: 1, cls: "", d: 1.2 },
  { x: "24%", len: 90, s: 0.9, cls: "hidden md:block", d: 0.6 },
  { x: "76%", len: 90, s: 0.9, cls: "hidden md:block", d: 1.8 },
];
const lampSvg = (l: Lamp) => AX.lantern(0, 0, l.len, l.s, "#ffcf6b", l.d);
const lampH = (l: Lamp) => l.len + 70 * l.s;

/**
 * 10 · Thank-you finale — the family portrait (shown whole) in a gold frame under a
 * carved palace arch: marigold strings, brass lanterns, sparkles, petals and a
 * ledge of diyas. All ambient motion is CSS and stops under prefers-reduced-motion.
 */
export function FinaleSection() {
  const ref = useRef<HTMLElement>(null);
  const afterRef = useRef<HTMLElement>(null);

  // Contact block: cards stagger in once as they scroll into view (skipped under reduced motion).
  useScene(afterRef, ({ reduced, root }) => {
    if (reduced) return;
    const { gsap } = registerGsap();
    gsap.from(root.querySelector(".fc-share"), {
      autoAlpha: 0, y: 40, scale: 0.96, duration: 0.9, ease: "power3.out",
      scrollTrigger: { trigger: root, start: "top 85%", once: true },
    });
    gsap.from(root.querySelectorAll(".fc-head, .cc-card"), {
      autoAlpha: 0, y: 36, duration: 0.8, stagger: 0.12, ease: "power3.out",
      scrollTrigger: { trigger: root.querySelector(".fc-head"), start: "top 88%", once: true },
    });
  });

  useScene(ref, ({ reduced, root }) => {
    const tl = sceneTimeline(root, { reduced, fx: "finale", focus: [800, 600] });
    if (!tl) return;
    tl.fromTo(".fi-sun", { opacity: 1 }, { opacity: 0.25, duration: 4, ease: "sine.inOut" }, 0)
      .fromTo(".fi-pillar.l", { xPercent: -105 }, { xPercent: 0, duration: 1.2, ease: "power3.out" }, 0)
      .fromTo(".fi-pillar.r", { xPercent: 105 }, { xPercent: 0, duration: 1.2, ease: "power3.out" }, 0)
      .fromTo(".fi-arch", { yPercent: -105 }, { yPercent: 0, duration: 1.2, ease: "power3.out" }, 0.15)
      .fromTo(".fi-strands", { autoAlpha: 0, scaleY: 0.15, transformOrigin: "50% 0%" }, { autoAlpha: 1, scaleY: 1, duration: 1.4, stagger: 0.1 }, 0.9)
      .fromTo(".fi-sparks", { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.6 }, 2)
      .fromTo(".fi-ledge-glow", { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.6 }, 2.8)
      .fromTo(".fi-night", { opacity: 0.15 }, { opacity: 1, duration: 4, ease: "sine.inOut" }, 0)
      .fromTo(".orn-garland-wrap", { yPercent: -110 }, { yPercent: 0, duration: 1.2, ease: "back.out(1.4)" }, 0.2)
      .fromTo(".fi-lantern", { autoAlpha: 0, y: -50 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.2 }, 0.4)
      .fromTo(".fi-lglow", { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 2.4, stagger: 0.2 }, 1.2)
      .fromTo(".fi-frame", { autoAlpha: 0, y: 140, scale: 0.88 }, { autoAlpha: 1, y: 0, scale: 1, duration: 2.2, ease: "power3.out" }, 0.6)
      .fromTo(".fi-hang", { autoAlpha: 0, scaleY: 0.2, transformOrigin: "50% 0%" }, { autoAlpha: 1, scaleY: 1, duration: 1.2, stagger: 0.15 }, 1.8)
      .fromTo(".fi-eyebrow", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 1.4)
      .fromTo(wordsIn(root.querySelector(".fi-thanks")), { yPercent: 115 }, { yPercent: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" }, 1.8)
      .fromTo(".fi-flourish path", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: "power1.inOut" }, 2.8)
      .fromTo(".fi-sign, .fi-actions", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.3 }, 3.2)
      .fromTo(".fi-ledge > *", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.06 }, 3)
      .to({}, { duration: 1 });

    // Final petal + gold burst, once the whole scene has come together.
    const { ScrollTrigger } = registerGsap();
    let fired = false;
    ScrollTrigger.create({
      trigger: root,
      start: () => `top+=${Math.max(0, root.offsetHeight - window.innerHeight) * 0.82} top`,
      invalidateOnRefresh: true,
      onEnter: () => {
        if (fired) return;
        fired = true;
        const r = root.querySelector(".fi-frame")!.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height * 0.35;
        fxBurst(cx, cy, 70, "finale");
        fxBurst(cx, cy, 40, "gold");
      },
      onLeaveBack: () => { fired = false; },
    });
  });

  const wa = wedding.rsvpWhatsApp
    ? `https://wa.me/${wedding.rsvpWhatsApp}?text=${encodeURIComponent(fill(ui.rsvpMessage, { bride: wedding.bride, groom: wedding.groom }))}`
    : "";

  return (
    <>
    <SceneShell id="thanks" sectionRef={ref} env="courtyard" night overlap={false} len={240} label={ui.sectionLabel}>
      <div className="fi-sun" aria-hidden="true" />
      <div className="fi-night" aria-hidden="true" />
      <div className="fi-pillar l" aria-hidden="true" />
      <div className="fi-pillar r" aria-hidden="true" />
      <svg className="fi-arch" viewBox="0 0 1000 170" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="fiWood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a170a" />
            <stop offset=".55" stopColor="#6b3416" />
            <stop offset="1" stopColor="#4a1f0c" />
          </linearGradient>
        </defs>
        <path d={`M0 0H1000V170${ARCH_IN.replace(/^M960 170/, "H960")}H0Z`} fill="url(#fiWood)" />
        <path d="M0 14H1000" stroke="#c5a46d" strokeWidth="3" vectorEffect="non-scaling-stroke" />
        <path d="M0 22H1000" stroke="#8a6a22" strokeWidth="1" strokeDasharray="2 6" vectorEffect="non-scaling-stroke" />
        <path d={ARCH_IN} fill="none" stroke="#e7c27a" strokeWidth="3" vectorEffect="non-scaling-stroke" />
        <path d={ARCH_IN} transform="translate(0 -9)" fill="none" stroke="#b8892e" strokeWidth="1.2" strokeDasharray="1 5" vectorEffect="non-scaling-stroke" />
      </svg>
      <svg className="fi-medallion" viewBox="-40 -40 80 80" aria-hidden="true">
        <circle r="34" fill="url(#gGold)" stroke="#8a6a22" strokeWidth="1.5" />
        <circle r="26" fill="#5a1a2c" />
        {Array.from({ length: 8 }, (_, i) => (
          <ellipse key={i} rx="5" ry="15" cy="-11" fill="#f3d98c" opacity=".85" transform={`rotate(${i * 45})`} />
        ))}
        <circle r="6" fill="#a43a35" stroke="#f8e6a8" strokeWidth="1.5" />
      </svg>
      <div className="fi-strands l" aria-hidden="true">
        <svg viewBox="0 0 60 440" dangerouslySetInnerHTML={{ __html: STRANDS_L }} />
      </div>
      <div className="fi-strands r" aria-hidden="true">
        <svg viewBox="0 0 60 440" dangerouslySetInnerHTML={{ __html: STRANDS_R }} />
      </div>
      <div className="fi-sparks" aria-hidden="true">
        {SPARKS.map((p, i) => (
          <span key={i} className={`fi-spark ${p.cls}`} style={{ left: p.left, top: p.top, width: p.s, height: p.s, "--dur": p.dur, "--del": p.del } as CSSProperties} />
        ))}
        {PETALS.map((p, i) => (
          <span key={`p${i}`} className={`fi-petal ${p.cls}`} style={{ left: p.left, "--dur": p.dur, "--del": p.del, "--s": p.s, "--c": p.c } as CSSProperties} />
        ))}
      </div>
      <div className="orn-garland-wrap" aria-hidden="true">
        <svg className="orn-garland" viewBox="0 0 1200 80" dangerouslySetInnerHTML={{ __html: GARLAND }} />
      </div>
      {LAMPS.map((l, i) => {
        const h = lampH(l);
        const px = `clamp(70px, ${h / 9}svh, ${h * 1.1}px)`;
        return (
          <div key={i} className={l.cls} aria-hidden="true">
            <span className="fi-lglow" style={{ left: l.x, top: `calc(${px} * ${(l.len + 30 * l.s) / h})` }} />
            <svg
              className="fi-lantern"
              viewBox={`-40 0 80 ${h}`}
              style={{ left: `calc(${l.x} - ${px} * ${40 / h})`, "--lh": px, "--sdel": `${-l.d}s`, aspectRatio: `80 / ${h}` } as CSSProperties}
              dangerouslySetInnerHTML={{ __html: lampSvg(l) }}
            />
          </div>
        );
      })}

      <div className="fi-wrap">
        <p className="fi-eyebrow eyebrow text-champagne text-glow">{copy.finale.eyebrow}</p>
        <h2 className="fi-thanks font-display font-semibold leading-tight text-glow gold-text">
          <Words text={copy.finale.thankYou} />
        </h2>
        <svg className="fi-flourish" viewBox="0 0 300 18" aria-hidden="true">
          <path pathLength={1} d="M4 9C50 9 70 2 110 9S140 16 150 9 S170 2 190 9 250 9 296 9" stroke="#e7c27a" strokeWidth="1.4" fill="none" />
          <path pathLength={1} d="M150 3l5 6-5 6-5-6Z" stroke="#e7c27a" strokeWidth="1.2" fill="none" />
        </svg>

        <figure className="fi-frame" style={{ "--ar": `${PIC.width} / ${PIC.height}` } as CSSProperties}>
          <svg className="fi-crest" viewBox="0 0 240 70" aria-hidden="true">
            <path d="M4 70V58Q20 58 28 46Q40 50 50 38Q64 42 72 28Q90 30 98 16Q112 18 120 4Q128 18 142 16Q150 30 168 28Q176 42 190 38Q200 50 212 46Q220 58 236 58V70Z" fill="url(#gGold)" stroke="#8a6a22" strokeWidth="1" />
            <path d="M22 70V64Q34 63 40 54Q50 57 58 47Q70 50 77 38Q92 40 99 28Q111 30 120 18Q129 30 141 28Q148 40 163 38Q170 50 182 47Q190 57 200 54Q206 63 218 64V70Z" fill="#5a1a2c" />
            <circle cx="120" cy="44" r="9" fill="url(#gGold)" />
            <circle cx="120" cy="44" r="4" fill="#a43a35" />
            <circle cx="120" cy="4" r="3.5" fill="url(#gGold)" />
          </svg>
          <div className="fi-border">
            {(["tl", "tr", "bl", "br"] as const).map((c) => (
              <svg
                key={c}
                className="fi-corner"
                viewBox="0 0 22 22"
                aria-hidden="true"
                style={{
                  [c[0] === "t" ? "top" : "bottom"]: -6,
                  [c[1] === "l" ? "left" : "right"]: -6,
                  transform: `scale(${c[1] === "l" ? 1 : -1}, ${c[0] === "t" ? 1 : -1})`,
                }}
              >
                <path d="M2 20V8Q2 2 8 2H20Q12 4 9 9Q4 12 2 20Z" fill="#f3d98c" stroke="#8a6a22" strokeWidth=".8" />
                <circle cx="7" cy="7" r="2.2" fill="#a43a35" stroke="#f8e6a8" strokeWidth=".8" />
              </svg>
            ))}
            <div className="fi-mat">
              <div className="fi-pic">
                <Image src={PIC.src} alt={PIC.alt} fill sizes="(max-width: 768px) 92vw, 1040px" style={{ objectFit: "contain" }} />
              </div>
            </div>
          </div>
          <svg className="fi-hang l" viewBox="0 0 30 310" aria-hidden="true" dangerouslySetInnerHTML={{ __html: HANG }} />
          <svg className="fi-hang r" viewBox="0 0 30 310" aria-hidden="true" dangerouslySetInnerHTML={{ __html: HANG }} />
        </figure>

        <p className="fi-sign font-display italic text-champagne text-glow">
          {copy.finale.sign} <span className="hidden sm:inline" aria-hidden="true">&nbsp;·&nbsp;</span>{" "}
          <span className="gold-text block font-semibold not-italic sm:inline" style={{ textShadow: "none" }}>{wedding.hashtag}</span>
        </p>
        <div className="fi-actions flex flex-wrap justify-center gap-3">
          {wa && (
            <a className="btn-gold fi-wa" href={wa} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-5 w-5" aria-hidden="true" /> {ui.rsvpButton}
            </a>
          )}
          <a href="#share-memories" className="btn-line text-champagne" onClick={onNav("share-memories")}>
            <ArrowDown className="h-4 w-4" aria-hidden="true" /> {ui.jumpToShareButton}
          </a>
          <a href="#top" className="btn-line text-champagne" onClick={onNav("top")}>
            <ArrowUp className="h-4 w-4" aria-hidden="true" /> {copy.finale.again}
          </a>
        </div>
      </div>

      <div className="fi-ledge-glow" aria-hidden="true" />
      <div className="fi-ledge" aria-hidden="true">
        {Array.from({ length: 17 }, (_, i) =>
          i % 2 ? (
            <Heap key={i} />
          ) : (
            <svg key={i} className="fi-diya" viewBox="-42 -48 84 70" dangerouslySetInnerHTML={{ __html: AX.diya(0, 0, 1) }} />
          ),
        )}
      </div>
    </SceneShell>

    {/* Normal-flow block after the pinned stage: scrolls naturally on every screen size. */}
    <section id="share-memories" ref={afterRef} className="fc-after" aria-labelledby="fc-share-title">
      <div className="fc-inner">
        <div className="fc-share parchment">
          <svg className="fc-camera" viewBox="0 0 64 44" aria-hidden="true">
            <path d="M6 12h12l5-7h18l5 7h12a3 3 0 0 1 3 3v23a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V15a3 3 0 0 1 3-3Z" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
            <circle cx="32" cy="26" r="9.5" fill="none" stroke="currentColor" strokeWidth="2.6" />
            <circle cx="32" cy="26" r="4" fill="#b8892e" />
            <circle cx="52" cy="18" r="2" fill="currentColor" />
          </svg>
          <p className="fc-eyebrow">{ui.shareEyebrow}</p>
          <h3 id="fc-share-title" className="fc-title">{ui.shareTitle}</h3>
          <p className="fc-text">{ui.shareText}</p>
          <a className="fc-wa-big" href={waLink(photoShare.phone, photoShare.message)} target="_blank" rel="noopener noreferrer">
            <WaGlyph /> {ui.shareButton}
          </a>
          <p className="fc-note">
            {ui.shareNote} <b>{formatPhone(photoShare.phone)}</b>
          </p>
        </div>

        <div className="fc-head">
          <p className="eyebrow text-champagne">{ui.contactsEyebrow}</p>
          <h3 className="gold-text font-display">{ui.contactsTitle}</h3>
          <p className="fc-sub">{ui.contactsSub}</p>
        </div>
        <ul className="fc-grid">
          {contacts.map((c) => (
            <ContactCard key={c.name} name={c.name} role={c.role} phone={c.phone} />
          ))}
        </ul>
      </div>
    </section>
    </>
  );
}
