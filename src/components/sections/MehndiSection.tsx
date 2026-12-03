"use client";
import { useRef, type CSSProperties } from "react";
import { SceneShell } from "./SceneShell";
import { EventBrushCard } from "./CastSection";
import { PortraitFrame } from "@/components/characters/PortraitFrame";
import { Words } from "@/components/motion/Words";
import { useScene } from "@/components/motion/useScene";
import { InviteVideo } from "@/components/ui/InviteVideo";
import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { characters, copy, events, media, wedding } from "@/data/wedding";
import { ART } from "@/lib/art";
import { registerGsap } from "@/lib/motion";
import { sceneTimeline, wordsIn } from "@/lib/scene";
import ui from "@/../content/ui/mehndi.json";
import "@/styles/celebrations.css";

const LEN = 360;
const event = events.find((e) => e.id === "mehndi")!;

/* =====================================================================
   Shared by the Mehndi and Haldi scenes
   ===================================================================== */

type Tl = gsap.core.Timeline;
/** [selector, build] — build adds the element's entrance to a paused timeline. */
export type Reveal = [string, (el: HTMLElement, tl: Tl) => void];

/**
 * "Flowing" celebration scene. The drawn backdrop stays pinned while the
 * content column moves up exactly as fast as the page scrolls (1 : 1), so on
 * a phone it reads like an ordinary page — nothing is pushed off screen to
 * make room for the next item. The section height is sized to the content.
 * Each block plays its own entrance when it comes into view (and resets when
 * the guest scrolls back above the scene). Scrolling is never redirected.
 */
export function flowScene(root: HTMLElement, reveals: Reveal[]) {
  const { gsap, ScrollTrigger } = registerGsap();
  const stage = root.querySelector<HTMLElement>(".stage");
  const flow = root.querySelector<HTMLElement>(".cel-flow");
  if (!stage || !flow) return () => {};
  const origLen = root.style.getPropertyValue("--len");
  const S = () => stage.clientHeight || window.innerHeight;
  const over = () => Math.max(0, flow.offsetHeight - S());
  const size = () => root.style.setProperty("--len", `${Math.ceil(over() + S() * 2.35)}px`);
  size();
  ScrollTrigger.addEventListener("refreshInit", size);

  const items = reveals.flatMap(([sel, build]) =>
    Array.from(root.querySelectorAll<HTMLElement>(sel)).map((el) => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
      build(el, tl);
      return { el, tl, done: false };
    }),
  );
  let armed = false;
  // Which blocks are inside the reveal band (top 4% … 86% of the screen). An
  // IntersectionObserver replaces a getBoundingClientRect() per block per
  // scroll frame (which forced a style/layout flush on every frame).
  const inBand = new Set<Element>();
  const check = () => {
    if (!armed) return;
    for (const it of items) {
      if (!it.done && inBand.has(it.el)) {
        it.done = true;
        it.tl.play();
      }
    }
  };
  const band = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) inBand.add(e.target);
        else inBand.delete(e.target);
      }
      check();
    },
    { rootMargin: "-4% 0px -14% 0px" },
  );
  items.forEach((it) => band.observe(it.el));

  const move = gsap.fromTo(flow, { y: 0 }, {
    y: () => -over(),
    ease: "none",
    scrollTrigger: {
      trigger: root,
      start: () => `top+=${S() * 0.45} top`,
      end: () => `top+=${S() * 0.45 + over()} top`,
      scrub: 0.25,
      invalidateOnRefresh: true,
    },
  });
  // Reveals only arm once the scene's entry wipe is well under way.
  const gate = ScrollTrigger.create({
    trigger: root,
    start: () => `top+=${S() * 0.22} top`,
    end: "bottom top",
    onToggle: (s) => { armed = s.isActive; check(); },
    onLeaveBack: () => items.forEach((it) => { it.done = false; it.tl.pause(0); }),
  });

  return () => {
    ScrollTrigger.removeEventListener("refreshInit", size);
    band.disconnect();
    gate.kill();
    move.scrollTrigger?.kill();
    move.kill();
    items.forEach((it) => it.tl.kill());
    gsap.set(flow, { clearProps: "transform" });
    root.style.setProperty("--len", origLen);
  };
}

