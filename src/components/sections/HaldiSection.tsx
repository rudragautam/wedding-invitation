"use client";
import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { SceneShell } from "./SceneShell";
import { EventBrushCard } from "./CastSection";
import { drawIn, flowScene, Garland, HennaBand, headIn, mediaReveals, Petals } from "./MehndiSection";
import { PortraitFrame } from "@/components/characters/PortraitFrame";
import { Words } from "@/components/motion/Words";
import { useScene } from "@/components/motion/useScene";
import { InviteVideo } from "@/components/ui/InviteVideo";
import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { characters, copy, events, media, wedding } from "@/data/wedding";
import { ART } from "@/lib/art";
import { fxBurst } from "@/lib/motion";
import { sceneTimeline } from "@/lib/scene";
import ui from "@/../content/ui/haldi.json";
import "@/styles/celebrations.css";

const LEN = 420;
const event = events.find((e) => e.id === "haldi")!;
const photos = [media.booBooPink, media.booBooCream];

/** Brass bowl of haldi, used on the "photo coming soon" frame. */
function HaldiBowl() {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 26h32c0 9-7 15-16 15S8 35 8 26z" />
      <path d="M11 26c2-7 8-11 13-11s11 4 13 11" fill="currentColor" fillOpacity=".25" />
      <path d="M17 41h14M20 20c2-2 5-3 8-2" />
      <path d="M33 10c-1.6 2-1.6 4 0 6M38 8c-1.6 2-1.6 4 0 6M28 7c-1 1.4-1 3 0 4.4" opacity=".7" />
    </svg>
  );
}

/** Marigold swag + mango leaves crowning the bride's frame. */
function MarigoldCrown() {
  const n = 15;
  return (
    <div className="hal-crown" aria-hidden="true">
      <div className="hal-crown-swag">
        {Array.from({ length: n }, (_, i) => {
          const t = i / (n - 1);
          return (
            <span
              key={i}
              className={`hal-mg ${i % 2 ? "hal-mg--o" : ""}`}
              style={{ left: `${t * 100}%`, top: `${Math.sin(Math.PI * t) * 40}px` } as CSSProperties}
            />
          );
        })}
      </div>
      <MangoLeaves className="hal-leaves hal-leaves--l" />
      <MangoLeaves className="hal-leaves hal-leaves--r" />
    </div>
  );
}

/** Small fan of mango leaves tied with a marigold. */
function MangoLeaves({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 -40 120 56" aria-hidden="true">
      {[-56, -30, -10, 10, 30, 56].map((a, i) => (
        <g key={a} transform={`rotate(${a} 60 8)`}>
          <path d="M60 8C70 -2 68 -22 60 -34C52 -22 50 -2 60 8Z" fill={["#4d7a2e", "#5f8a3a", "#7aa04a", "#6b9440", "#5f8a3a", "#4d7a2e"][i]} />
          <path d="M60 6V-30" stroke="#3d5a22" strokeWidth="1" />
        </g>
      ))}
      <circle cx="60" cy="8" r="7" fill="#ff9a1f" stroke="#cc5f00" strokeWidth="3" strokeDasharray="2.4 1.4" />
    </svg>
  );
}

