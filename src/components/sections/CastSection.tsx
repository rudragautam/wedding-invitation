"use client";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { registerGsap } from "@/lib/motion";
import type { WeddingEvent } from "@/types/wedding";
import ui from "@/../content/ui/common.json";
import "@/styles/celebrations.css";

/**
 * Shared pieces for the Family / Mehndi / Haldi celebration scenes
 * (formerly the generic cast scene).
 */

const vh = () => window.innerHeight;

/**
 * Scroll-scrubbed content timeline for a scene of `len` svh.
 * It finishes before the next (overlapping) scene starts to cover this one,
 * so every step is seen; the rest of the scroll is a calm hold.
 */
export function contentTimeline(root: HTMLElement, len: number) {
  const { gsap } = registerGsap();
  return gsap.timeline({
    defaults: { ease: "power2.out" },
    scrollTrigger: {
      trigger: root,
      start: () => `top+=${vh() * 0.3} top`,
      end: () => `top+=${vh() * (len / 100 - 1.95)} top`,
      scrub: 0.6,
      invalidateOnRefresh: true,
    },
  });
}

/** Breakpoints shared by the celebration scenes (match celebrations.css). */
export const CEL_MQ = {
  mobile: "(max-width: 899px) and (prefers-reduced-motion: no-preference)",
  desktop: "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
};

/** Hand-painted brush stroke behind an event name, like the family's events card. */
function Brush({ tone }: { tone: "mehndi" | "haldi" }) {
  const id = `brush-${tone}`;
  const [a, b] = tone === "mehndi" ? ["#2f5a2a", "#5f8f45"] : ["#f2b81f", "#ffe066"];
  return (
    <svg className="bc-brush" viewBox="0 0 320 90" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={a} />
          <stop offset=".75" stopColor={b} />
          <stop offset="1" stopColor={b} stopOpacity=".7" />
        </linearGradient>
      </defs>
      <path
        d="M14 30C40 10 120 8 196 10C240 11 280 8 304 16C312 22 300 30 310 36C316 44 300 50 306 58C312 68 290 72 270 76C200 84 110 84 40 80C18 78 6 70 10 58C12 50 4 44 8 38C10 34 10 33 14 30Z"
        fill={`url(#${id})`}
      />
      <g stroke={b} strokeLinecap="round" opacity=".75">
        <path d="M250 22H316" strokeWidth="3" />
        <path d="M262 46H318" strokeWidth="2" strokeDasharray="14 5 22 4" />
        <path d="M240 70H312" strokeWidth="3" strokeDasharray="30 6 10 5" />
        <path d="M20 84H150" strokeWidth="2" strokeDasharray="40 8 20 6" />
      </g>
    </svg>
  );
}

/** Parchment detail card for one event: brush-stroke label + date, time and venue from data. */
export function EventBrushCard({ event, tone, className = "" }: { event: WeddingEvent; tone: "mehndi" | "haldi"; className?: string }) {
  return (
    <div className={`bc bc--${tone} parchment ${className}`}>
      <div className="bc-label">
        <Brush tone={tone} />
        <span className="bc-name font-script">{event.title}</span>
      </div>
      <dl className="bc-rows">
        <div>
          <dt className="sr-only">{ui.eventDate}</dt>
          <dd><CalendarDays aria-hidden="true" />{event.dateLabel}</dd>
        </div>
        <div>
          <dt className="sr-only">{ui.eventTime}</dt>
          <dd><Clock aria-hidden="true" />{event.timeLabel}</dd>
        </div>
        <div>
          <dt className="sr-only">{ui.eventVenue}</dt>
          <dd><MapPin aria-hidden="true" />{[event.venue, event.city].filter(Boolean).join(", ")}</dd>
        </div>
      </dl>
    </div>
  );
}

/** Thin gold filigree rule with a lotus bud centre, as on the printed card. */
export function GoldRule({ className = "" }: { className?: string }) {
  return (
    <svg className={`gold-rule ${className}`} viewBox="0 0 240 16" aria-hidden="true">
      <path d="M4 8H100M140 8H236" stroke="url(#gGold)" strokeWidth="1.4" />
      <path d="M100 8Q110 1 120 8Q130 1 140 8Q130 15 120 8Q110 15 100 8Z" fill="url(#gGold)" />
      <circle cx="120" cy="8" r="2.4" fill="#a43a35" />
      <path d="M4 8l8 -4v8zM236 8l-8 -4v8z" fill="url(#gGold)" />
    </svg>
  );
}
