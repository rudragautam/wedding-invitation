"use client";
import { useRef, useState } from "react";
import { Music, Pause } from "lucide-react";
import { wedding } from "@/data/wedding";
import ui from "@/../content/ui/common.json";

/** Background music toggle. Hidden until a licensed audio file is set in data/wedding.ts. Never autoplays. */
export function MusicPlayer() {
  const audio = useRef<HTMLAudioElement>(null);
  const [on, setOn] = useState(false);
  if (!wedding.music) return null;
  const toggle = async () => {
    const a = audio.current;
    if (!a) return;
    if (on) { a.pause(); setOn(false); }
    else { try { await a.play(); setOn(true); } catch { setOn(false); } }
  };
  return (
    <>
      <audio ref={audio} src={wedding.music} loop preload="none" />
      <button type="button" onClick={toggle} aria-pressed={on} aria-label={on ? ui.musicPause : ui.musicPlay}
        className="fixed bottom-4 right-4 z-70 grid h-11 w-11 place-items-center rounded-full border border-gold bg-maroon/80 text-champagne backdrop-blur">
        {on ? <Pause className="h-5 w-5" /> : <Music className="h-5 w-5" />}
      </button>
    </>
  );
}
