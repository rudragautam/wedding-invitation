"use client";
import { useEffect, useState } from "react";
import ui from "@/../content/ui/schedule.json";

/** Replaces {name} placeholders in an editable string. */
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in v ? String(v[k]) : m));

const parts = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), mins: Math.floor((s % 3600) / 60), secs: s % 60 };
};

/**
 * Live countdown. Rendered only after mount so server and client HTML always match.
 * Each number is keyed by its value, so it re-mounts (and plays its CSS flip) when it changes.
 */
export function Countdown({ to, className = "" }: { to: string; className?: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  if (now === null) return <div className={`cd ${className}`} aria-hidden="true" style={{ minHeight: "4.2rem" }} />;
  const diff = new Date(to).getTime() - now;
  if (diff <= 0) return <p className={`cd cd-done ${className}`}>{ui.countdownDone}</p>;
  const p = parts(diff);
  return (
    <div className={`cd ${className}`} role="timer" aria-label={fill(ui.countdownScreenReader, p)}>
      {(["days", "hours", "mins", "secs"] as const).map((k) => (
        <div key={k} className={`cd-unit cd-${k}`}>
          <div className="cd-num" aria-hidden="true">
            <span key={p[k]}>{String(p[k]).padStart(2, "0")}</span>
          </div>
          <div className="cd-lbl" aria-hidden="true">{ui.countdownUnits[k]}</div>
        </div>
      ))}
    </div>
  );
}
