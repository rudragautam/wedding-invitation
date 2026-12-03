"use client";
import type { CSSProperties } from "react";
import { useRef } from "react";
import { SceneShell } from "./SceneShell";
import { PortraitFrame } from "@/components/characters/PortraitFrame";
import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { Words } from "@/components/motion/Words";
import { useScene } from "@/components/motion/useScene";
import { characters, copy, wedding } from "@/data/wedding";
import { ART } from "@/lib/art";
import { sceneTimeline, wordsIn } from "@/lib/scene";
import "@/styles/finale.css";
import "@/styles/wedding-card.css";
import "@/styles/bride.css";
import { MandapBackdrop, MandapDecor } from "./InvitationSection";
import ui from "@/../content/ui/bride.json";

const AX = ART as typeof ART & {
  rose(x: number, y: number, r: number, c: [string, string]): string;
  mari(x: number, y: number, r: number, c?: [string, string]): string;
};

const H = "min(42svh, calc((92vw - 60px) * 0.62 / 0.75))";
const RED: [string, string] = ["#d42a45", "#931329"];
const DEEP: [string, string] = ["#b8122f", "#7a0c1e"];

/** A posy of red roses, marigolds and leaves for the frame corners. */
const POSY = (() => {
  const leaf = (x: number, y: number, a: number, c: string) =>
    `<ellipse cx="${x}" cy="${y}" rx="17" ry="6.5" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`;
  let s = leaf(22, 58, -30, "#4e7a3a") + leaf(100, 52, 25, "#5f8a3a") + leaf(62, 88, 80, "#4d7a2e") + leaf(30, 80, 40, "#7aa04a") + leaf(92, 78, -40, "#6b9440");
  s += AX.mari(24, 40, 11) + AX.mari(98, 74, 10, ["#ffd23f", "#d9a400"]);
  s += AX.rose(46, 56, 22, RED) + AX.rose(80, 46, 18, DEEP) + AX.rose(66, 76, 14, ["#f4a3b4", "#c96b80"]);
  [[18, 64], [104, 60], [52, 30], [88, 92]].forEach(([x, y]) => (s += `<circle cx="${x}" cy="${y}" r="3.4" fill="#fffaf0" stroke="#e6dccb" stroke-width=".5"/>`));
  return s;
})();

const POSY_FLIP = `<g transform="translate(120 0) scale(-1 1)">${POSY}</g>`;

function Posy({ style, flip }: { style: CSSProperties; flip?: boolean }) {
  return <svg className="br-cluster" viewBox="0 0 120 104" style={style} aria-hidden="true" dangerouslySetInnerHTML={{ __html: flip ? POSY_FLIP : POSY }} />;
}

/**
 * 7 · The bride and groom. The groom's frame is the swappable "groom" photo slot
 * (public/photos/groom.jpg); until that file exists it shows an ornate "coming soon"
 * frame. The couple photo is shown in the invitation just before, so it is not repeated here.
 * Set in the same marigold mandap as the invitation (blurred dusk mandap photo,
 * toran, gold pillars, banana leaves, kalash, diyas and a rangoli floor).
 */