/** Draw every `[pathLength]` stroke inside `el` (henna / rangoli line-art). */
export function drawIn(tl: Tl, el: Element | null, at: number, duration = 1.6) {
  if (!el) return tl;
  const strokes = el.querySelectorAll("[pathLength]");
  const dots = el.querySelectorAll(".hn-dot");
  tl.fromTo(strokes, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration, stagger: 0.05, ease: "power1.inOut" }, at);
  if (dots.length) tl.fromTo(dots, { autoAlpha: 0, scale: 0, transformOrigin: "50% 50%" }, { autoAlpha: 1, scale: 1, duration: 0.3, stagger: 0.015, ease: "back.out(2)" }, at + duration * 0.5);
  return tl;
}

/** Title/eyebrow/message entrance shared by both scenes. */
export function headIn(el: HTMLElement, tl: Tl, bouncy = false) {
  tl.fromTo(el.querySelector(".cel-eyebrow"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 0)
    .fromTo(wordsIn(el.querySelector(".cel-title")), { yPercent: 115, rotation: bouncy ? 6 : 0 },
      { yPercent: 0, rotation: 0, duration: 0.95, stagger: 0.12, ease: bouncy ? "back.out(1.6)" : "power3.out" }, 0.15)
    .fromTo(wordsIn(el.querySelector(".cel-msg")), { yPercent: 115 }, { yPercent: 0, duration: 0.55, stagger: 0.03 }, 0.55);
}

/** Video + event card entrances, shared by both scenes. */
export const mediaReveals: Reveal[] = [
  [".cel-video", (el, tl) => tl.fromTo(el, { autoAlpha: 0, y: 90, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.2 })],
  [".cel-card", (el, tl) => tl
    .fromTo(el, { autoAlpha: 0, y: 50, rotation: -2 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.9 })
    .fromTo(el.querySelector(".bc-label"), { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "power1.inOut" }, 0.35)
    .fromTo(el.querySelectorAll(".bc-rows > div"), { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: 0.5, stagger: 0.12 }, 0.55)],
];

/* ---------- deterministic ambient bits (no Math.random → same on server and client) ---------- */
const seq = (n: number, k: number, m: number) => (((n * k) % m) + m) % m;

/**
 * Petals drifting down the stage. Hidden (display: none) with reduced motion;
 * phones show only the first 6 (celebrations.css).
 */
export function Petals({ tone, count = 12 }: { tone: "mehndi" | "haldi"; count?: number }) {
  const pal = tone === "mehndi"
    ? ["#f4a3b4", "#ffb31a", "#ffffff", "#d42a45", "#ff8f1f", "#f8d3bd"]
    : ["#ffb31a", "#ffd23f", "#ff8f1f", "#ffc928", "#d42a45", "#ffe066"];
  return (
    <div className="cel-petals" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="cel-petal"
          style={{
            "--x": `${(seq(i, 37, 97) + 2)}%`,
            "--t": `${9 + seq(i, 7, 9)}s`,
            "--d": `${-seq(i, 13, 17) * 0.9}s`,
            "--s": `${0.7 + seq(i, 5, 7) * 0.1}`,
            "--dx": `${seq(i, 11, 13) * 8 - 48}px`,
            "--r": `${seq(i, 3, 2) ? 520 : -460}deg`,
            "--c": pal[i % pal.length],
          } as CSSProperties}
        />
      ))}
    </div>
  );
}

const MARI_Y = [["#ffd23f", "#d9a400"], ["#ffe066", "#e0ae0a"], ["#ffc928", "#cf9500"]];
const MARI_O = [["#ff9a1f", "#cc5f00"], ["#ffad33", "#d96d00"], ["#ff8a12", "#c25400"]];
const ROSE = [["#d42a45", "#931329"], ["#f4a3b4", "#c96b80"], ["#ffffff", "#e6d6cf"]];

