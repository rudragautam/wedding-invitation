"use client";
import { useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import { autoScrollStore, KEEP_ATTR, toggleAutoScroll } from "@/lib/autoscroll";
import ui from "@/../content/ui/common.json";

/** Small "▶ Auto" / "❚❚ Auto" pill above the music button (a word, so it is not mistaken for the music's ❚❚).
 *  Appears once the guest has pressed "Begin the Celebration". */
export function AutoScrollButton() {
  const state = useSyncExternalStore(autoScrollStore.subscribe, autoScrollStore.get, autoScrollStore.getServer);
  if (!autoScrollStore.started()) return null;
  const on = state === "playing" || state === "holding";
  return (
    <button
      type="button"
      {...{ [KEEP_ATTR]: "" }}
      onClick={toggleAutoScroll}
      aria-pressed={on}
      aria-label={on ? ui.autoPause : ui.autoPlay}
      title={on ? ui.autoPause : ui.autoPlay}
      className="fixed right-3 z-70 flex h-11 items-center gap-1.5 rounded-full border border-gold bg-maroon/90 px-3.5 text-sm font-semibold text-champagne shadow-lg"
      style={{ bottom: "calc(var(--nav-h) + 12px + 44px + 10px)" }}
    >
      {on ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
      <span>{ui.autoShort}</span>
    </button>
  );
}
