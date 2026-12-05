"use client";
import type { CSSProperties } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Clock } from "lucide-react";
import { TravelLinks } from "@/components/ui/TravelLinks";
import { useScene } from "@/components/motion/useScene";
import { copy, isPlaceholder } from "@/data/wedding";
import { useInvite } from "@/lib/invite";
import type { WeddingEvent } from "@/types/wedding";
import { fxSet, registerGsap } from "@/lib/motion";
import { shortDate } from "@/lib/navigation";
import "@/styles/reach.css";
import ui from "@/../content/ui/reach.json";

/** Events that share a venue are shown on one card ("Mehndi & Haldi"). */
const byVenue = (events: readonly WeddingEvent[]) =>
  events.reduce<WeddingEvent[][]>((acc, e) => {
    const g = acc.find((x) => x[0].venue === e.venue && x[0].city === e.city && x[0].mapQuery === e.mapQuery);
    if (g) g.push(e);
    else acc.push([e]);
    return acc;
  }, []);

/** Two slightly different hand-drawn routes so the cards don't look stamped. Purely decorative, not real roads. */
const ROUTES = [
  { d: "M30 92C70 92 78 40 128 46S188 98 236 72 278 34 292 34", start: [30, 92], end: [292, 34] },
  { d: "M30 40C64 34 84 92 132 86S180 30 226 44 270 92 292 84", start: [30, 40], end: [292, 84] },
] as const;
const CAR_STOP = 0.9; // the car parks just short of the drop pin
const WHEEL_R = 4.2; // wheel radius in the drawing's units (wheels roll with the distance driven)

/** Little decorated vintage car (faces +x, centred on 0,0). */
const CAR = (
  <g className="rc-car-bob">
    <ellipse cy="9.5" rx="17" ry="2.6" fill="#3a1a10" opacity=".22" />
    <path d="M-18 5V-1Q-18-4.5-14-4.5H-8.5L-5.5-11.5Q-4.5-13.5-1.5-13.5H7Q10-13.5 11.2-10.5L13.4-4.5H16.5Q19-4.5 19-1.5V5Z" fill="#8a1f30" stroke="#4a0f18" strokeWidth=".8" />
    <path d="M-4-11 -6.4-5H2.6V-11ZM4.2-11V-5H11.8L9.8-11Z" fill="#fbecd0" />
    <path d="M-18 .4H19" stroke="#e7c27a" strokeWidth="1" />
    {[-14, -10, -6, -2, 2, 6, 10, 14].map((x, i) => (
      <circle key={x} cx={x} cy={2.6} r={1.5} fill={i % 2 ? "#ff8f1f" : "#ffc22e"} />
    ))}
    <circle cx="17.6" cy="-1.8" r="1.6" fill="#fff1b0" />
    <circle cx="2.8" cy="-15.4" r="2.4" fill="#ffb31a" stroke="#e07b00" strokeWidth=".8" />
    <path d="M-17.5-4.6Q-19-8-16.5-10" stroke="#c9302c" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    {[-10, 11].map((x) => (
      <g key={x} transform={`translate(${x} 5.5)`}>
        <circle r="4.2" fill="#2b1a14" />
        <g className="rc-wheel">
          <circle r="2.4" fill="none" stroke="#e7c27a" strokeWidth=".9" />
          <path d="M-2.4 0H2.4M0-2.4V2.4" stroke="#e7c27a" strokeWidth=".7" />
        </g>
      </g>
    ))}
  </g>
);

/** The route panel on each ride card: pickup dot → dashed road → drop pin, with the car driving along. */
function RouteArt({ i }: { i: number }) {
  const r = ROUTES[i % ROUTES.length];
  return (
    <svg className="rc-route" viewBox="0 0 320 120" aria-hidden="true">
      <rect x="1" y="1" width="318" height="118" rx="14" fill="#f4e4c3" stroke="#c5a46d" />
      <g fill="none" strokeLinecap="round">
        <path d="M-10 104C60 96 120 116 200 104S300 92 330 98" stroke="#a9c3b8" strokeWidth="14" opacity=".55" />
        <path d="M0 20H320M0 64H320M70 0V120M180 0V120M260 0V120" stroke="#fffaf0" strokeWidth="5" opacity=".75" />
        <path d="M0 20H320M0 64H320M70 0V120M180 0V120M260 0V120" stroke="#d9c39b" strokeWidth=".6" />
      </g>
      {[[40, 8], [96, 30], [150, 8], [206, 26], [286, 6], [110, 72], [210, 80]].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="16" height="9" rx="2" fill="#e8d2a8" />
      ))}
      <path d={r.d} fill="none" stroke="#d8c09a" strokeWidth="10" strokeLinecap="round" />
      <path d={r.d} fill="none" stroke="#b8892e" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="1 7" />
      <path className="rc-route-line" d={r.d} fill="none" stroke="#8a1f30" strokeWidth="3.4" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={0} />
      <g transform={`translate(${r.start[0]} ${r.start[1]})`}>
        <circle className="rc-pulse" r="7" fill="#b8892e" opacity=".35" />
        <circle r="6.5" fill="#fffaf0" stroke="#b8892e" strokeWidth="2.4" />
        <circle r="2.6" fill="#8a1f30" />
      </g>
      <g transform={`translate(${r.end[0]} ${r.end[1]})`}>
        <ellipse className="rc-pulse" cy="2" rx="9" ry="3.4" fill="#8a1f30" opacity=".35" />
        <g className="rc-pin">
          <path d="M0 0C-7-10-11-15-11-21A11 11 0 0 1 11-21C11-15 7-10 0 0Z" fill="#9a2438" stroke="#5c1121" strokeWidth="1.2" />
          <circle cy="-21" r="4.4" fill="#ffc22e" stroke="#e07b00" strokeWidth="1.2" />
        </g>
      </g>
      <g className="rc-car" transform={`translate(${r.start[0]} ${r.start[1] - 6})`}>{CAR}</g>
    </svg>
  );
}

