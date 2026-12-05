"use client";
import { useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { getImageProps } from "next/image";
import { ChevronDown } from "lucide-react";
import { useScene } from "@/components/motion/useScene";
import { onSectionLink, scrollToSection } from "@/components/ui/NavBar";
import { characters, copy, media, navSections, wedding, type ScenePic } from "@/data/wedding";
import { fxSet, reducedMotion, registerGsap } from "@/lib/motion";
import { startAutoScroll } from "@/lib/autoscroll";
import { useInvite } from "@/lib/invite";
import ui from "@/../content/ui/hero.json";
import "@/styles/hero.css";

type Bar = NonNullable<ScenePic["navBar"]>;

/* Boo Boo (son.png, 1086×1448) standing in front of the family in the mobile
   picture (700×1302): feet on the rug at the picture's bottom edge. Placed in
   picture PIXELS (calibrated on the earlier 700×1599 version, which had the
   same pixels plus a painted bar below), converted to fractions here. */
const M_H = media.heroMobile.height;
const M_AR = media.heroMobile.width / M_H;
const SON_AR = characters.son.width / characters.son.height;
const SON_H = 383.8 / M_H; // of picture height (383.8 px tall)
const SON_FEET = 1303.2 / M_H; // feet line (soles end ≈1301.6 px, inside the picture)
const SON_CX = 0.475; // horizontal centre, of picture width
const SON_W = (SON_H * SON_AR) / M_AR; // of picture width
const SHADOW_TOP = (1303.2 - 32) / M_H; // contact shadow, 48 px tall; .hero-ov clips it at the picture edge
const SHADOW_H = 48 / M_H;
const son = { left: SON_CX - SON_W / 2, top: SON_FEET - SON_H, width: SON_W, height: SON_H };

/* Hand-traced silhouette of the child in son.png pixel space (the file is a
   photo, not a cutout, so the room behind him is masked away). */
const SON_POLY =
  "440,22 500,18 552,42 586,86 604,140 608,200 604,250 620,256 628,278 624,310 608,338 592,352 578,372 572,386 600,390 648,398 684,410 694,446 744,490 800,544 858,594 902,628 914,660 908,688 930,705 965,725 998,738 1014,750 1002,760 975,760 983,780 970,793 955,788 945,775 935,788 915,793 900,788 884,780 870,772 860,750 838,742 800,725 760,705 716,690 698,722 704,800 714,830 734,870 746,920 756,972 742,986 736,1040 722,1120 703,1200 693,1280 684,1330 680,1370 694,1395 698,1428 680,1442 600,1442 572,1428 557,1400 547,1350 537,1290 527,1210 512,1140 495,1104 485,1114 474,1170 462,1250 456,1310 450,1345 438,1368 410,1383 360,1393 300,1398 264,1390 258,1370 272,1352 302,1336 305,1300 295,1230 280,1150 266,1080 258,1022 236,985 241,955 258,900 278,860 276,820 290,760 302,705 262,710 212,732 172,746 140,740 110,730 60,738 36,736 27,724 45,712 26,700 14,690 17,668 40,662 18,650 22,636 50,630 57,620 80,620 100,630 130,640 152,624 202,592 246,560 264,510 282,462 294,438 330,412 368,402 352,382 334,362 312,346 294,320 288,290 292,268 285,240 283,190 292,130 316,82 360,44 400,28";

const PORTRAIT = "(max-aspect-ratio: 1/1)";
const pct = (n: number) => `${(n * 100).toFixed(3)}%`;
const labelOf = (id: string) => navSections.find((s) => s.id === id)?.label ?? id;

/* Art-directed picture: one <img>, the browser downloads only the matching file. */
const { props: { srcSet: mainM } } = getImageProps({ src: media.heroMobile.src, width: media.heroMobile.width, height: media.heroMobile.height, alt: "", sizes: "100vw" });
const { props: mainD } = getImageProps({ src: media.heroDesktop.src, width: media.heroDesktop.width, height: media.heroDesktop.height, alt: "", sizes: "100vw", preload: true, fetchPriority: "high" });
const { props: { srcSet: blurM } } = getImageProps({ src: media.heroMobile.src, width: 48, height: Math.round((48 * M_H) / media.heroMobile.width), alt: "" });
const { props: blurD } = getImageProps({ src: media.heroDesktop.src, width: 96, height: Math.round((96 * media.heroDesktop.height) / media.heroDesktop.width), alt: "" });
const { props: sonImg } = getImageProps({ src: characters.son.src, width: 400, height: 533, alt: "" });

const subscribe = (cb: () => void) => {
  const m = window.matchMedia(PORTRAIT);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

function Hotspots({ bar, items }: { bar: Bar; items: readonly string[] }) {
  const { shown } = useInvite();
  return (
    <div
      className="hero-bar"
      style={{ left: pct(bar.left), width: pct(bar.right - bar.left), top: pct(bar.top), height: pct(bar.bottom - bar.top) }}
    >
      {items.map((id) =>
        shown(id) ? (
          <a key={id} href={`#${id}`} className="hero-hot" aria-label={labelOf(id)} onClick={(e) => onSectionLink(e, id)} />
        ) : (
          <span key={id} className="hero-hot" aria-hidden="true" />
        ),
      )}
    </div>
  );
}

function Curtains() {
  let d = "M0 0H1200V56";
  for (let x = 1200; x > 0; x -= 100) d += ` Q${x - 50} 104 ${x - 100} 56`;
  let edge = "M1200 56";
  for (let x = 1200; x > 0; x -= 100) edge += ` Q${x - 50} 104 ${x - 100} 56`;
  return (
    <div className="hero-intro" aria-hidden="true">
      <div className="hc-panel hc-l"><div className="hc-trim" /><div className="hc-hem" /></div>
      <div className="hc-panel hc-r"><div className="hc-trim" /><div className="hc-hem" /></div>
      <div className="hc-valance">
        <svg viewBox="0 0 1200 110" preserveAspectRatio="none">
          <defs>
            <linearGradient id="hc-vg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3a0914" />
              <stop offset=".6" stopColor="#7a1f2b" />
              <stop offset="1" stopColor="#5c1322" />
            </linearGradient>
          </defs>
          <path d={d} fill="url(#hc-vg)" />
          <path d="M0 40H1200" stroke="#c5a46d" strokeWidth="3" />
          <path d="M0 46H1200" stroke="#c5a46d" strokeWidth="1" opacity=".6" />
          <path d={edge} fill="none" stroke="#e7c77d" strokeWidth="4" />
          {Array.from({ length: 12 }, (_, i) => (
            <g key={i}>
              <circle cx={i * 100 + 50} cy={86} r={5} fill="#f0a020" stroke="#f8e6a8" strokeWidth="1.5" />
              <path d={`M${i * 100 + 50} 22l6 8-6 8-6-8z`} fill="#c5a46d" />
            </g>
          ))}
        </svg>
      </div>
      <div className="hc-title">
        <svg className="hc-medal" viewBox="0 0 80 80" aria-hidden="true">
          <circle cx="40" cy="40" r="34" fill="none" stroke="#e7c77d" strokeWidth="2" />
          <circle cx="40" cy="40" r="28" fill="none" stroke="#c5a46d" strokeWidth="1" strokeDasharray="2 4" />
          {Array.from({ length: 8 }, (_, i) => (
            <ellipse key={i} cx="40" cy="22" rx="5" ry="11" fill="#f0a020" opacity=".9" transform={`rotate(${i * 45} 40 40)`} />
          ))}
          <circle cx="40" cy="40" r="7" fill="#b3172b" stroke="#f8e6a8" strokeWidth="1.5" />
        </svg>
        <p className="eyebrow text-glow" style={{ color: "#e7d4a6" }}>{copy.welcome.eyebrow}</p>
        <p className="mt-2 font-script gold-text leading-none" style={{ fontSize: "clamp(2.6rem, 9vw, 5rem)", filter: "drop-shadow(0 2px 6px rgb(0 0 0 / .55))" }}>
          {wedding.bride} <span className="font-display italic" style={{ fontSize: ".45em" }}>&amp;</span> {wedding.groom}
        </p>
      </div>
    </div>
  );
}

/* ---------- Ambient decoration: petals, sparkles, hanging lanterns ----------
   Deterministic layout (same on server and client). All CSS-animated
   (transform/opacity only, so the compositor runs them) and switched off under
   prefers-reduced-motion. Performance: 12 petals + 8 sparks on desktop; phones
   show only the first 6 + 4 (hero.css). */
const PETAL_COLORS = ["#f39a1e", "#ffc531", "#f07f12", "#ffb627", "#d8344a"];
const PETALS = Array.from({ length: 12 }, (_, i) => ({
  x: (i * 61 + 7) % 100, // vw
  dur: 11 + ((i * 7) % 7), // s
  delay: -((i * 2.3) % 15), // s, negative = already falling
  size: 8 + ((i * 5) % 7), // px
  drift: ((i % 2 ? 1 : -1) * (14 + ((i * 11) % 22))), // px sway
  spin: (i % 3 ? 1 : -1) * (200 + ((i * 47) % 260)), // deg
  c: PETAL_COLORS[i % PETAL_COLORS.length],
}));
const SPARKS = Array.from({ length: 8 }, (_, i) => ({
  x: (i * 37 + 11) % 96 + 2, // %
  y: (i * 23 + 5) % 55 + 3, // %
  delay: (i * 0.73) % 4.4,
  dur: 2.6 + ((i * 3) % 4) * 0.5,
  s: 6 + ((i * 7) % 6),
}));

function Lantern({ side }: { side: "l" | "r" }) {
  const g = `hero-ln-${side}`;
  return (
    <div className={`hero-lantern hero-lantern--${side}`} aria-hidden="true">
      <div className="hero-lantern-sway">
        <span className="hero-lantern-halo" />
        <svg viewBox="0 0 60 170">
          <defs>
            <linearGradient id={`${g}-gold`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#7a5212" />
              <stop offset=".35" stopColor="#f4d27a" />
              <stop offset=".6" stopColor="#c48d22" />
              <stop offset="1" stopColor="#6a440e" />
            </linearGradient>
            <radialGradient id={`${g}-glass`} cx=".5" cy=".6" r=".6">
              <stop offset="0" stopColor="#fff6cf" />
              <stop offset=".35" stopColor="#ffc451" />
              <stop offset="1" stopColor="#c8541a" stopOpacity=".85" />
            </radialGradient>
          </defs>
          {/* chain */}
          <path d="M30 0v52" stroke="#c9a04a" strokeWidth="1.6" strokeDasharray="3 2" />
          <circle cx="30" cy="54" r="3" fill="none" stroke={`url(#${g}-gold)`} strokeWidth="1.8" />
          {/* cap */}
          <path d="M30 57c-3 0-4 2-4 4h8c0-2-1-4-4-4z" fill={`url(#${g}-gold)`} />
          <path d="M14 76c0-6 7-12 16-14 9 2 16 8 16 14z" fill={`url(#${g}-gold)`} stroke="#5a3608" strokeWidth=".8" />
          <path d="M12 76h36v4H12z" fill={`url(#${g}-gold)`} stroke="#5a3608" strokeWidth=".6" />
          {/* glass body with flame */}
          <path d="M15 80h30l-3 36H18z" fill={`url(#${g}-glass)`} stroke="#5a3608" strokeWidth=".8" />
          <path d="M30 92c3 4 4 7 4 9a4 4 0 0 1-8 0c0-2 1-5 4-9z" fill="#fffbe0" />
          <path d="M22 80l-1.6 36M30 80v36M38 80l1.6 36" stroke="#8a5a14" strokeWidth="1.2" opacity=".85" />
          {/* base + finial + tassel */}
          <path d="M14 116h32l-4 7H18z" fill={`url(#${g}-gold)`} stroke="#5a3608" strokeWidth=".8" />
          <path d="M26 123h8l-4 9z" fill={`url(#${g}-gold)`} />
          <path d="M30 132v8" stroke="#c9a04a" strokeWidth="1.4" />
          <path d="M30 140c-3 0-4 2-4 4l-1 22h10l-1-22c0-2-1-4-4-4z" fill="#b3172b" />
          <path d="M27 150v15M30 149v17M33 150v15" stroke="#e05a5a" strokeWidth=".7" opacity=".8" />
          <circle cx="30" cy="141" r="2.4" fill="#f0a020" />
        </svg>
        {/* Flicker lives on an HTML glow over the (static) SVG flame: animating a path
            inside the SVG would repaint the whole lantern every frame. */}
        <span className="hero-lantern-glow" />
      </div>
    </div>
  );
}

function HeroDecor() {
  return (
    <div className="hero-decor" aria-hidden="true">
      <div className="hero-petals">
        {PETALS.map((p, i) => (
          <span
            key={i}
            className="hero-petal"
            style={{ left: `${p.x}%`, "--dur": `${p.dur}s`, "--delay": `${p.delay}s`, "--drift": `${p.drift}px`, "--spin": `${p.spin}deg` } as CSSProperties}
          >
            <i style={{ width: p.size, height: p.size * 1.35, background: p.c }} />
          </span>
        ))}
      </div>
      <div className="hero-sparks">
        {SPARKS.map((s, i) => (
          <span
            key={i}
            className="hero-spark"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, "--delay": `${s.delay}s`, "--dur": `${s.dur}s` } as CSSProperties}
          />
        ))}
      </div>
      <Lantern side="l" />
      <Lantern side="r" />
    </div>
  );
}

/**
 * 0 · Hero — the family's painted invitation picture, shown whole. Velvet
 * curtains part on load; scrolling dollies in and fades to warm light as the
 * Blessings scene opens over it.
 */
export function HeroSection() {
  const ref = useRef<HTMLElement>(null);
  const [intro, setIntro] = useState(true);
  const film = useRef<gsap.core.Timeline | null>(null);
  const portrait = useSyncExternalStore(subscribe, () => window.matchMedia(PORTRAIT).matches, () => false);

  useScene(ref, ({ reduced, root }) => {
    const { gsap, ScrollTrigger } = registerGsap();
    const $ = (s: string) => root.querySelector<HTMLElement>(s)!;

    // Pause CSS keyframes (scroll cue) while off-screen, like the other scenes.
    const io = new IntersectionObserver(([e]) => root.classList.toggle("on", e.isIntersecting));
    io.observe(root);

    ScrollTrigger.create({ trigger: root, start: "top top", end: "bottom 55%", onEnterBack: () => fxSet("petals") });

    if (reduced) {
      setIntro(false);
      return () => io.disconnect();
    }

    // ---------- opening (time-based, plays once) ----------
    const pic = $(".hero-pic");
    const o = gsap.timeline({ paused: true, delay: 0.15, onComplete: () => setIntro(false) });
    o.fromTo(pic, { scale: 1.08 }, { scale: 1, duration: 2.9, ease: "sine.out" }, 0.8)
      .to(".hc-title", { autoAlpha: 0, y: -12, duration: 0.55, ease: "power2.in" }, 0.55)
      .to(".hc-l", { scaleX: 0.12, duration: 1.6, ease: "power3.inOut" }, 0.8)
      .to(".hc-r", { scaleX: 0.12, duration: 1.6, ease: "power3.inOut" }, 0.8)
      .to(".hc-valance", { yPercent: -110, duration: 0.9, ease: "power2.in" }, 1.7)
      .to(".hc-l", { xPercent: -100, duration: 0.8, ease: "power2.in" }, 2.15)
      .to(".hc-r", { xPercent: 100, duration: 0.8, ease: "power2.in" }, 2.15)
      .set(".hero-intro", { display: "none" })
      .call(() => fxSet("petals"), [], 1.2)
      .fromTo(".hero-sweep", { autoAlpha: 0, "--sx": "-130%" }, { autoAlpha: 1, "--sx": "260%", duration: 1.7, ease: "power1.inOut" }, 1.3)
      .to(".hero-sweep", { autoAlpha: 0, duration: 0.4 }, 2.7)
      .fromTo(".hero-cue-in", { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 2.8);
    film.current = o;

    // Wait (briefly) for the picture so the curtains reveal it, not a blank box.
    const img = $(".hero-pic img") as unknown as HTMLImageElement;
    const start = () => { if (o.paused() && o.progress() === 0) o.play(); };
    if (img.complete && img.naturalWidth) start();
    else {
      img.addEventListener("load", start, { once: true });
      img.addEventListener("error", start, { once: true });
    }
    const failsafe = window.setTimeout(start, 2500);

    // ---------- scroll exit: dolly in, fade to warm light ----------
    gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true },
    })
      .to(".hero-cam", { scale: 1.2, yPercent: -2, duration: 1, ease: "power1.inOut" }, 0)
      .to(".hero-cue", { autoAlpha: 0, duration: 0.12 }, 0)
      .fromTo(".hero-warm", { opacity: 0 }, { opacity: 0.92, duration: 0.55, ease: "power1.in" }, 0.45);

    return () => {
      io.disconnect();
      window.clearTimeout(failsafe);
      img.removeEventListener("load", start);
      img.removeEventListener("error", start);
      film.current = null;
    };
  });

  const alt = portrait ? media.heroMobile.alt : media.heroDesktop.alt;
  const begin = () => (reducedMotion() ? scrollToSection("blessings") : startAutoScroll());

  return (
    <section id="top" ref={ref} aria-label={ui.sectionLabel} className="scene hero on" style={{ "--len": "260svh" } as CSSProperties}>
      <div className="stage">
        <h1 className="sr-only">
          {copy.welcome.eyebrow}: {wedding.bride} &amp; {wedding.groom}
        </h1>

        <div className="hero-blur" aria-hidden="true">
          <picture>
            <source media={PORTRAIT} srcSet={blurM} />
            <img {...blurD} alt="" />
          </picture>
        </div>

        <div className="hero-cam">
          <div className="hero-box">
            <div className="hero-pic">
              <picture>
                <source media={PORTRAIT} srcSet={mainM} sizes="100vw" />
                <img {...mainD} alt={alt} />
              </picture>
              <div className="hero-sweep" aria-hidden="true" />
              <div className="hero-glint" aria-hidden="true" />
            </div>

            {/* Mobile picture: Boo Boo joins the family (+ links over a painted bar, if a picture has one) */}
            <div className="hero-ov hero-ov--m">
              {media.heroMobile.sonOverlay && (<>
              <div
                className="hero-son-shadow"
                aria-hidden="true"
                style={{ left: pct(son.left + son.width * 0.2), width: pct(son.width * 0.62), top: pct(SHADOW_TOP), height: pct(SHADOW_H) }}
              />
              <div
                className="hero-son"
                role="img"
                aria-label={characters.son.alt}
                style={{ left: pct(son.left), top: pct(son.top), width: pct(son.width), height: pct(son.height) }}
              >
                <svg viewBox={`0 0 ${characters.son.width} ${characters.son.height}`} aria-hidden="true">
                  <defs>
                    <filter id="hero-son-feather" x="-5%" y="-5%" width="110%" height="110%">
                      <feGaussianBlur stdDeviation="4" />
                    </filter>
                    <mask id="hero-son-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={characters.son.width} height={characters.son.height}>
                      <polygon points={SON_POLY} fill="#fff" filter="url(#hero-son-feather)" />
                    </mask>
                    <linearGradient id="hero-son-sun" x1="1" y1="0" x2="0" y2="0.3">
                      <stop offset="0" stopColor="#ffb066" stopOpacity=".55" />
                      <stop offset=".55" stopColor="#ff9a5a" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="hero-son-ground" x1="0" y1="0" x2="0" y2="1">
                      <stop offset=".72" stopColor="#3a1408" stopOpacity="0" />
                      <stop offset="1" stopColor="#3a1408" stopOpacity=".35" />
                    </linearGradient>
                  </defs>
                  <g mask="url(#hero-son-mask)">
                    <image href={sonImg.src} width={characters.son.width} height={characters.son.height} preserveAspectRatio="xMidYMid meet" />
                    {/* Warm sunset grade + rim from the river behind, darker toward the floor */}
                    <rect width={characters.son.width} height={characters.son.height} fill="#ff9d4d" opacity=".12" style={{ mixBlendMode: "soft-light" }} />
                    <rect width={characters.son.width} height={characters.son.height} fill="url(#hero-son-sun)" style={{ mixBlendMode: "screen" }} />
                    <rect width={characters.son.width} height={characters.son.height} fill="url(#hero-son-ground)" />
                  </g>
                </svg>
              </div>
              </>)}
              {media.heroMobile.navBar && <Hotspots bar={media.heroMobile.navBar} items={media.heroMobile.navItems} />}
            </div>

            <div className="hero-ov hero-ov--d">
              {media.heroDesktop.navBar && <Hotspots bar={media.heroDesktop.navBar} items={media.heroDesktop.navItems} />}
            </div>
          </div>
        </div>

        <HeroDecor />

        <div className="hero-warm" aria-hidden="true" />

        <div className="hero-cue">
          <div className="hero-cue-in">
            {/* Plays the whole invitation by itself (auto-scroll); scrolling by hand still works. */}
            <button type="button" className="btn-gold hero-begin" data-autoscroll-keep="" onClick={begin}>
              {copy.welcome.begin}
            </button>
            <div className="hero-cue-hint" aria-hidden="true">
              <span className="eyebrow">{ui.scrollHint}</span>
              <ChevronDown />
            </div>
          </div>
        </div>

        <Curtains />
        {intro && (
          <button type="button" className="btn-line hero-skip" onClick={() => film.current?.progress(1)}>
            {ui.skipIntro}
          </button>
        )}
        <noscript>
          <style>{`.hero-intro,.hero-skip{display:none}`}</style>
        </noscript>
      </div>
    </section>
  );
}
