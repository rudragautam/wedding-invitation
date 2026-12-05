import { reducedMotion } from "@/lib/motion";

/**
 * Auto-scroll: plays the invitation like a film. Started by "Begin the
 * Celebration" on the opening screen; the round ▶/❚❚ button pauses and
 * resumes it. Every scene is scroll-driven, so moving the page at a steady
 * pace plays all the animations.
 *
 * - The guest always wins: a touch, wheel, scroll or key press stops it.
 * - Stops ("holds") let a scene do something on its own first, e.g. the
 *   invitation card is opened and read before the drive continues.
 * - Off for guests who asked their phone for reduced motion.
 */
export type AutoState = "idle" | "playing" | "holding" | "paused";

/** Screen heights per second (the page is ~24 screens long → about 2 minutes). */
const SPEED = 0.2;
/** Seconds to ease up to full speed after a start or a hold. */
const RAMP = 1.2;
/** A jump bigger than this (px) between frames means the guest scrolled. */
const DRIFT = 48;

type Stop = { ready: () => boolean; run: () => Promise<void> };

let state: AutoState = "idle";
let started = false;
const listeners = new Set<() => void>();
const stops = new Set<Stop>();
const used = new WeakSet<Stop>();
let raf = 0, last = 0, ramp = 0, pos = 0, holdId = 0;

const set = (s: AutoState) => {
  state = s;
  listeners.forEach((l) => l());
};
const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;

function frame(t: number) {
  raf = 0;
  if (state !== "playing") return;
  const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
  last = t;
  if (Math.abs(window.scrollY - pos) > DRIFT) return pause(); // scrolled by hand (e.g. scrollbar)
  for (const s of stops) {
    if (!used.has(s) && s.ready()) {
      used.add(s);
      void hold(s);
      return;
    }
  }
  ramp = Math.min(1, ramp + dt / RAMP);
  pos += SPEED * window.innerHeight * ramp * ramp * (3 - 2 * ramp) * dt;
  const max = maxScroll();
  if (pos >= max) {
    window.scrollTo(0, max);
    return set("idle"); // the end: the Thank You screen
  }
  window.scrollTo(0, pos);
  raf = requestAnimationFrame(frame);
}

function run() {
  pos = window.scrollY;
  last = 0;
  ramp = 0;
  set("playing");
  if (!raf) raf = requestAnimationFrame(frame);
}

async function hold(s: Stop) {
  const id = ++holdId;
  set("holding");
  await s.run();
  if (id === holdId && state === "holding") run();
}

export function startAutoScroll() {
  if (typeof window === "undefined" || reducedMotion()) return;
  started = true;
  if (window.scrollY >= maxScroll() - 4) window.scrollTo(0, 0); // at the end: play again from the top
  holdId++;
  run();
}

export function pause() {
  holdId++;
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  if (state === "playing" || state === "holding") set("paused");
}

export function toggleAutoScroll() {
  if (state === "playing" || state === "holding") pause();
  else startAutoScroll();
}

/** A scene that must act before the drive passes it. `ready` is checked every frame; `run` resolves when it is done. */
export function registerAutoStop(stop: Stop) {
  stops.add(stop);
  return () => { stops.delete(stop); };
}

export const autoScrollStore = {
  subscribe(l: () => void) {
    listeners.add(l);
    return () => { listeners.delete(l); };
  },
  get: () => state,
  getServer: (): AutoState => "idle",
  /** Has the guest started it at least once (shows the ▶/❚❚ button)? */
  started: () => started,
};

/** Elements with this attribute (the auto-scroll and music buttons) do not count as "the guest took over". */
export const KEEP_ATTR = "data-autoscroll-keep";

if (typeof window !== "undefined") {
  const takeOver = (e: Event) => {
    if (state !== "playing" && state !== "holding") return;
    const t = e.target;
    if (t instanceof Element && t.closest(`[${KEEP_ATTR}]`)) return;
    if (e instanceof KeyboardEvent && !["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Home", "End"].includes(e.key)) return;
    pause();
  };
  for (const ev of ["wheel", "touchstart", "pointerdown", "keydown"]) {
    window.addEventListener(ev, takeOver, { capture: true, passive: true });
  }
}