/** Deterministic petal layout (no Math.random, so server and client agree). Phones show the first 6 (reach.css). */
const PETALS = Array.from({ length: 12 }, (_, i) => ({
  left: `${(i * 37 + 7) % 100}%`,
  dur: `${11 + ((i * 7) % 9)}s`,
  del: `${-((i * 13) % 17)}s`,
  s: 0.7 + ((i * 5) % 6) / 10,
  c: ["#ffb31a", "#ff8f1f", "#f6c445", "#e0761a"][i % 4],
}));

/** Decorative, hand-drawn "map" behind the cards (not to scale, no real geography). */
const MapArt = () => (
  <svg className="rc-map" viewBox="0 0 800 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <pattern id="rc-grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M40 0H0V40" fill="none" stroke="#b8892e" strokeWidth=".5" opacity=".25" />
      </pattern>
    </defs>
    <rect width="800" height="900" fill="url(#rc-grid)" />
    <path d="M-20 640C120 600 180 700 320 660S520 520 640 560 820 520 840 500" fill="none" stroke="#9fb8b0" strokeWidth="26" opacity=".3" strokeLinecap="round" />
    <g fill="none" stroke="#c9a978" strokeLinecap="round" opacity=".45">
      <path d="M0 220C200 260 300 160 520 220S760 180 820 200" strokeWidth="7" />
      <path d="M140 -20C170 200 120 420 200 920" strokeWidth="6" />
      <path d="M600 -20C560 240 680 420 620 920" strokeWidth="5" />
      <path d="M0 420C260 400 420 460 820 400" strokeWidth="4" />
      <path d="M0 800C240 760 520 840 820 780" strokeWidth="4" />
    </g>
    <g className="rc-compass" transform="translate(700 120)" opacity=".7">
      <circle r="46" fill="none" stroke="#b8892e" strokeWidth="1.2" />
      <circle r="38" fill="none" stroke="#b8892e" strokeWidth=".6" strokeDasharray="2 4" />
      <path d="M0-56L9 0L0 56L-9 0Z" fill="#b8892e" />
      <path d="M-56 0L0-9L56 0L0 9Z" fill="#d7b47a" />
      <path d="M0-56L9 0H-9Z" fill="#8a1f30" />
      <text y="-62" textAnchor="middle" fontSize="16" fill="#7a1f2b" fontFamily="serif" fontWeight="700">N</text>
    </g>
  </svg>
);

const dim = (s: string) => (isPlaceholder(s) ? "italic opacity-75" : "");

