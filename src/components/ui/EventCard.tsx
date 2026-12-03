import type { ReactNode } from "react";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { isPlaceholder } from "@/data/wedding";
import type { WeddingEvent } from "@/types/wedding";
import ui from "@/../content/ui/schedule.json";

/* ------------------------------------------------------------------ *
 * Drawn illustrations (viewBox 0 0 120 120)                            *
 * ------------------------------------------------------------------ */

const Leaf = ({ x, y, r, s = 1, c = "#4e7a3a" }: { x: number; y: number; r: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M0 0Q8-6 20 0Q8 6 0 0Z" fill={c} />
    <path d="M1 0H18" stroke="#2f4f22" strokeWidth=".6" opacity=".6" />
  </g>
);

/** Henna-decorated hand with a sprig of leaves. Drawn as a stroked silhouette, then fill, then henna. */
function HennaHand() {
  const shapes = (
    <>
      <rect x="38" y="52" width="44" height="46" rx="16" />
      <rect x="45" y="86" width="30" height="34" rx="6" />
      <rect x="38.5" y="22" width="10" height="40" rx="5" transform="rotate(-8 43 57)" />
      <rect x="50" y="13" width="10.5" height="46" rx="5.2" />
      <rect x="62" y="17" width="10" height="42" rx="5" transform="rotate(7 67 57)" />
      <rect x="73" y="31" width="8.6" height="32" rx="4.3" transform="rotate(16 77 61)" />
      <rect x="23" y="58" width="10" height="32" rx="5" transform="rotate(-42 31 80)" />
    </>
  );
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <Leaf x={70} y={96} r={-20} s={1.4} />
      <Leaf x={68} y={100} r={20} s={1.3} c="#5e8c44" />
      <Leaf x={52} y={100} r={200} s={1.3} />
      <Leaf x={50} y={96} r={160} s={1.2} c="#5e8c44" />
      <Leaf x={78} y={86} r={-50} s={1.1} c="#6b9a4c" />
      <g transform="rotate(-10 60 70)">
        <g fill="#7a3d18" stroke="#7a3d18" strokeWidth="3.2" strokeLinejoin="round">{shapes}</g>
        <g fill="#d39a6a">{shapes}</g>
        <g fill="none" stroke="#6b2a0e" strokeWidth="1" strokeLinecap="round">
          <circle cx="60" cy="72" r="8.5" />
          <circle cx="60" cy="72" r="4" fill="#6b2a0e" opacity=".85" />
          {Array.from({ length: 10 }, (_, i) => (
            <path key={i} d="M60 61.5q2.4-3.2 0-6.2q-2.4 3 0 6.2" transform={`rotate(${i * 36} 60 72)`} />
          ))}
          <path d="M42 90q18 6 36 0M43 95q17 5 34 0" />
          <path d="M46 103l3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3" />
          <path d="M51 36h9M51 40h9M40.5 42l9-1.4M63 39.5l9 1.2M73.4 47l8 2.4" />
          <path d="M52 47q3.2 2.6 6.4 0M41 52q3-0 6.4-1.6M64 49q3 2 6 .6" />
        </g>
        <g fill="#6b2a0e">
          <rect x="50" y="13" width="10.5" height="8" rx="5" />
          <rect x="38.5" y="22" width="10" height="7.5" rx="5" transform="rotate(-8 43 57)" />
          <rect x="62" y="17" width="10" height="7.5" rx="5" transform="rotate(7 67 57)" />
          <rect x="73" y="31" width="8.6" height="6.5" rx="4.3" transform="rotate(16 77 61)" />
          {[[48, 64], [72, 64], [60, 84], [46, 79], [74, 79]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.1" />)}
        </g>
      </g>
    </svg>
  );
}

const Flower = ({ x, y, r = 6, c = "#f7c531", d = "#e08a10" }: { x: number; y: number; r?: number; c?: string; d?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: 5 }, (_, i) => (
      <ellipse key={i} cx="0" cy={-r * 0.62} rx={r * 0.48} ry={r * 0.62} fill={c} stroke={d} strokeWidth=".5" transform={`rotate(${i * 72})`} />
    ))}
    <circle r={r * 0.3} fill={d} />
  </g>
);