export function BrideSection() {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, ({ reduced, root }) => {
    const tl = sceneTimeline(root, {
      reduced, fx: "wedding",
      clip: ["ellipse(0% 0% at 50% 0%)", "ellipse(160% 160% at 50% 0%)"],
      focus: [800, 560],
    });
    if (!tl) return;
    tl.fromTo(".mb-p1", { scale: 1.06, yPercent: 1 }, { scale: 1, yPercent: -1.5, ease: "none", duration: 10 }, 0)
      .fromTo(".wm-toran", { yPercent: -110 }, { yPercent: 0, duration: 1.2, ease: "back.out(1.4)" }, 0)
      .fromTo(".wm-pillar, .wm-strand", { scaleY: 0 }, { scaleY: 1, duration: 1.4, ease: "power3.out", stagger: 0.08 }, 0.1)
      .fromTo(".wm-banana, .wm-kalash", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.1 }, 0.4)
      .fromTo(".wm-diyas svg", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.08 }, 0.6)
      .fromTo(".wm-rangoli", { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 1.2 }, 0.8)
      .fromTo(".br-plate", { autoAlpha: 0, y: -20, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.2 }, 0.2)
      .fromTo(".br-eyebrow", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 0.4)
      .fromTo(".br-name", { autoAlpha: 0, scale: 1.2, filter: "blur(12px)" }, { autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: 1.6 }, 0.5)
      .fromTo(".br-amp", { autoAlpha: 0, scaleX: 0.4 }, { autoAlpha: 1, scaleX: 1, duration: 1 }, 1.1)
      .fromTo(".portrait", { autoAlpha: 0, y: 80, rotateY: -12 }, { autoAlpha: 1, y: 0, rotateY: 0, duration: 1.8, ease: "power3.out" }, 0.7)
      .fromTo(".pf-plate", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 2.0)
      .fromTo(".groom-card", { autoAlpha: 0, y: 80, rotateY: 14 }, { autoAlpha: 1, y: 0, rotateY: 0, duration: 1.8, ease: "power3.out" }, 1.4)
      .fromTo(".br-cluster", { autoAlpha: 0, scale: 0.4, rotate: -25 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 1, stagger: 0.2, ease: "back.out(1.6)" }, 2.0)
      .fromTo(wordsIn(root.querySelector(".br-line")), { yPercent: 115 }, { yPercent: 0, duration: 0.6, stagger: 0.04, ease: "power3.out" }, 2.2);
  });

  return (
    <SceneShell
      id="bride"
      sectionRef={ref}
      backdrop={<MandapBackdrop photos={["mandap-2"]} className="br-mandap" />}
      label={ui.sectionLabel}
      shade="radial-gradient(ellipse 80% 60% at 50% 60%, rgb(255 170 70 / .12), transparent 70%), linear-gradient(180deg, rgb(70 8 6 / .55) 0%, transparent 30%, transparent 70%, rgb(40 4 2 / .55) 100%)"
    >
      <MandapDecor />
      <div className="copy">
        <div className="br-plate parchment">
          <p className="br-eyebrow eyebrow">{copy.bride.eyebrow}</p>
          <h2 className="br-name script-maroon mt-1">{wedding.bride}</h2>
          <div className="br-amp" aria-hidden="true">
            <svg viewBox="0 0 90 12"><path d="M0 6H70M74 6l5-4 5 4-5 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" /></svg>
            <span>&amp;</span>
            <svg viewBox="0 0 90 12" style={{ transform: "scaleX(-1)" }}><path d="M0 6H70M74 6l5-4 5 4-5 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" /></svg>
          </div>
          <p className="br-line mx-auto max-w-md font-display" style={{ fontSize: "clamp(.98rem, 3vw, 1.22rem)" }}>
            <Words text={copy.bride.line} />
          </p>
        </div>
      </div>
      <div className="cast" style={{ perspective: "1200px" }}>
        <div className="br-bloom">
          <PortraitFrame character={characters.sister} height={H} />
          <Posy style={{ left: "-12%", top: "-3%" }} />
          <Posy style={{ left: "-4%", bottom: "-2%", width: "clamp(52px, 12vw, 96px)" }} />
        </div>
        <div className="br-bloom">
          <div className="groom-card br-groom flex flex-col items-center" style={{ width: `calc(${H} * 0.62 * 0.75 + 18px)` }}>
            <PhotoSlot
              slot="groom"
              aspect="3 / 4"
              showLabel={false}
              icon={<span className="font-script" style={{ fontSize: "2rem", lineHeight: 1 }}>{wedding.groom[0]}</span>}
              className="w-full"
            />
            <div className="pf-plate">
              <div className="pf-name">{wedding.groom}</div>
              <div className="pf-role">{ui.groomRole}</div>
            </div>
          </div>
          <Posy style={{ right: "-18%", top: "-8%", width: "clamp(48px, 11vw, 90px)" }} flip />
        </div>
      </div>
    </SceneShell>
  );
}