/** A swaying hanging flower string (genda ladi / rose ladi), drawn in SVG. */
export function Garland({ kind, n, className = "", style }: { kind: "y" | "o" | "rose" | "mix"; n: number; className?: string; style?: CSSProperties }) {
  const step = 15;
  const h = n * step + 26;
  return (
    <svg className={`cel-strand ${className}`} style={style} viewBox={`0 0 24 ${h}`} width="24" height={h} aria-hidden="true">
      <line x1="12" y1="0" x2="12" y2={h - 20} stroke="#8a6a3a" strokeWidth="1" />
      {Array.from({ length: n }, (_, k) => {
        const y = 10 + k * step;
        const isRose = kind === "rose" ? k % 3 !== 1 : kind === "mix" && k % 4 === 3;
        if (isRose) {
          const [c, d] = ROSE[k % 3];
          return (
            <g key={k}>
              <circle cx="12" cy={y} r="7.4" fill={d} />
              <circle cx="12" cy={y} r="5.6" fill={c} />
              <path d={`M8.6 ${y}a3.4 3.4 0 1 0 3.4 -3.4`} fill="none" stroke={d} strokeWidth="1.2" />
            </g>
          );
        }
        const pal = kind === "o" ? MARI_O : kind === "y" ? MARI_Y : k % 2 ? MARI_O : MARI_Y;
        const [c, d] = pal[k % 3];
        return <circle key={k} cx="12" cy={y} r="7" fill={c} stroke={d} strokeWidth="4" strokeDasharray="2.6 1.6" />;
      })}
      <path d={`M12 ${h - 20}l-4 12h8z`} fill="#c9302c" />
      <circle cx="12" cy={h - 4} r="3" fill="url(#gGold)" />
    </svg>
  );
}

/* =====================================================================
   Mehndi-only art
   ===================================================================== */

/** Hennaed hand, used on the "photo coming soon" frame. */
function HennaHand() {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 44V27l-4-6c-1.4-2.2 1.6-4 3.2-2L18 23V9a2 2 0 0 1 4 0v11V6a2 2 0 0 1 4 0v14V8a2 2 0 0 1 4 0v13V12a2 2 0 0 1 4 0v18c0 8-4 14-10 14z" />
      <circle cx="25" cy="31" r="4" />
      <circle cx="25" cy="31" r="1.4" fill="currentColor" />
      <path d="M19 37c2 1.6 10 1.6 12 0M20 13h0M24 11h0M28 13h0M32 16h0" strokeWidth="2.4" />
      <path d="M21 25c1.4-1.2 6.6-1.2 8 0" />
    </svg>
  );
}

/** Henna line-art arch drawn around the bride's photo (strokes draw themselves in). */
function HennaArch() {
  const dots: [number, number][] = [];
  for (let y = 590; y > 175; y -= 26) dots.push([4, y], [460, y]);
  return (
    <svg className="hn hn-arch" viewBox="0 0 464 605" preserveAspectRatio="none" aria-hidden="true">
      <g fill="none" stroke="#e7b46a" strokeLinecap="round">
        <path pathLength={1} strokeWidth="2.4" d="M14 600V170C14 96 150 70 232 12C314 70 450 96 450 170V600" />
        <path pathLength={1} strokeWidth="1.2" d="M24 600V176C24 106 156 82 232 26C308 82 440 106 440 176V600" />
        {/* crown lotus */}
        <path pathLength={1} strokeWidth="1.8" d="M232 60C214 44 214 26 232 12C250 26 250 44 232 60ZM232 60C204 58 190 44 190 30C210 30 226 42 232 60ZM232 60C260 58 274 44 274 30C254 30 238 42 232 60Z" />
        {/* shoulder paisleys */}
        <path pathLength={1} strokeWidth="1.6" d="M96 96C76 96 70 72 86 58C96 50 110 52 112 38C120 54 116 74 104 86C100 92 98 96 96 96ZM368 96C388 96 394 72 378 58C368 50 354 52 352 38C344 54 348 74 360 86C364 92 366 96 368 96Z" />
        {/* side vines */}
        <path pathLength={1} strokeWidth="1.4" d="M34 590C46 540 30 500 42 450C54 400 32 360 44 310C54 268 40 230 50 196M430 590C418 540 434 500 422 450C410 400 432 360 420 310C410 268 424 230 414 196" />
        <path pathLength={1} strokeWidth="1.4" d="M42 450c10-8 18-6 22 2c-10 6-16 4-22-2zM44 310c10-8 18-6 22 2c-10 6-16 4-22-2zM422 450c-10-8-18-6-22 2c10 6 16 4 22-2zM420 310c-10-8-18-6-22 2c10 6 16 4 22-2zM38 530c-10-8-18-6-22 2c10 6 16 4 22-2zM426 530c10-8 18-6 22 2c-10 6-16 4-22-2z" />
      </g>
      <g fill="#e7b46a">
        {dots.map(([x, y], i) => <circle key={i} className="hn-dot" cx={x} cy={y} r="2.6" />)}
        <circle className="hn-dot" cx="232" cy="74" r="3.4" />
        <circle className="hn-dot" cx="216" cy="80" r="2.2" />
        <circle className="hn-dot" cx="248" cy="80" r="2.2" />
      </g>
    </svg>
  );
}