/** Brass bowl of haldi paste with yellow flowers. */
function HaldiBowl() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="sc-brass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a5a14" /><stop offset=".3" stopColor="#e6b552" /><stop offset=".55" stopColor="#f7dc8e" /><stop offset="1" stopColor="#9a6618" />
        </linearGradient>
        <radialGradient id="sc-paste" cx=".45" cy=".4"><stop offset="0" stopColor="#ffe066" /><stop offset="1" stopColor="#e9a800" /></radialGradient>
      </defs>
      <Leaf x={22} y={66} r={200} s={1.5} />
      <Leaf x={24} y={58} r={235} s={1.3} c="#5e8c44" />
      <Leaf x={98} y={64} r={-20} s={1.4} />
      <Leaf x={92} y={56} r={-50} s={1.2} c="#5e8c44" />
      <ellipse cx="60" cy="102" rx="30" ry="5" fill="#000" opacity=".12" />
      <path d="M48 96h24l-3 6H51Z" fill="url(#sc-brass)" />
      <path d="M18 68Q20 100 60 100Q100 100 102 68Z" fill="url(#sc-brass)" stroke="#7a4f12" strokeWidth=".8" />
      <path d="M26 80Q60 90 94 80" fill="none" stroke="#fff3c4" strokeWidth="1" opacity=".5" />
      <ellipse cx="60" cy="68" rx="42" ry="9" fill="url(#sc-brass)" stroke="#7a4f12" strokeWidth=".8" />
      <ellipse cx="60" cy="68" rx="36" ry="6.5" fill="url(#sc-paste)" />
      <path d="M44 67q8-6 16-1t14-1q-6 6-14 3t-16-1" fill="#fff0a0" opacity=".6" />
      <Flower x={24} y={46} r={9} />
      <Flower x={38} y={36} r={7} c="#ffd84a" />
      <Flower x={92} y={48} r={8} />
      <Flower x={30} y={64} r={6} c="#ffe066" />
      <Flower x={100} y={70} r={6} c="#ffe066" />
    </svg>
  );
}

/** Two interlocked gold wedding rings, one with a diamond, on a bed of leaves and blooms. */
function Rings() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="sc-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1b8" /><stop offset=".35" stopColor="#e6b552" /><stop offset=".6" stopColor="#f7dc8e" /><stop offset="1" stopColor="#8a5a14" />
        </linearGradient>
        <linearGradient id="sc-gem" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" /><stop offset=".5" stopColor="#cfefff" /><stop offset="1" stopColor="#8cc4e6" />
        </linearGradient>
      </defs>
      <Leaf x={30} y={98} r={200} s={1.4} />
      <Leaf x={32} y={104} r={160} s={1.2} c="#5e8c44" />
      <Leaf x={90} y={98} r={-20} s={1.4} />
      <Leaf x={88} y={104} r={20} s={1.2} c="#5e8c44" />
      <ellipse cx="60" cy="104" rx="30" ry="4.5" fill="#000" opacity=".1" />
      {/* back ring, then front ring, then the back ring's crossing arc on top = interlocked */}
      <circle cx="72" cy="66" r="23" fill="none" stroke="#7a4f12" strokeWidth="9" opacity=".35" />
      <circle cx="72" cy="66" r="23" fill="none" stroke="url(#sc-ring)" strokeWidth="7" />
      <circle cx="48" cy="72" r="23" fill="none" stroke="#7a4f12" strokeWidth="9" opacity=".35" />
      <circle cx="48" cy="72" r="23" fill="none" stroke="url(#sc-ring)" strokeWidth="7" />
      <path d="M52.1 54.5A23 23 0 0 1 59.5 46.7" fill="none" stroke="url(#sc-ring)" strokeWidth="7" />
      <path d="M30 60Q34 54 40 51" fill="none" stroke="#fffbe6" strokeWidth="1.6" strokeLinecap="round" opacity=".8" />
      <path d="M80 47Q88 52 92 60" fill="none" stroke="#fffbe6" strokeWidth="1.6" strokeLinecap="round" opacity=".8" />
      {/* diamond on the back ring */}
      <path d="M64 40l4-6h8l4 6-8 10Z" fill="url(#sc-gem)" stroke="#6b8fa8" strokeWidth=".7" />
      <path d="M64 40h16M68 34l4 16 4-16" fill="none" stroke="#6b8fa8" strokeWidth=".5" />
      <g className="sc-sparkle" fill="#fffbe0">
        <path d="M84 26l1.4 4 4 1.4-4 1.4-1.4 4-1.4-4-4-1.4 4-1.4Z" />
        <path d="M58 30l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9Z" />
      </g>
      <Flower x={22} y={86} r={7} />
      <Flower x={98} y={86} r={7} />
      <Flower x={60} y={102} r={5} c="#e85d75" d="#a01d3a" />
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * Marigold + leaf corner spray (drawn for the top-left corner)         *
 * ------------------------------------------------------------------ */