/** How to reach · cab-app style "ride cards", one per venue. Ordinary scrolling content (no pinning). */
export function TravelSection() {
  const ref = useRef<HTMLElement>(null);
  const { events } = useInvite();
  const venues = useMemo(() => byVenue(events), [events]);
  const [toast, setToast] = useState<{ msg: string; n: number } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(t);
  }, [toast]);
  const showToast = (msg: string) => setToast((p) => ({ msg, n: (p?.n ?? 0) + 1 }));

  useScene(ref, ({ reduced, root }) => {
    const { gsap, ScrollTrigger } = registerGsap();
    ScrollTrigger.create({ trigger: root, start: "top 45%", end: "bottom 55%", onToggle: (s) => { if (s.isActive) fxSet("none"); } });

    // Car + drawn route, driven by a 0..1 progress value. Elements and path length are
    // looked up once per route (not per scroll frame); the wheels turn with the distance driven.
    const cache = new Map<SVGSVGElement, { line: SVGPathElement; car: SVGGElement; wheels: SVGGElement[]; len: number } | null>();
    const parts = (svg: SVGSVGElement) => {
      if (!cache.has(svg)) {
        const line = svg.querySelector<SVGPathElement>(".rc-route-line");
        const car = svg.querySelector<SVGGElement>(".rc-car");
        cache.set(svg, line && car ? { line, car, wheels: Array.from(svg.querySelectorAll<SVGGElement>(".rc-wheel")), len: line.getTotalLength() } : null);
      }
      return cache.get(svg);
    };
    const drive = (svg: SVGSVGElement, t: number) => {
      const c = parts(svg);
      if (!c) return;
      const { line, car, wheels, len } = c;
      const dist = len * t * CAR_STOP;
      const p = line.getPointAtLength(dist);
      const q = line.getPointAtLength(Math.min(len, dist + 1));
      const a = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
      car.setAttribute("transform", `translate(${p.x.toFixed(1)} ${(p.y - 6).toFixed(1)}) rotate(${a.toFixed(1)} 0 6)`);
      const spin = `rotate(${(((dist / WHEEL_R) * 180) / Math.PI).toFixed(1)})`;
      wheels.forEach((w) => w.setAttribute("transform", spin));
      line.style.strokeDashoffset = String(1 - t * CAR_STOP);
    };
    const routes = gsap.utils.toArray<SVGSVGElement>(".rc-route", root);

    if (reduced) {
      routes.forEach((svg) => drive(svg, 1));
      return;
    }

    gsap.fromTo(".rc-head > *", { autoAlpha: 0, y: 16 }, {
      autoAlpha: 1, y: 0, stagger: 0.2, scrollTrigger: { trigger: ".rc-head", start: "top 92%", end: "top 60%", scrub: 0.6 },
    });
    gsap.utils.toArray<HTMLElement>(".rc-card", root).forEach((el, i) => {
      gsap.fromTo(el, { autoAlpha: 0, y: 50, rotate: i % 2 ? 1.5 : -1.5 }, {
        autoAlpha: 1, y: 0, rotate: 0, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 96%", end: "top 66%", scrub: 0.6 },
      });
    });
    routes.forEach((svg) => {
      const s = { t: 0 };
      drive(svg, 0);
      gsap.to(s, {
        t: 1, ease: "none",
        onUpdate: () => drive(svg, s.t),
        scrollTrigger: { trigger: svg, start: "top 92%", end: "top 30%", scrub: 0.8 },
      });
    });
  });

  return (
    <section id="reach" ref={ref} aria-labelledby="rc-title" className="rc">
      <div className="rc-panel parchment">
        <MapArt />
        <div className="rc-petals" aria-hidden="true">
          {PETALS.map((p, i) => (
            <span key={i} className="rc-petal" style={{ left: p.left, "--dur": p.dur, "--del": p.del, "--s": p.s, "--c": p.c } as CSSProperties} />
          ))}
        </div>
        <header className="rc-head">
          <p className="rc-eyebrow">{copy.travel.eyebrow}</p>
          <h2 id="rc-title" className="rc-title">{copy.travel.title}</h2>
          <p className="rc-sub">{ui.subtitle}</p>
        </header>
        <div className="rc-cards" data-n={venues.length}>
          {venues.map((group, i) => {
            const e = group[0];
            const title = group.map((g) => g.title).join(" & ");
            return (
              <article key={e.id} className="rc-card" aria-labelledby={`rc-${e.id}`}>
                <div className="rc-card-top">
                  <span className="rc-kicker">{ui.rideKicker}</span>
                  <h3 id={`rc-${e.id}`} className="rc-card-title">{title}</h3>
                </div>
                <ul className="rc-etas" aria-label={ui.whenLabel}>
                  {group.map((g) => (
                    <li key={g.id} className="rc-eta">
                      <Clock aria-hidden="true" />
                      <b>{g.title}</b>
                      <span className={dim(g.dateLabel)}>{shortDate(g.dateTime) ?? g.dateLabel}</span>
                      <span className="rc-eta-dot" aria-hidden="true">·</span>
                      <span className={dim(g.timeLabel)}>{g.timeLabel}</span>
                    </li>
                  ))}
                </ul>
                <RouteArt i={i} />
                <ol className="rc-trip">
                  <li className="rc-stop rc-stop-pick">
                    <span className="rc-stop-ic" aria-hidden="true" />
                    <span className="rc-stop-tx"><small>{ui.pickupLabel}</small><b>{ui.pickupPlace}</b></span>
                  </li>
                  <li className="rc-stop rc-stop-drop">
                    <span className="rc-stop-ic" aria-hidden="true" />
                    <span className={`rc-stop-tx ${dim(e.venue)}`}>
                      <small>{ui.dropLabel}</small>
                      <b>{e.venue}</b>
                      {e.city && <em>{e.city}</em>}
                    </span>
                  </li>
                </ol>
                <TravelLinks event={e} title={title} onToast={showToast} />
              </article>
            );
          })}
        </div>
      </div>
      <div className={`rc-toast ${toast ? "is-on" : ""}`} role="status" aria-live="polite">
        {toast && <span key={toast.n}>{toast.msg}</span>}
      </div>
    </section>
  );
}
