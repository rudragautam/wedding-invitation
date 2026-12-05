"use client";
import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { type NavId } from "@/data/wedding";
import { useInvite } from "@/lib/invite";
import { reducedMotion } from "@/lib/motion";
import ui from "@/../content/ui/common.json";
import "@/styles/nav.css";

const docTop = (el: HTMLElement) => el.getBoundingClientRect().top + window.scrollY;
const isScene = (el: HTMLElement) => el.classList.contains("scene");

/**
 * Scroll to a section's "revealed" point: for pinned scroll scenes that is
 * part-way in (after its entry transition has played); for normal-flow
 * sections and reduced motion it is simply the section top.
 */
export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = reducedMotion();
  const vh = window.innerHeight;
  const top = reduced || !isScene(el) ? docTop(el) : docTop(el) + Math.min(0.9 * vh, el.offsetHeight - vh);
  window.scrollTo({ top: Math.max(0, Math.round(top)), behavior: reduced ? "auto" : "smooth" });
  history.replaceState(null, "", `#${id}`);
  // Move focus for keyboard / screen-reader users without a second scroll.
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

/** Click handler for in-page `<a href="#id">` links. */
export function onSectionLink(e: MouseEvent<HTMLAnchorElement>, id: string) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  scrollToSection(id);
}

/* ---------- Icons: solid ivory / gold / coral, 32×32 (gradients defined once below) ---------- */
const I = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    {children}
  </svg>
);
const EDGE = "#4a2414"; // dark walnut outline
const LINE = "#8a5a36"; // soft carved detail on ivory
const HENNA = "#7a2614"; // maroon-brown henna