/** Thin henna vine with a central motif (under the scene title). */
export function HennaBand({ color = "#e7b46a" }: { color?: string }) {
  return (
    <svg className="hn hn-band" viewBox="0 0 320 34" aria-hidden="true">
      <g fill="none" stroke={color} strokeLinecap="round" strokeWidth="1.5">
        <path pathLength={1} d="M146 17C120 4 100 30 74 17S28 4 6 17M174 17C200 4 220 30 246 17S292 4 314 17" />
        <path pathLength={1} d="M160 4C150 10 150 24 160 30C170 24 170 10 160 4Z" />
        <path pathLength={1} d="M160 30c-8 0-12-4-14-8M160 30c8 0 12-4 14-8" />
        <path pathLength={1} d="M100 15c-4-8 2-12 8-10c-1 6-4 9-8 10zM220 15c4-8-2-12-8-10c1 6 4 9 8 10zM46 19c-4 8 2 12 8 10c-1-6-4-9-8-10zM274 19c4 8-2 12-8 10c1-6 4-9 8-10z" />
      </g>
      <g fill={color}>
        {[24, 60, 88, 124, 196, 232, 260, 296].map((x) => <circle key={x} className="hn-dot" cx={x} cy={x % 3 ? 26 : 8} r="1.8" />)}
        <circle className="hn-dot" cx="160" cy="17" r="2.6" />
      </g>
    </svg>
  );
}

/** Hanging lantern (DOM) that sways on its own string. */
function Lantern({ len, color, style, inner = false }: { len: string; color: string; style?: CSSProperties; inner?: boolean }) {
  return (
    <div className={`mh-lantern ${inner ? "mh-lantern--in" : ""}`}style={{ "--ll": len, "--lc": color, ...style } as CSSProperties} aria-hidden="true">
      <svg viewBox="0 0 40 72" width="40" height="72">
        <path d="M14 4h12l6 8H8z" fill="url(#gGold)" />
        <path d="M8 12Q2 30 10 46h20q8-16 2-34z" fill={color} opacity=".95" />
        <path d="M14 14v30M20 12v34M26 14v30" stroke="#a67a1f" strokeWidth="1.2" />
        <path d="M10 46h20l-7 8h-6z" fill="url(#gGold)" />
        <path d="M20 54v14" stroke="#c9302c" strokeWidth="3" />
      </svg>
    </div>
  );
}

/** Ambient layer: lanterns, rose/marigold strings, henna mandalas, petals. */
function MehndiFx() {
  const mandala = `<g transform="translate(200 200)">${ART.mandala(190, "#e7b46a")}</g>`;
  return (
    <>
      <div className="cel-fx" aria-hidden="true">
        <svg className="mh-mandala mh-mandala--a" viewBox="0 0 400 400" dangerouslySetInnerHTML={{ __html: mandala }} />
        <svg className="mh-mandala mh-mandala--b" viewBox="0 0 400 400" dangerouslySetInnerHTML={{ __html: mandala }} />
        <div className="cel-strands cel-strands--l">
          <Garland kind="rose" n={16} style={{ "--sd": "5.2s", "--sdl": "-1s" } as CSSProperties} />
          <Garland kind="mix" n={11} style={{ "--sd": "6s", "--sdl": "-3s" } as CSSProperties} />
          <Garland kind="y" n={7} className="cel-strand--far" style={{ "--sd": "4.6s" } as CSSProperties} />
        </div>
        <div className="cel-strands cel-strands--r">
          <Garland kind="o" n={7} className="cel-strand--far" style={{ "--sd": "4.8s", "--sdl": "-2s" } as CSSProperties} />
          <Garland kind="mix" n={12} style={{ "--sd": "5.6s", "--sdl": "-.5s" } as CSSProperties} />
          <Garland kind="rose" n={17} style={{ "--sd": "6.4s", "--sdl": "-4s" } as CSSProperties} />
        </div>
        <Lantern len="var(--l1)" color="#ffcf6b" style={{ left: "11%", "--sd": "4.4s" } as CSSProperties} />
        <Lantern inner len="var(--l2)" color="#9fe0a8" style={{ left: "21%", "--sd": "5.3s", "--sdl": "-2s" } as CSSProperties} />
        <Lantern inner len="var(--l2)" color="#9fe0a8" style={{ right: "21%", "--sd": "5s", "--sdl": "-1s" } as CSSProperties} />
        <Lantern len="var(--l1)" color="#ffcf6b" style={{ right: "11%", "--sd": "4.7s", "--sdl": "-3s" } as CSSProperties} />
        {/* 10 fireflies (phones show 6, see celebrations.css) */}
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="mh-firefly" style={{ "--x": `${seq(i, 41, 94) + 3}%`, "--y": `${seq(i, 29, 80) + 8}%`, "--d": `${-seq(i, 7, 11)}s` } as CSSProperties} />
        ))}
      </div>
      <Petals tone="mehndi" count={12} />
    </>
  );
}