/** Ambient layer: swaying marigold strings, turmeric-dust sparkle, petals. */
function HaldiFx() {
  return (
    <>
      <div className="cel-fx" aria-hidden="true">
        <div className="cel-strands cel-strands--l">
          <Garland kind="y" n={18} style={{ "--sd": "5.4s", "--sdl": "-1s" } as CSSProperties} />
          <Garland kind="o" n={14} style={{ "--sd": "6.2s", "--sdl": "-3s" } as CSSProperties} />
          <Garland kind="y" n={9} className="cel-strand--far" style={{ "--sd": "4.6s" } as CSSProperties} />
          <Garland kind="o" n={6} className="cel-strand--far" style={{ "--sd": "5s", "--sdl": "-2s" } as CSSProperties} />
        </div>
        <div className="cel-strands cel-strands--r">
          <Garland kind="o" n={6} className="cel-strand--far" style={{ "--sd": "4.8s", "--sdl": "-2s" } as CSSProperties} />
          <Garland kind="y" n={9} className="cel-strand--far" style={{ "--sd": "5.2s" } as CSSProperties} />
          <Garland kind="o" n={15} style={{ "--sd": "5.8s", "--sdl": "-.5s" } as CSSProperties} />
          <Garland kind="y" n={19} style={{ "--sd": "6.6s", "--sdl": "-4s" } as CSSProperties} />
        </div>
        {/* 10 dust motes (phones show 6, see celebrations.css) */}
        {Array.from({ length: 10 }, (_, i) => (
          <span
            key={i}
            className="hal-dust"
            style={{ "--x": `${((i * 43) % 92) + 4}%`, "--y": `${((i * 31) % 70) + 22}%`, "--d": `${-((i * 7) % 13) * 0.5}s`, "--s": `${0.6 + ((i * 5) % 7) * 0.12}` } as CSSProperties}
          />
        ))}
      </div>
      <Petals tone="haldi" count={12} />
    </>
  );
}

/**
 * 5 · Haldi — a turmeric courtyard like the family's Haldi pictures: carved
 * yellow walls, hanging marigold strings, mango leaves, turmeric roots, brass
 * bowls of haldi and a little Ganesha shrine. The bride's photo leads, then
 * Boo Boo with his two keepsake photos fanning out, his video and the card.
 */
