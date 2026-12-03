/**
 * Sound coordination for the whole site.
 *
 * Browsers only allow sound after the guest has interacted with the page
 * (a tap, click or key press — scrolling alone does not count). So:
 *  - background music starts on the guest's first tap (MusicPlayer);
 *  - an invite video plays with sound when it comes on screen if the guest has
 *    already tapped somewhere, otherwise muted until their first tap;
 *  - while a video is audible, the music fades out, and comes back after.
 */

/** Fired by InviteVideo whenever one of them starts/stops being audible. detail: { id: string; on: boolean } */
export const VIDEO_AUDIO_EVENT = "invite-video-audio";

/** Events that count as a user gesture for media playback. */
export const GESTURE_EVENTS = ["pointerup", "touchend", "keydown", "click"] as const;

/** Has the guest interacted with the page yet (so sound may play)? */
export function canPlaySound(): boolean {
  if (typeof navigator !== "undefined" && "userActivation" in navigator) {
    return (navigator as Navigator & { userActivation: { hasBeenActive: boolean } }).userActivation.hasBeenActive;
  }
  return gestured;
}

let gestured = false;
if (typeof window !== "undefined") {
  const mark = () => { gestured = true; };
  GESTURE_EVENTS.forEach((ev) => window.addEventListener(ev, mark, { capture: true, passive: true }));
}

/** Smoothly change an element's volume. Returns a cancel function. */
export function fadeVolume(el: HTMLMediaElement, to: number, ms = 900, done?: () => void) {
  const from = el.volume;
  const start = performance.now();
  let raf = 0;
  const step = (t: number) => {
    const k = Math.min(1, (t - start) / ms);
    el.volume = Math.max(0, Math.min(1, from + (to - from) * k));
    if (k < 1) raf = requestAnimationFrame(step);
    else done?.();
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}