const icons: Record<NavId, ReactNode> = {
  // Folded hands (namaste)
  blessings: (
    <I>
      <path d="M16 2.6c-2.3.9-3.7 3.6-4 7.1l-.5 7.5-3.9 5.3 3 5.5 5.4-2.4z" fill="url(#nb-ivory)" stroke={EDGE} strokeWidth=".6" strokeLinejoin="round" />
      <path d="M16 2.6c2.3.9 3.7 3.6 4 7.1l.5 7.5 3.9 5.3-3 5.5-5.4-2.4z" fill="url(#nb-ivory)" stroke={EDGE} strokeWidth=".6" strokeLinejoin="round" />
      <path d="M16 3.4v22.2" stroke={LINE} strokeWidth=".8" strokeLinecap="round" />
      <path d="M13.2 11.2l-1.4-.9M13 14.4l-1.6-.8M18.8 11.2l1.4-.9M19 14.4l1.6-.8" stroke={LINE} strokeWidth=".6" strokeLinecap="round" />
      <path d="M7.6 22.5l3 5.5 1.7-.8-3-5.6zM24.4 22.5l-3 5.5-1.7-.8 3-5.6z" fill="#e6d0a6" stroke={EDGE} strokeWidth=".5" />
    </I>
  ),
  // A family group
  family: (
    <I>
      <circle cx="8.6" cy="10.4" r="3.5" fill="url(#nb-ivory)" stroke={EDGE} strokeWidth=".55" />
      <circle cx="23.4" cy="10.4" r="3.5" fill="url(#nb-ivory)" stroke={EDGE} strokeWidth=".55" />
      <path d="M2.2 24.4c0-4.5 2.8-7.7 6.4-7.7s6.4 3.2 6.4 7.7zM17 24.4c0-4.5 2.8-7.7 6.4-7.7s6.4 3.2 6.4 7.7z" fill="url(#nb-ivory)" stroke={EDGE} strokeWidth=".55" />
      <circle cx="16" cy="13.2" r="4.2" fill="url(#nb-ivory)" stroke={EDGE} strokeWidth=".65" />
      <path d="M8.4 28.4c0-5.1 3.4-8.7 7.6-8.7s7.6 3.6 7.6 8.7z" fill="url(#nb-ivory)" stroke={EDGE} strokeWidth=".65" />
    </I>
  ),
  // Ivory hand with maroon-brown henna
  mehndi: (
    <I>
      <path
        d="M10.2 30v-8.4l-3.1-5.2a1.6 1.6 0 0 1 2.5-2l1.9 2.2V6.5a1.5 1.5 0 0 1 3 0V5a1.5 1.5 0 0 1 3 0v1a1.5 1.5 0 0 1 3 0v3.5a1.5 1.5 0 0 1 3 0v10.7c0 3-1 5.2-2.6 6.4V30z"
        fill="url(#nb-ivory)" stroke={EDGE} strokeWidth=".6" strokeLinejoin="round"
      />
      <path d="M14.5 7v6M17.5 6.4v6.6M20.5 9.6v4" stroke={LINE} strokeWidth=".5" strokeLinecap="round" />
      <g fill={HENNA}>
        <circle cx="12.7" cy="6.9" r="1.05" />
        <circle cx="16" cy="5.4" r="1.05" />
        <circle cx="19" cy="6.3" r="1.05" />
        <circle cx="22" cy="9.9" r="1.05" />
        <circle cx="17" cy="19.2" r="1" />
      </g>
      <circle cx="17" cy="19.2" r="2.5" fill="none" stroke={HENNA} strokeWidth=".75" />
      <path
        d="M17 15.4v1M17 22v1M13.3 19.2h1M19.7 19.2h1M12.7 9.4v2.4M16 8v3M19 8.8v2.6M22 12.2v2"
        stroke={HENNA} strokeWidth=".8" strokeLinecap="round" strokeDasharray=".1 1.3"
      />
      <path d="M11.4 25.2c3.6 1 7 1 10 .2M10.9 27.4c3.8 1 7.4 1 10.4.2" stroke={HENNA} strokeWidth=".7" fill="none" strokeLinecap="round" />
    </I>
  ),
  // Gold bowl of haldi paste
  haldi: (
    <I>
      <path d="M7.6 15c1.4-4 4.7-6 8.4-6s7 2 8.4 6z" fill="url(#nb-paste)" stroke="#8a5a0a" strokeWidth=".5" />
      <path d="M11.4 12.2c1.2-1.2 2.8-1.8 4.4-1.8" stroke="#fff1b0" strokeWidth=".8" strokeLinecap="round" fill="none" opacity=".8" />
      <path d="M3.6 15h24.8c0 6.6-5.6 10.6-12.4 10.6S3.6 21.6 3.6 15z" fill="url(#nb-gold)" stroke={EDGE} strokeWidth=".6" />
      <ellipse cx="16" cy="15" rx="12.4" ry="2.4" fill="url(#nb-gold-r)" stroke={EDGE} strokeWidth=".55" />
      <ellipse cx="16" cy="15.2" rx="9.6" ry="1.3" fill="url(#nb-paste)" />
      <path d="M7 18.4c2.6 2.8 6 3.8 9 3.8" stroke="#fff4c4" strokeWidth=".9" strokeLinecap="round" fill="none" opacity=".65" />
      <path d="M12 25.4h8l1.3 2.8H10.7z" fill="url(#nb-gold-r)" stroke={EDGE} strokeWidth=".55" strokeLinejoin="round" />
    </I>
  ),
  // Two interlocked gold rings
  wedding: (
    <I>
      <g transform="translate(0 -2.8)">
        <circle cx="12" cy="19.4" r="7" fill="none" stroke={EDGE} strokeWidth="3.8" />
        <circle cx="20" cy="19.4" r="7" fill="none" stroke={EDGE} strokeWidth="3.8" />
        <circle cx="12" cy="19.4" r="7" fill="none" stroke="url(#nb-gold)" strokeWidth="2.6" />
        <circle cx="20" cy="19.4" r="7" fill="none" stroke="url(#nb-gold-r)" strokeWidth="2.6" />
        {/* left ring passes over the right one at the top crossing */}
        <path d="M14.39 12.82A7 7 0 0 1 17.36 14.9" stroke={EDGE} strokeWidth="3.8" fill="none" />
        <path d="M14.39 12.82A7 7 0 0 1 17.36 14.9" stroke="#efc456" strokeWidth="2.6" fill="none" />
        <path d="M8.4 15.6a5.6 5.6 0 0 1 3-1.8" stroke="#fff4c4" strokeWidth=".8" strokeLinecap="round" fill="none" opacity=".85" />
      </g>
    </I>
  ),
  // Ivory calendar
  schedule: (
    <I>
      <rect x="4.6" y="6.4" width="22.8" height="21.4" rx="2.6" fill="url(#nb-ivory)" stroke={EDGE} strokeWidth=".6" />
      <path d="M4.6 9a2.6 2.6 0 0 1 2.6-2.6h17.6a2.6 2.6 0 0 1 2.6 2.6v3.4H4.6z" fill="#dcbf8f" stroke={EDGE} strokeWidth=".55" />
      <rect x="9.4" y="3.6" width="2.4" height="5.6" rx="1.2" fill="url(#nb-ivory)" stroke={EDGE} strokeWidth=".5" />
      <rect x="20.2" y="3.6" width="2.4" height="5.6" rx="1.2" fill="url(#nb-ivory)" stroke={EDGE} strokeWidth=".5" />
      <g fill="#b48a5c">
        <rect x="8" y="15" width="3" height="2.4" rx=".5" />
        <rect x="12.4" y="15" width="3" height="2.4" rx=".5" />
        <rect x="16.8" y="15" width="3" height="2.4" rx=".5" />
        <rect x="21.2" y="15" width="3" height="2.4" rx=".5" />
        <rect x="8" y="19.2" width="3" height="2.4" rx=".5" />
        <rect x="12.4" y="19.2" width="3" height="2.4" rx=".5" />
        <rect x="16.8" y="19.2" width="3" height="2.4" rx=".5" />
        <rect x="21.2" y="19.2" width="3" height="2.4" rx=".5" />
        <rect x="8" y="23.4" width="3" height="2.4" rx=".5" />
        <rect x="12.4" y="23.4" width="3" height="2.4" rx=".5" />
        <rect x="16.8" y="23.4" width="3" height="2.4" rx=".5" />
      </g>
    </I>
  ),
  // Gold map pin
  reach: (
    <I>
      <ellipse cx="16" cy="28.6" rx="5" ry="1.3" fill="#000" opacity=".3" />
      <path d="M16 2.8a8.6 8.6 0 0 1 8.6 8.6c0 6.4-8.6 16.8-8.6 16.8S7.4 17.8 7.4 11.4A8.6 8.6 0 0 1 16 2.8z" fill="url(#nb-gold)" stroke={EDGE} strokeWidth=".6" />
      <circle cx="16" cy="11.4" r="3.3" fill="#6b3a1c" stroke={EDGE} strokeWidth=".5" />
      <path d="M11 8.4a5.8 5.8 0 0 1 3.4-3.2" stroke="#fff4c4" strokeWidth=".9" strokeLinecap="round" fill="none" opacity=".8" />
    </I>
  ),
  // Coral-red heart
  thanks: (
    <I>
      <path d="M16 27.6S3.8 20.4 3.8 12.2A6.4 6.4 0 0 1 16 9.4a6.4 6.4 0 0 1 12.2 2.8c0 8.2-12.2 15.4-12.2 15.4z" fill="url(#nb-coral)" stroke="#6a1a12" strokeWidth=".6" />
      <path d="M7.4 10.6a3.4 3.4 0 0 1 3.8-2.2" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" fill="none" opacity=".55" />
    </I>
  ),
};