const ring = (n: number, R: number, c: string, off = 0) =>
  Array.from({ length: n }, (_, i) => (
    <ellipse key={`${R}-${i}`} cx="0" cy={-R * 0.6} rx={R * 0.34} ry={R * 0.46} fill={c} transform={`rotate(${off + (i * 360) / n})`} />
  ));

/** Ruffled marigold head. */
export const Marigold = ({ x, y, r, deep = false }: { x: number; y: number; r: number; deep?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r * 1.02} fill={deep ? "#c4600a" : "#d98207"} />
    {ring(14, r, deep ? "#ec7d0c" : "#f39c12")}
    {ring(12, r * 0.76, deep ? "#f8a21c" : "#fbb829", 15)}
    {ring(9, r * 0.52, deep ? "#ffc23d" : "#ffd23f", 20)}
    <circle r={r * 0.2} fill={deep ? "#b3500a" : "#e08a10"} />
  </g>
);

const SprayLeaf = ({ x, y, r, s = 1, c = "#3f7a2a" }: { x: number; y: number; r: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M0 0Q11-8 26 0Q11 8 0 0Z" fill={c} />
    <path d="M2 0H23" stroke="#24461a" strokeWidth=".7" opacity=".55" />
  </g>
);

/** viewBox 0 0 90 90 — marigolds tucked into the corner, leaves running along both edges. */
function MarigoldSpray() {
  return (
    <svg viewBox="0 0 90 90" aria-hidden="true">
      <SprayLeaf x={22} y={10} r={-6} s={1.25} />
      <SprayLeaf x={34} y={12} r={12} s={1} c="#5e8c44" />
      <SprayLeaf x={50} y={8} r={-8} s={.9} c="#6b9a4c" />
      <SprayLeaf x={10} y={22} r={84} s={1.25} />
      <SprayLeaf x={12} y={36} r={100} s={1} c="#5e8c44" />
      <SprayLeaf x={8} y={52} r={88} s={.9} c="#6b9a4c" />
      <SprayLeaf x={18} y={20} r={40} s={1.1} c="#4e7a3a" />
      <Marigold x={15} y={15} r={12} />
      <Marigold x={38} y={8} r={7} deep />
      <Marigold x={8} y={40} r={7} deep />
      <circle cx="56" cy="10" r="3" fill="#ffc23d" stroke="#d98207" strokeWidth=".6" />
      <circle cx="9" cy="62" r="3" fill="#ffc23d" stroke="#d98207" strokeWidth=".6" />
    </svg>
  );
}

const THEME: Record<WeddingEvent["id"], { art: () => ReactNode }> = {
  mehndi: { art: HennaHand },
  haldi: { art: HaldiBowl },
  wedding: { art: Rings },
};

/** One schedule card: parchment with marigold corner sprays, icon + name, then date, time and venue. */
export function EventCard({ event }: { event: WeddingEvent }) {
  const Art = THEME[event.id].art;
  const ph = (s: string) => (isPlaceholder(s) ? "italic opacity-75" : "");
  // "Thursday, 10 December 2026" → date + weekday.
  const comma = event.dateLabel.indexOf(", ");
  const day = comma > 0 ? event.dateLabel.slice(0, comma) : "";
  const date = comma > 0 ? event.dateLabel.slice(comma + 2) : event.dateLabel;
  return (
    <article className={`sc-card sc-${event.id}`} aria-labelledby={`sc-${event.id}-t`}>
      <div className="sc-face">
        <span className="sc-sheen" aria-hidden="true"><i /></span>
        {(["tl", "tr", "bl", "br"] as const).map((c) => (
          <span key={c} className={`sc-spray sc-spray-${c}`} aria-hidden="true">
            <i><MarigoldSpray /></i>
          </span>
        ))}
        <header className="sc-card-head">
          <span className="sc-icon"><Art /></span>
          <h3 id={`sc-${event.id}-t`}>{event.title}</h3>
        </header>
        <span className="sc-card-rule" aria-hidden="true"><i /><b /><i /></span>
        <ul className="sc-facts">
          <li>
            <CalendarDays aria-hidden="true" />
            <span className={ph(event.dateLabel)}>
              <strong>{date}</strong>
              {day && <small>{day}</small>}
            </span>
          </li>
          <li>
            <Clock aria-hidden="true" />
            <strong className={ph(event.timeLabel)}>{event.timeLabel}</strong>
          </li>
          <li>
            <MapPin aria-hidden="true" />
            <span className={ph(event.venue)}>
              <b>{ui.venueLabel} </b>{event.venue}{event.city ? `, ${event.city}` : ""}
            </span>
          </li>
        </ul>
        {event.note && <p className="sc-note">{event.note}</p>}
      </div>
    </article>
  );
}
