"use client";
import { useEffect, useRef, useState } from "react";
import { Music, Pause } from "lucide-react";
import { wedding } from "@/data/wedding";
import { fadeVolume, GESTURE_EVENTS, VIDEO_AUDIO_EVENT } from "@/lib/sound";
import ui from "@/../content/ui/common.json";

const VOLUME = 0.55;
const OFF_KEY = "wedding-music-off";

/**
 * Background music for the whole site (file set in content/site.json → wedding.music).
 * Browsers block sound until the guest interacts, so it starts softly on the
 * guest's first tap anywhere. It fades out while an invite video is playing
 * with sound, and fades back in after. The round button turns it on/off, and
 * "off" is remembered for the visit.
 */
export function MusicPlayer() {
  const audio = useRef<HTMLAudioElement>(null);
  const [on, setOn] = useState(false);
  const userOff = useRef(false);
  const ducked = useRef(new Set<string>());
  const cancelFade = useRef<() => void>(() => {});

  const start = (fadeMs = 1500) => {
    const a = audio.current;
    if (!a || userOff.current || ducked.current.size) return Promise.resolve(false);
    cancelFade.current();
    if (a.paused) a.volume = 0;
    return a.play().then(
      () => { setOn(true); cancelFade.current = fadeVolume(a, VOLUME, fadeMs); return true; },
      () => false,
    );
  };
  const stop = (fadeMs = 700) => {
    const a = audio.current;
    if (!a || a.paused) return;
    cancelFade.current();
    cancelFade.current = fadeVolume(a, 0, fadeMs, () => a.pause());
  };

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    userOff.current = sessionStorage.getItem(OFF_KEY) === "1";

    // first tap anywhere → start (must run inside the gesture handler)
    const onGesture = (e: Event) => {
      // the music button handles its own taps
      if ((e.target as Element | null)?.closest?.(".music-btn")) return;
      if (userOff.current || !a.paused) { cleanup(); return; }
      start().then((ok) => { if (ok) cleanup(); });
    };
    const cleanup = () => GESTURE_EVENTS.forEach((ev) => window.removeEventListener(ev, onGesture, true));
    GESTURE_EVENTS.forEach((ev) => window.addEventListener(ev, onGesture, true));

    // duck under invite videos that are playing with sound
    const onVideo = (e: Event) => {
      const { id, on: audible } = (e as CustomEvent<{ id: string; on: boolean }>).detail;
      if (audible) ducked.current.add(id); else ducked.current.delete(id);
      if (ducked.current.size) stop();
      else if (!userOff.current && a.currentTime > 0) start(1200);
    };
    window.addEventListener(VIDEO_AUDIO_EVENT, onVideo);

    // pause when the tab is hidden, resume when back
    const onVis = () => {
      if (document.hidden) a.pause();
      else if (!userOff.current && !ducked.current.size && a.currentTime > 0) start(800);
    };
    document.addEventListener("visibilitychange", onVis);
    const onPlay = () => setOn(true);
    const onPause = () => setOn(false);
    a.addEventListener("play", onPlay);
    a.addEventListener("pause", onPause);

    return () => {
      cleanup();
      window.removeEventListener(VIDEO_AUDIO_EVENT, onVideo);
      document.removeEventListener("visibilitychange", onVis);
      a.removeEventListener("play", onPlay);
      a.removeEventListener("pause", onPause);
      cancelFade.current();
    };
    // start/stop only touch refs and stable setters
  }, []);

  if (!wedding.music) return null;

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (!a.paused) {
      userOff.current = true;
      sessionStorage.setItem(OFF_KEY, "1");
      stop(400);
    } else {
      userOff.current = false;
      sessionStorage.removeItem(OFF_KEY);
      ducked.current.clear();
      start(800);
    }
  };

  return (
    <>
      <audio ref={audio} src={wedding.music} loop preload="none" />
      <button
        type="button"
        data-autoscroll-keep=""
        onClick={toggle}
        aria-pressed={on}
        aria-label={on ? ui.musicPause : ui.musicPlay}
        className="music-btn fixed right-3 z-70 grid h-11 w-11 place-items-center rounded-full border border-gold bg-maroon/90 text-champagne shadow-lg"
        style={{ bottom: "calc(var(--nav-h) + 12px)" }}
        data-on={on || undefined}
      >
        {on ? <Pause className="h-5 w-5" /> : <Music className="h-5 w-5" />}
      </button>
    </>
  );
}
