"use client";
import type { CSSProperties } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { EventCard, Marigold } from "@/components/ui/EventCard";
import { Countdown } from "@/components/ui/Countdown";
import { useScene } from "@/components/motion/useScene";
import { copy, wedding, weddingEvent } from "@/data/wedding";
import { useInvite } from "@/lib/invite";
import type { WeddingEvent } from "@/types/wedding";
import { fxSet, reducedMotion, registerGsap } from "@/lib/motion";
import "@/styles/schedule.css";
import ui from "@/../content/ui/schedule.json";

/* Deterministic pseudo-random (same on server and client). */
const rnd = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const r1 = (n: number) => Math.round(n * 10) / 10;

type Pt = [number, number];
const quad = (a: Pt, c: Pt, b: Pt, t: number): Pt => [
  r1((1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0]),
  r1((1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]),
];

/** Marigold beads along a quadratic curve. */
function Beads({ a, c, b, n, r, alt = 0 }: { a: Pt; c: Pt; b: Pt; n: number; r: number; alt?: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = quad(a, c, b, i / (n - 1));
        const k = (i + alt) % 3;
        return (
          <circle key={i} cx={x} cy={y} r={r} fill={k === 1 ? "#ef8a12" : k === 2 ? "#ffd23f" : "#f7a400"}
            stroke="#b9530c" strokeWidth={r * 0.16} strokeDasharray={`${r1(r * 0.28)} ${r1(r * 0.18)}`} />
        );
      })}
    </g>
  );
}

/* ------------------------------------------------------------------ *
 * Toran: marigold swags + mango leaves across the top (viewBox 1200×110)*
 * ------------------------------------------------------------------ */
function Toran() {
  return (
    <svg className="sc-toran" viewBox="0 0 1200 110" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <rect x="0" y="2" width="1200" height="5" rx="2.5" fill="#8a5a14" />
      {Array.from({ length: 30 }, (_, i) => (
        <path key={i} className="sc-tleaf" d="M0 0Q8 15 0 36Q-8 15 0 0Z" fill={i % 3 ? "#3f7a2a" : "#5e8c44"}
          style={{ "--del": `${r1(-rnd(i + 500) * 3)}s` } as CSSProperties}
          transform={`translate(${20 + i * 40} 6) rotate(${i % 2 ? 6 : -6})`} />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <Beads key={i} a={[i * 200, 10]} c={[i * 200 + 100, 84]} b={[i * 200 + 200, 10]} n={17} r={7.4} alt={i} />
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i}>
          <Beads a={[i * 200, 14]} c={[i * 200 + 2, 40]} b={[i * 200, 66]} n={5} r={6} alt={i + 1} />
          <Marigold x={i * 200} y={12} r={13} deep={i % 2 === 1} />
          <circle cx={i * 200} cy={76} r={5.5} fill="#b3172b" stroke="#6a0815" strokeWidth="1" />
        </g>
      ))}
    </svg>
  );
}

/* Hanging marigold strings down both sides: [left %, length px, orange?] */
const STRANDS: [number, number, boolean][] = [
  [1.2, 420, false], [4.4, 300, true], [7.6, 360, false], [10.8, 220, true],
  [89.2, 240, true], [92.4, 380, false], [95.6, 290, true], [98.8, 430, false],
];

/** 16-petal mandala outline for the wall behind the cards. */
function Mandala() {
  return (
    <svg viewBox="-100 -100 200 200" aria-hidden="true">
      <g fill="none" stroke="#fff6d6" strokeWidth="1.4">
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d="M0-30Q14-62 0-94Q-14-62 0-30Z" transform={`rotate(${i * 22.5})`} />
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d="M0-24Q10-44 0-58Q-10-44 0-24Z" transform={`rotate(${i * 45 + 22.5})`} />
        ))}
        <circle r="26" /><circle r="16" /><circle r="98" strokeDasharray="2 6" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * Vintage car (cream, marigold garlands) — viewBox 160×84, faces right *
 * ------------------------------------------------------------------ */
function Wheel({ x }: { x: number }) {
  return (
    <g className="sc-wheel">
      <circle cx={x} cy="68" r="11" fill="#2b2420" />
      <circle cx={x} cy="68" r="7" fill="#efe1bf" stroke="#8a6a2a" strokeWidth=".8" />
      <g stroke="#8a6a2a" strokeWidth=".9">
        {[0, 45, 90, 135].map((a) => <path key={a} d={`M${x - 6.4} 68H${x + 6.4}`} transform={`rotate(${a} ${x} 68)`} />)}
      </g>
      <circle cx={x} cy="68" r="2.2" fill="#c9a24a" />
    </g>
  );
}