/**
 * 4 · Mehndi — an emerald night garden with string lights, lanterns, henna
 * line-art and rose/marigold strings. The bride's photo is the star; the
 * brother and sister-in-law (the hosts), Boo Boo's invitation video and the
 * event card follow in one clean column on phones, two "rooms" on desktop.
 */
export function MehndiSection() {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, ({ reduced, root }) => {
    const camera = () => sceneTimeline(root, {
      reduced,
      fx: "mehndiNight",
      // rangoli diamond opening from the centre
      clip: ["polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)", "polygon(50% -60%, 160% 50%, 50% 160%, -60% 50%)"],
      camFrom: 1.3,
      focus: [800, 600],
    });
    if (reduced) {
      camera();
      return;
    }
    // size the section first so every trigger measures the final height
    const done = flowScene(root, [
      [".mh-mandala", (el, tl) => drawIn(tl, el, 0, 2.6)],
      [".cel-head", (el, tl) => {
        headIn(el, tl);
        drawIn(tl, el.querySelector(".hn-band"), 0.5, 1.2);
      }],
      [".cel-bride", (el, tl) => {
        tl.fromTo(el.querySelector(".ps"), { autoAlpha: 0, y: 70, scale: 0.88 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.3 }, 0);
        drawIn(tl, el.querySelector(".hn-arch"), 0.2, 2.2);
        tl.fromTo(el.querySelectorAll(".cel-bride-cap > *"), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.15 }, 0.8);
      }],
      [".cel-cast", (el, tl) => tl
        .fromTo(el.querySelectorAll(".portrait"), { autoAlpha: 0, y: 90, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.2, stagger: 0.25 }, 0)
        .fromTo(el.querySelectorAll(".pf-plate"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.2 }, 0.8)],
      ...mediaReveals,
    ]);
    camera();
    return done;
  });

  return (
    <SceneShell
      id="mehndi"
      sectionRef={ref}
      env="mehndiGarden"
      len={LEN}
      label={ui.sectionLabel.replace("{event}", event.title)}
      shade="linear-gradient(180deg, rgb(3 20 15 / .7) 0%, rgb(3 20 15 / .4) 24%, rgb(3 20 15 / .18) 50%, rgb(3 20 15 / .3) 75%, rgb(3 20 15 / .6) 100%)"
    >
      <MehndiFx />
      <div className="cel cel--mehndi cel-layer">
        <div className="cel-flow">
          <div className="cel-row cel-row--a">
            <header className="cel-head">
              <p className="cel-eyebrow eyebrow text-champagne text-glow">{event.note.replace(/\.$/, "")}</p>
              <h2 className="cel-title font-script gold-text text-glow">
                <Words text={copy.mehndi.eyebrow} />
              </h2>
              <HennaBand />
              <p className="cel-msg font-display text-ivory text-glow">
                <Words text={copy.mehndi.message} />
              </p>
            </header>
            <div className="cel-bride">
              <div className="cel-bride-frame">
                <HennaArch />
                <PhotoSlot slot="mehndiBride" tone="emerald" showLabel={false} icon={<HennaHand />} />
              </div>
              <div className="cel-bride-cap">
                <span className="cel-bride-kicker">{ui.brideKicker}</span>
                <span className="cel-bride-name font-script gold-text">
                  <span className="w"><span>{wedding.bride}</span></span>
                </span>
              </div>
            </div>
          </div>
          <div className="cel-row cel-row--b">
            <div className="cel-cast">
              <PortraitFrame character={characters.primaryMale} height="var(--pfh)" sizes="(max-width: 899px) 42vw, 20vw" />
              <PortraitFrame character={characters.wife} height="var(--pfh)" sizes="(max-width: 899px) 48vw, 22vw" floatDelay={1.3} />
            </div>
            <InviteVideo video={media.mehndiVideo} className="cel-video" tone="emerald" />
            <EventBrushCard event={event} tone="mehndi" className="cel-card" />
          </div>
        </div>
      </div>
    </SceneShell>
  );
}
