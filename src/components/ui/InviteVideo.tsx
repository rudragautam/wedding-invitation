"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import ui from "@/../content/ui/common.json";
import { canPlaySound, GESTURE_EVENTS, VIDEO_AUDIO_EVENT } from "@/lib/sound";
import "@/styles/celebrations.css";

type Video = { src: string; width: number; height: number; poster: string; label: string };

const SOUND_EVENT = "invite-video-sound";

/**
 * Portrait invitation video in a carved gold jharokha (window) frame.
 *
 * - Plays (looping) only while it is on screen, and never by itself when the
 *   guest prefers reduced motion — then it waits behind a big play button.
 * - Sound: plays WITH sound when it comes on screen if the guest has already
 *   tapped somewhere on the page (browsers forbid sound before that); otherwise
 *   it plays muted and turns its sound on at the guest's first tap. Scrolling
 *   it off screen pauses it and stops the sound. If the guest mutes it
 *   ("Tap for sound" toggle), it stays muted. One audible video at a time.
 * - While a video is audible the background music fades out (lib/sound.ts).
 * - The picture is never cropped (object-fit: contain, own aspect ratio).
 * - The video only gets its `src` once it comes near the viewport (the poster
 *   shows until then), and it is paused whenever it is off screen.
 */
export function InviteVideo({ video, className = "", tone = "gold" }: { video: Video; className?: string; tone?: "gold" | "emerald" | "turmeric" }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [near, setNear] = useState(false);
  const userPaused = useRef(false);
  const inView = useRef(false);
  const wantPlay = useRef(false);
  const userMuted = useRef(false);
  const id = useRef(video.src);

  /** Start playback, with sound when the browser allows it (falls back to muted). */
  const startPlayback = (v: HTMLVideoElement) => {
    if (!userMuted.current && canPlaySound()) {
      v.muted = false;
      setMuted(false);
      window.dispatchEvent(new CustomEvent(SOUND_EVENT, { detail: v }));
    }
    v.play().catch(() => {
      v.muted = true;
      setMuted(true);
      v.play().catch(() => {});
    });
  };

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // reduced motion: never start on our own (the guest presses play)
    if (reduced) userPaused.current = true;
    // attach the source only when the frame is within about a screen of the viewport
    const nearIo = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) { setNear(true); nearIo.disconnect(); }
      },
      { rootMargin: "100% 0px" },
    );
    nearIo.observe(v);
    // Scenes overlap (the next scene slides OVER this one), so "intersecting" is not
    // enough: also check that nothing else covers the middle of the video.
    const uncovered = () => {
      const r = v.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = Math.min(Math.max(r.top + r.height / 2, 1), window.innerHeight - 2);
      const top = document.elementFromPoint(x, y);
      return !!top && (top === v || !!v.closest("figure")?.contains(top));
    };
    let intersecting = false;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (!intersecting) return;
        const vis = uncovered();
        if (vis === inView.current) return;
        inView.current = vis;
        if (vis && !userPaused.current) { if (v.getAttribute("src")) startPlayback(v); }
        else if (!vis) { v.pause(); if (!v.muted) { v.muted = true; setMuted(true); } }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver(
      ([e]) => {
        intersecting = e.isIntersecting;
        inView.current = e.isIntersecting && uncovered();
        if (inView.current && !userPaused.current) {
          if (v.getAttribute("src")) startPlayback(v);
          else { wantPlay.current = true; setNear(true); }
        } else if (!inView.current) {
          wantPlay.current = false;
          v.pause();
          // scrolled away: stop the sound too
          if (!v.muted) { v.muted = true; setMuted(true); }
        }
      },
      { threshold: 0.45 },
    );
    io.observe(v);
    const onOther = (e: Event) => {
      if ((e as CustomEvent).detail !== v) { v.muted = true; setMuted(true); }
    };
    window.addEventListener(SOUND_EVENT, onOther);
    return () => { nearIo.disconnect(); io.disconnect(); window.removeEventListener(SOUND_EVENT, onOther); window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);

  // once the source is attached, start if the video is on screen (or the guest pressed play)
  useEffect(() => {
    const v = ref.current;
    if (!near || !v) return;
    if (wantPlay.current || (inView.current && !userPaused.current)) {
      wantPlay.current = false;
      startPlayback(v);
    }
  }, [near]);

  // Tell the music player whenever this video becomes (in)audible,
  // and turn the sound on at the guest's first tap while it plays muted.
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const vid = id.current;
    let audible = false;
    const report = () => {
      const now = !v.paused && !v.muted;
      if (now !== audible) {
        audible = now;
        window.dispatchEvent(new CustomEvent(VIDEO_AUDIO_EVENT, { detail: { id: vid, on: now } }));
      }
    };
    const onGesture = (e: Event) => {
      if ((e.target as Element | null)?.closest?.(".iv-controls, .iv-big")) return;
      if (inView.current && !v.paused && v.muted && !userMuted.current) {
        v.muted = false;
        setMuted(false);
        window.dispatchEvent(new CustomEvent(SOUND_EVENT, { detail: v }));
      }
    };
    ["play", "pause", "volumechange", "ended"].forEach((ev) => v.addEventListener(ev, report));
    GESTURE_EVENTS.forEach((ev) => window.addEventListener(ev, onGesture, true));
    return () => {
      ["play", "pause", "volumechange", "ended"].forEach((ev) => v.removeEventListener(ev, report));
      GESTURE_EVENTS.forEach((ev) => window.removeEventListener(ev, onGesture, true));
      if (audible) window.dispatchEvent(new CustomEvent(VIDEO_AUDIO_EVENT, { detail: { id: vid, on: false } }));
    };
  }, []);

  const play = () => {
    const v = ref.current;
    if (!v) return;
    userPaused.current = false;
    if (!v.getAttribute("src")) { wantPlay.current = true; setNear(true); return; }
    startPlayback(v);
  };
  const togglePlay = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) play();
    else { userPaused.current = true; v.pause(); }
  };
  const toggleSound = () => {
    const v = ref.current;
    if (!v) return;
    const next = !v.muted;
    userMuted.current = next;
    v.muted = next;
    setMuted(next);
    if (!next) {
      window.dispatchEvent(new CustomEvent(SOUND_EVENT, { detail: v }));
      if (v.paused) play();
    }
  };

  return (
    <figure
      className={`iv iv--${tone} ${className}`}
      style={{ "--var": `${video.width} / ${video.height}` } as CSSProperties}
    >
      <JharokhaTop />
      <div className="iv-body">
        <span className="iv-pillar iv-pillar--l" aria-hidden="true" />
        <div className="iv-screen">
          <video
            ref={ref}
            src={near ? `${video.src}#t=0.1` : undefined}
            poster={video.poster || undefined}
            width={video.width}
            height={video.height}
            muted
            playsInline
            loop
            preload="none"
            aria-label={video.label}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
          {!playing && (
            <button type="button" className="iv-big" onClick={play} aria-label={ui.videoPlay.replace("{video}", video.label)}>
              <Play aria-hidden="true" />
            </button>
          )}
          <div className="iv-controls">
            <button type="button" className="iv-btn" onClick={togglePlay} aria-label={(playing ? ui.videoPause : ui.videoPlay).replace("{video}", video.label)}>
              {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            </button>
            <button type="button" className="iv-btn iv-sound" onClick={toggleSound} aria-pressed={!muted}>
              {muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
              <span>{muted ? ui.videoSoundOff : ui.videoSoundOn}</span>
            </button>
          </div>
        </div>
        <span className="iv-pillar iv-pillar--r" aria-hidden="true" />
      </div>
      <svg className="iv-base" viewBox="0 0 300 26" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0H300L286 14H14Z" fill="url(#gGold)" stroke="#8a6a22" strokeWidth=".8" />
        <path d="M40 14H260L250 26H50Z" fill="#5a1a2c" />
        <path d="M50 14H250" stroke="#f8e6a8" strokeWidth="1" />
      </svg>
    </figure>
  );
}

/** Domed chhajja canopy with a cusped arch, finial and hanging bells. */
function JharokhaTop() {
  return (
    <svg className="iv-top" viewBox="0 0 300 96" aria-hidden="true">
      <path d="M150 4C170 18 196 26 214 50H86C104 26 130 18 150 4Z" fill="url(#gGold)" stroke="#8a6a22" strokeWidth="1" />
      <path d="M150 0V-6" stroke="#c9a14a" />
      <circle cx="150" cy="5" r="4" fill="url(#gGold)" stroke="#8a6a22" strokeWidth=".6" />
      <path d="M2 66L28 48H272L298 66Z" fill="url(#gGold)" stroke="#8a6a22" strokeWidth="1" />
      <path d="M10 66H290V74H10Z" fill="#5a1a2c" />
      <path d="M10 74H290L282 96H18Z" fill="url(#gGold)" stroke="#8a6a22" strokeWidth=".8" />
      <path
        d="M26 96V90Q44 90 52 82Q64 85 72 76Q86 79 94 69Q112 71 120 62Q134 64 150 54Q166 64 180 62Q188 71 206 69Q214 79 228 76Q236 85 248 82Q256 90 274 90V96Z"
        fill="#5a1a2c"
      />
      <circle cx="150" cy="80" r="6" fill="url(#gGold)" />
      <circle cx="150" cy="80" r="2.6" fill="#a43a35" />
      {[40, 260].map((x) => (
        <g key={x} className="bell" style={{ transformOrigin: `${x}px 74px`, transformBox: "view-box" } as CSSProperties}>
          <path d={`M${x} 74v10`} stroke="#8a6a22" />
          <path d={`M${x - 5} 94Q${x - 5} 84 ${x} 84Q${x + 5} 84 ${x + 5} 94L${x + 7} 96H${x - 7}Z`} fill="url(#gGold)" />
        </g>
      ))}
    </svg>
  );
}