function VintageCar() {
  return (
    <svg viewBox="0 0 160 84" aria-hidden="true">
      <ellipse cx="84" cy="80" rx="70" ry="3.6" fill="#5a3a08" opacity=".25" />
      <g className="sc-car-body">
        <path d="M10 60Q10 46 24 44L54 41Q62 22 80 20H106Q120 21 127 40L146 44Q156 46 156 58V64Q156 68 151 68H15Q10 68 10 64Z" fill="#f6ecd2" stroke="#a88a52" strokeWidth="1.2" />
        <path d="M14 56H154" stroke="#e2cf9f" strokeWidth="2" />
        <path d="M20 66Q22 48 40 48Q58 48 60 66" fill="#efe1bf" stroke="#a88a52" strokeWidth="1" />
        <path d="M108 66Q110 48 128 48Q146 48 148 66" fill="#efe1bf" stroke="#a88a52" strokeWidth="1" />
        <path d="M62 40Q68 26 82 25H91V40Z" fill="#9cc3cf" stroke="#a88a52" strokeWidth=".8" />
        <path d="M95 25H105Q116 26 121 40H95Z" fill="#9cc3cf" stroke="#a88a52" strokeWidth=".8" />
        <path d="M66 37Q71 29 79 28M98 28H104" stroke="#fff" strokeWidth="1.5" opacity=".7" fill="none" strokeLinecap="round" />
        <path d="M93 22V66M62 42V64" stroke="#a88a52" strokeWidth=".8" fill="none" />
        <rect x="82" y="45" width="7" height="1.8" rx=".9" fill="#b89a62" />
        <rect x="151" y="46" width="6" height="14" rx="2" fill="#d8c79c" stroke="#8a6a2a" strokeWidth=".6" />
        <path d="M152.6 48v10M154 48v10M155.4 48v10" stroke="#8a6a2a" strokeWidth=".4" />
        <circle className="sc-beam" cx="147" cy="45" r="7" fill="#fff3b0" opacity=".55" />
        <circle cx="147" cy="45" r="3.8" fill="#fff8d8" stroke="#b89a62" strokeWidth=".8" />
        <rect x="6" y="64" width="13" height="3.6" rx="1.8" fill="#d8c79c" />
        <rect x="145" y="64" width="14" height="3.6" rx="1.8" fill="#d8c79c" />
        {/* garlands: along the side, over the bonnet, across the roof */}
        <Beads a={[26, 45]} c={[84, 64]} b={[142, 46]} n={19} r={2.5} />
        <Beads a={[122, 40]} c={[138, 54]} b={[153, 45]} n={7} r={2.2} alt={1} />
        <Beads a={[80, 20]} c={[93, 15]} b={[106, 20]} n={7} r={2.3} alt={2} />
        <circle cx="93" cy="16" r="3.4" fill="#b3172b" stroke="#6a0815" strokeWidth=".6" />
        <path d="M84 56l-4 7M84 56l4 7" stroke="#b3172b" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="84" cy="56" r="2.6" fill="#c8243a" />
      </g>
      <Wheel x={40} />
      <Wheel x={128} />
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * The dotted route: the car drives to each celebration as you scroll  *
 * ------------------------------------------------------------------ */
/** Pin positions (fractions of the width) for 1, 2 or 3 events on this guest link. */
const PIN_LAYOUTS: Record<number, readonly number[]> = { 1: [0.5], 2: [0.28, 0.72], 3: [0.17, 0.5, 0.83] };
const pinLayout = (n: number) => PIN_LAYOUTS[n] ?? Array.from({ length: n }, (_, i) => (i + 0.5) / n);
const CREST = 0.36, DIP = 0.74;

/** Smooth path (Catmull-Rom → cubic Bézier) through the crests (pins) and the dips between them, in px. */
function routePath(w: number, h: number, pinX: readonly number[]) {
  const pts: Pt[] = [[-0.08 * w, 0.62 * h]];
  pinX.forEach((x, i) => {
    if (i > 0) pts.push([((pinX[i - 1] + x) / 2) * w, DIP * h]);
    pts.push([x * w, CREST * h]);
  });
  pts.push([1.08 * w, 0.6 * h]);
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d;
}

function Route({ events }: { events: readonly WeddingEvent[] }) {
  const PIN_X = pinLayout(events.length);
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 1000, h: 150 });
  const d = useMemo(() => routePath(size.w, size.h, PIN_X), [size, PIN_X]);
  const prog = useRef(0);
  const drawRef = useRef<(t: number) => void>(() => {});

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width), h = Math.round(e.contentRect.height);
      setSize((s) => (s.w === w && s.h === h ? s : { w, h }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // (Re)build the draw function whenever the path changes size.
  useEffect(() => {
    const root = box.current;
    if (!root) return;
    const { gsap } = registerGsap();
    const path = root.querySelector<SVGPathElement>(".sc-dots")!;
    const trail = root.querySelector<SVGPathElement>(".sc-trail")!;
    const car = root.querySelector<HTMLElement>(".sc-car")!;
    const wheels = root.querySelectorAll<SVGGElement>(".sc-wheel");
    const pins = root.querySelectorAll<HTMLElement>(".sc-pin");
    const L = path.getTotalLength();
    // The drive ends at the wedding pin.
    let lo = 0, hi = L;
    for (let i = 0; i < 22; i++) {
      const mid = (lo + hi) / 2;
      if (path.getPointAtLength(mid).x < PIN_X[PIN_X.length - 1] * size.w) lo = mid; else hi = mid;
    }
    const end = hi;
    trail.style.strokeDasharray = `${L} ${L}`;
    // Measured once per size (not per scroll frame): wheel radius in px, wheel pivots.
    const wheelR = (11 / 160) * car.offsetWidth || 1;
    gsap.set(wheels, { transformOrigin: "50% 50%" });
    const pinX = PIN_X.map((x) => x * size.w - 8);
    const draw = (t: number) => {
      const l = t * end;
      const p = path.getPointAtLength(l), q = path.getPointAtLength(Math.min(L, l + 6));
      const a = Math.max(-14, Math.min(14, (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI * 0.75));
      gsap.set(car, { x: p.x, y: p.y, rotation: a });
      trail.style.strokeDashoffset = `${L - l}`;
      gsap.set(wheels, { rotation: ((l / wheelR) * 180) / Math.PI });
      pins.forEach((pin, i) => pin.classList.toggle("on", p.x >= pinX[i]));
      root.classList.toggle("arrived", t > 0.985);
    };
    drawRef.current = draw;
    draw(prog.current);
  }, [d, size, PIN_X]);

  // Scroll drives the car (scrubbed, never hijacked). Reduced motion: parked at the wedding.
  useEffect(() => {
    const root = box.current;
    if (!root) return;
    if (reducedMotion()) {
      prog.current = 1;
      drawRef.current(1);
      return;
    }
    const { gsap } = registerGsap();
    const proxy = { t: prog.current };
    const tw = gsap.to(proxy, {
      t: 1, ease: "none",
      scrollTrigger: { trigger: root, start: "top 92%", end: "top 18%", scrub: 0.9 },
      onUpdate: () => { prog.current = proxy.t; drawRef.current(proxy.t); },
    });
    return () => { tw.scrollTrigger?.kill(); tw.kill(); };
  }, []);

  return (
    <div className="sc-route" ref={box} aria-hidden="true">
      <svg className="sc-route-svg" viewBox={`0 0 ${size.w} ${size.h}`} preserveAspectRatio="none">
        <path className="sc-road" d={d} />
        <path className="sc-dots" d={d} />
        <path className="sc-trail" d={d} />
      </svg>
      {events.map((e, i) => (
        <span key={e.id} className={`sc-pin sc-pin-${e.id}`} style={{ left: `${PIN_X[i] * 100}%`, top: `${CREST * 100}%` }}>
          <b>{e.title}</b>
          <svg viewBox="0 0 30 40"><path d="M15 39C6 26 2 20 2 14A13 13 0 0 1 28 14C28 20 24 26 15 39Z" /><circle cx="15" cy="14" r="6.5" /></svg>
          {i === events.length - 1 && <span className="sc-hearts">{[0, 1, 2, 3].map((k) => <i key={k} />)}</span>}
        </span>
      ))}
      <div className="sc-car">
        <span className="sc-puff" /><span className="sc-puff" /><span className="sc-puff" />
        <VintageCar />
      </div>
    </div>
  );
}

/** Schedule · turmeric-yellow celebration wall with one parchment card per event on this guest link. Ordinary scrolling content with scroll-scrubbed entrances. */
export function EventsSection() {
  const ref = useRef<HTMLElement>(null);
  const { events } = useInvite();

  useScene(ref, ({ reduced, root }) => {
    const { gsap, ScrollTrigger } = registerGsap();
    ScrollTrigger.create({ trigger: root, start: "top 45%", end: "bottom 55%", onToggle: (s) => { if (s.isActive) fxSet("haldi"); } });
    if (reduced) return;
    // Sections above can change height after load (fonts, media); keep trigger positions honest.
    let t = 0;
    const ro = new ResizeObserver(() => { clearTimeout(t); t = window.setTimeout(() => ScrollTrigger.refresh(), 250); });
    ro.observe(document.body);
    const st = (trigger: Element, start = "top 94%", end = "top 58%") => ({ trigger, start, end, scrub: 0.6 });

    gsap.timeline({ scrollTrigger: st(root, "top 98%", "top 30%") })
      .fromTo(".sc-toran", { yPercent: -100 }, { yPercent: 0, duration: 1, ease: "back.out(1.6)" }, 0)
      .fromTo(".sc-strands", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "power2.out" }, 0.2)
      .fromTo(".sc-plaque", { autoAlpha: 0, y: 40, rotateX: -50, transformPerspective: 900 }, { autoAlpha: 1, y: 0, rotateX: 0, duration: 1.2 }, 0.4)
      .fromTo(".sc-plaque .sc-title i", { scaleX: 0 }, { scaleX: 1, duration: 0.8 }, 1.0)
      .fromTo(".sc-weds", { scale: 0.3, rotate: -12 }, { scale: 1, rotate: 0, duration: 0.8, ease: "back.out(2.2)" }, 1.2);

    const cols = window.innerWidth >= 900 ? Math.min(3, events.length) : 1;
    gsap.utils.toArray<HTMLElement>(".sc-card", root).forEach((card, i) => {
      const col = i % cols, side = i % 2 ? 1 : -1;
      const face = card.querySelector(".sc-face");
      gsap.timeline({ scrollTrigger: st(card, `top ${96 - col * 9}%`, `top ${56 - col * 9}%`) })
        .fromTo(face, { autoAlpha: 0, x: 70 * side, rotateY: -75 * side, transformOrigin: side < 0 ? "0% 50%" : "100% 50%", transformPerspective: 1100 },
          { autoAlpha: 1, x: 0, rotateY: 0, duration: 1.2, ease: "power3.out" })
        .fromTo(card.querySelectorAll(".sc-spray"), { autoAlpha: 0, scale: 0.2, rotate: -45 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.7, stagger: 0.08, ease: "back.out(1.8)" }, 0.6)
        .fromTo(card.querySelector(".sc-icon"), { autoAlpha: 0, scale: 0.3, rotate: -25 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.7, ease: "back.out(2)" }, 0.7)
        .fromTo(card.querySelector("h3"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 0.8)
        .fromTo(card.querySelector(".sc-card-rule"), { scaleX: 0 }, { scaleX: 1, duration: 0.6 }, 0.9)
        .fromTo(card.querySelectorAll(".sc-facts li, .sc-note"), { autoAlpha: 0, x: 18 }, { autoAlpha: 1, x: 0, duration: 0.5, stagger: 0.12 }, 1.0);
    });
    gsap.utils.toArray<HTMLElement>(".sc-route, .sc-count", root).forEach((el) => {
      gsap.fromTo(el, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, ease: "power2.out", scrollTrigger: st(el, "top 98%", "top 78%") });
    });
    return () => { clearTimeout(t); ro.disconnect(); };
  });

  return (
    <section id="schedule" ref={ref} aria-labelledby="sc-title" className="sc">
      <div className="sc-wall" aria-hidden="true">
        <span className="sc-mandala l"><Mandala /></span>
        <span className="sc-mandala r"><Mandala /></span>
        {Array.from({ length: 18 }, (_, i) => (
          <i key={i} className="sc-glint" style={{ left: `${r1(rnd(i + 200) * 100)}%`, top: `${r1(8 + rnd(i + 300) * 88)}%`, "--del": `${r1(rnd(i) * 4)}s` } as CSSProperties} />
        ))}
      </div>
      <div className="sc-strands" aria-hidden="true">
        {STRANDS.map(([x, len, o], i) => (
          <span key={x} className={`sc-strand${o ? " o" : ""}`}
            style={{ left: `${x}%`, "--len": `${len}px`, "--dur": `${r1(4.6 + rnd(i + 60) * 2.4)}s`, "--del": `${r1(-rnd(i + 70) * 4)}s` } as CSSProperties} />
        ))}
      </div>
      <Toran />

      <div className="sc-wrap">
        <header className="sc-head">
          <div className="sc-plaque">
            <svg className="sc-lotus" viewBox="0 0 40 20" aria-hidden="true"><g fill="none" stroke="#b8892e" strokeWidth="1.1"><path d="M20 18Q13 10 20 2Q27 10 20 18Z" /><path d="M20 18Q10 16 7 8Q15 9 20 18Q25 9 33 8Q30 16 20 18Z" /><path d="M4 18H36" /></g></svg>
            <p className="sc-eyebrow">{copy.events.eyebrow}</p>
            <h2 id="sc-title" className="sc-title"><i aria-hidden="true" />{ui.title}<i aria-hidden="true" /></h2>
            <p className="sc-names">
              <span>{wedding.bride}</span>
              <span className="sc-weds">{ui.weds}</span>
              <span>{wedding.groom}</span>
            </p>
          </div>
        </header>

        <Route events={events} />

        <div className="sc-cards" data-n={events.length}>
          {events.map((e) => <EventCard key={e.id} event={e} />)}
        </div>

        {weddingEvent.dateTime && (
          <div className="sc-count">
            <p className="sc-eyebrow">{ui.countdownEyebrow}</p>
            <Countdown to={weddingEvent.dateTime} />
          </div>
        )}
      </div>
    </section>
  );
}