export function HaldiSection() {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, ({ reduced, root }) => {
    const camera = () => sceneTimeline(root, {
      reduced,
      fx: "haldi",
      // marigold curtains parting from the centre
      clip: ["inset(0% 50% 0% 50%)", "inset(0% 0% 0% 0%)"],
      camFrom: 1.3,
      focus: [800, 880],
    });
    if (reduced) {
      camera();
      return;
    }
    const burst = (el: Element | null) => {
      const r = el?.getBoundingClientRect();
      if (r && r.width) fxBurst(r.left + r.width / 2, r.top + r.height / 2, 22, "haldi");
    };
    const done = flowScene(root, [
      [".cel-head", (el, tl) => {
        tl.fromTo(el.querySelector(".hal-shrine"), { autoAlpha: 0, scale: 0.6, y: 14 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.9, ease: "back.out(1.8)" }, 0);
        headIn(el, tl, true);
        drawIn(tl, el.querySelector(".hn-band"), 0.5, 1.2);
      }],
      [".cel-bride", (el, tl) => {
        tl.fromTo(el.querySelector(".ps"), { autoAlpha: 0, y: 70, scale: 0.88, rotation: -3 }, { autoAlpha: 1, y: 0, scale: 1, rotation: 0, duration: 1.3, ease: "back.out(1.3)" }, 0)
          .fromTo(el.querySelectorAll(".hal-mg"), { autoAlpha: 0, scale: 0, y: -30 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, stagger: { each: 0.05, from: "center" }, ease: "back.out(2.4)" }, 0.45)
          .fromTo(el.querySelector(".hal-leaves"), { autoAlpha: 0, scale: 0.4, transformOrigin: "50% 0%" }, { autoAlpha: 1, scale: 1, duration: 0.7, ease: "back.out(2)" }, 0.6)
          .fromTo(el.querySelectorAll(".cel-bride-cap > *"), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.15 }, 0.8)
          .call(() => burst(el.querySelector(".ps")), [], 0.9);
      }],
      [".hal-album", (el, tl) => {
        const son = el.querySelector(".hal-son");
        tl.fromTo(son, { autoAlpha: 0, y: 110, scale: 0.85 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.2, ease: "back.out(1.3)" }, 0)
          .fromTo(el.querySelector(".hal-son .pf-plate"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.8)
          // keepsake photos fan out from behind Boo Boo
          .fromTo(el.querySelectorAll(".hal-photo"),
            { autoAlpha: 0, y: () => (son?.getBoundingClientRect().height ?? 200) * 0.5, x: (i: number) => (i ? -60 : 60), scale: 0.45, rotation: (i: number) => (i ? -14 : 14) },
            { autoAlpha: 1, y: 0, x: 0, scale: 1, rotation: 0, duration: 1.2, stagger: 0.15, ease: "back.out(1.4)" }, 0.5)
          .call(() => burst(el.querySelector(".hal-photos")), [], 1.1);
      }],
      ...mediaReveals,
    ]);
    camera();
    return done;
  });

  return (
    <SceneShell
      id="haldi"
      sectionRef={ref}
      env="haldiMarigold"
      len={LEN}
      label={ui.sectionLabel.replace("{son}", wedding.sonName).replace("{event}", event.title)}
      shade="linear-gradient(180deg, rgb(255 246 214 / .55) 0%, rgb(255 246 214 / .3) 26%, rgb(255 240 200 / .12) 55%, rgb(122 31 43 / .2) 100%)"
    >
      <HaldiFx />
      <div className="cel cel--haldi cel-layer">
        <div className="cel-flow">
          <div className="cel-row cel-row--a">
            <header className="cel-head">
              <div className="hal-shrine" aria-hidden="true">
                <div className="hal-shrine-god" dangerouslySetInnerHTML={{ __html: ART.ganesha() }} />
              </div>
              <p className="cel-eyebrow eyebrow">{event.note.replace(/\.$/, "")}</p>
              <h2 className="cel-title font-script text-glow-cream">
                <Words text={ui.title.replace("{son}", wedding.sonName).replace("{eyebrow}", copy.haldi.eyebrow)} />
              </h2>
              <HennaBand color="#c2410c" />
              <p className="cel-msg font-display text-glow-cream">
                <Words text={copy.haldi.message} />
              </p>
            </header>
            <div className="cel-bride">
              <div className="cel-bride-frame">
                <MarigoldCrown />
                <PhotoSlot slot="haldiBride" tone="turmeric" showLabel={false} icon={<HaldiBowl />} />
                <span className="hal-sparkle hal-sparkle--a" aria-hidden="true" />
                <span className="hal-sparkle hal-sparkle--b" aria-hidden="true" />
                <span className="hal-sparkle hal-sparkle--c" aria-hidden="true" />
              </div>
              <div className="cel-bride-cap">
                <span className="cel-bride-kicker">{ui.brideKicker.replace("{son}", wedding.sonName)}</span>
                <span className="cel-bride-name font-script">
                  <span className="w"><span>{wedding.bride}</span></span>
                </span>
              </div>
            </div>
          </div>
          <div className="cel-row cel-row--b">
            <div className="cel-cast hal-album">
              <div className="hal-photos">
                {photos.map((p, i) => (
                  <figure key={p.src} className={`hal-photo hal-photo--${i ? "b" : "a"}`}>
                    <div className="hal-photo-in">
                      <span className="hal-tape" aria-hidden="true" />
                      <div className="hal-photo-img" style={{ aspectRatio: `${p.width} / ${p.height}` }}>
                        <Image src={p.src} alt={p.alt} fill sizes="(max-width: 899px) 42vw, 16vw" style={{ objectFit: "contain" }} />
                      </div>
                    </div>
                  </figure>
                ))}
              </div>
              <PortraitFrame character={characters.son} height="var(--pfh)" sizes="(max-width: 899px) 50vw, 22vw" className="hal-son" />
            </div>
            <InviteVideo video={media.haldiVideo} className="cel-video" tone="turmeric" />
            <EventBrushCard event={event} tone="haldi" className="cel-card" />
          </div>
        </div>
      </div>
    </SceneShell>
  );
}
