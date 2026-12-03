import type { CSSProperties, ReactNode, Ref } from "react";
import { Backdrop } from "@/components/motion/Backdrop";
import type { EnvName } from "@/lib/art";

/** Tall scroll section with a sticky full-screen stage and a layered, code-drawn backdrop. */
export function SceneShell({
  id, sectionRef, env, backdrop, night, extra, eager, len = 280, overlap = true, label, shade, children, after,
}: {
  id: string;
  sectionRef: Ref<HTMLElement>;
  env?: EnvName;
  backdrop?: ReactNode;
  night?: boolean;
  extra?: string;
  eager?: boolean;
  /** Section height in svh (scroll length). */
  len?: number;
  overlap?: boolean;
  label: string;
  shade?: string;
  children: ReactNode;
  after?: ReactNode;
}) {
  return (
    <section
      id={id}
      ref={sectionRef}
      aria-label={label}
      className={`scene ${overlap ? "overlap" : ""}`}
      style={{ "--len": `${len}svh` } as CSSProperties}
    >
      <div className="stage">
        <div className="cam absolute inset-0">
          {env ? <Backdrop env={env} night={night} extra={extra} eager={eager} /> : backdrop}
        </div>
        <div
          className="shade"
          style={{ background: shade ?? "linear-gradient(180deg, rgb(33 23 26 / .86) 0%, rgb(33 23 26 / .6) 22%, rgb(33 23 26 / .2) 38%, transparent 50%, transparent 70%, rgb(33 23 26 / .55) 100%)" }}
        />
        {children}
      </div>
      {after}
    </section>
  );
}