/** Shared gradients for every icon (one copy in the document). */
function IconDefs() {
  return (
    <svg className="nb-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="nb-ivory" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffbf1" />
          <stop offset=".6" stopColor="#f6e7c8" />
          <stop offset="1" stopColor="#dcc398" />
        </linearGradient>
        <linearGradient id="nb-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffeaa6" />
          <stop offset=".45" stopColor="#f2c24c" />
          <stop offset="1" stopColor="#bf8520" />
        </linearGradient>
        <linearGradient id="nb-gold-r" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe59a" />
          <stop offset=".5" stopColor="#e2ad3c" />
          <stop offset="1" stopColor="#a2701a" />
        </linearGradient>
        <linearGradient id="nb-paste" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd84a" />
          <stop offset="1" stopColor="#ef9f06" />
        </linearGradient>
        <linearGradient id="nb-coral" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff9c88" />
          <stop offset=".55" stopColor="#f2604c" />
          <stop offset="1" stopColor="#c83c30" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Fixed bottom navigation — a straight carved walnut plank: a darker raised
 * frame with rope carving along its top and bottom edges, thin carved
 * dividers, ivory icons with cream labels. The section on screen gets a
 * warm inner glow and a gold label.
 */
export function NavBar() {
  const [active, setActive] = useState<NavId | null>(null);
  const { nav: navSections } = useInvite();

  /* Scroll-spy. Performance: section start points are measured only when the
     layout changes (load / resize / body size), never during scroll — reading
     getBoundingClientRect per scroll frame forced a layout while GSAP was
     writing styles. Scrolling just compares scrollY against the cached
     numbers (rAF-throttled) and React state changes only when the section does. */
  useEffect(() => {
    let raf = 0;
    let starts: { id: NavId; at: number }[] = [];
    let cur: NavId | null = null;
    const pick = () => {
      raf = 0;
      const y = window.scrollY;
      let next: NavId | null = null;
      for (const s of starts) if (y >= s.at) next = s.id;
      if (next !== cur) {
        cur = next;
        setActive(next);
      }
    };
    const measure = () => {
      const reduced = reducedMotion();
      const vh = window.innerHeight;
      starts = [];
      for (const { id } of navSections) {
        const el = document.getElementById(id);
        if (el) starts.push({ id, at: docTop(el) + (!reduced && isScene(el) ? vh * 0.3 : -vh * 0.45) });
      }
      pick();
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(pick); };
    let remeasure = 0;
    const scheduleMeasure = () => {
      window.clearTimeout(remeasure);
      remeasure = window.setTimeout(measure, 150);
    };
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleMeasure) : null;
    ro?.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", scheduleMeasure);
    window.addEventListener("load", scheduleMeasure);
    return () => {
      ro?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", scheduleMeasure);
      window.removeEventListener("load", scheduleMeasure);
      window.clearTimeout(remeasure);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [navSections]);

  return (
    <nav className="navbar" aria-label={ui.navLabel}>
      <IconDefs />
      <div className="nb-frame">
        <div className="nb-plank">
          <ul className="nb-list">
            {navSections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="nb-link"
                  aria-current={active === s.id ? "location" : undefined}
                  onClick={(e) => onSectionLink(e, s.id)}
                >
                  <span className="nb-icon">{icons[s.id]}</span>
                  <span className="nb-label">{s.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  );
}
