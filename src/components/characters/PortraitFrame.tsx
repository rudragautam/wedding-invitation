import Image from "next/image";
import type { CSSProperties } from "react";
import type { Character } from "@/types/wedding";
import { isPlaceholder } from "@/data/wedding";

/**
 * Ornate gold jharokha-style frame for one of the six locked images.
 *
 * Image rules (handoff): the picture box has the image's own aspect ratio and
 * uses object-fit: contain, so nothing is cropped — no heads, hands or feet.
 * The arch is a crest ABOVE the picture, never a mask over it.
 *
 * Motion: entrance (driven by the section), a gentle float and a passing glint
 * of light. This is a subtle image effect only — the people are static images
 * and are not animated (no blinking, gestures or lip movement).
 */
export function PortraitFrame({
  character,
  height,
  sizes = "(max-width: 768px) 60vw, 28vw",
  floatDelay = 0,
  showPlate = true,
  className = "",
  preload = false,
}: {
  character: Character;
  /** CSS length for the picture height, e.g. "min(44svh, 60vw)". */
  height: string;
  sizes?: string;
  floatDelay?: number;
  showPlate?: boolean;
  className?: string;
  preload?: boolean;
}) {
  const style = {
    "--h": height,
    "--ar": `${character.width} / ${character.height}`,
    "--fd": `${-floatDelay}s`,
    "--gd": `${1 + floatDelay * 1.7}s`,
  } as CSSProperties;
  const ph = isPlaceholder(character.name);

  return (
    <figure className={`pf portrait ${className}`} style={style} data-id={character.id}>
      <div className="pf-float flex flex-col items-center">
        <Crest />
        <div className="pf-frame">
          {(["tl", "tr", "bl", "br"] as const).map((c) => (
            <Corner key={c} pos={c} />
          ))}
          <div className="pf-img">
            <Image
              src={character.src}
              alt={character.alt}
              fill
              sizes={sizes}
              preload={preload}
              style={{ objectFit: "contain" }}
            />
            <span className="pf-glint" aria-hidden="true" />
          </div>
        </div>
      </div>
      {showPlate && (
        <figcaption className="pf-plate">
          {character.name ? (
            <>
              <div className={`pf-name ${ph ? "pf-ph" : ""}`}>{character.name}</div>
              <div className="pf-role">{character.role}</div>
            </>
          ) : (
            <div className="pf-name">{character.role}</div>
          )}
        </figcaption>
      )}
    </figure>
  );
}

function Crest() {
  return (
    <svg className="pf-crest" viewBox="0 0 240 70" aria-hidden="true">
      {/* cusped (multifoil) arch crest */}
      <path
        d="M4 70V58Q20 58 28 46Q40 50 50 38Q64 42 72 28Q90 30 98 16Q112 18 120 4Q128 18 142 16Q150 30 168 28Q176 42 190 38Q200 50 212 46Q220 58 236 58V70Z"
        fill="url(#gGold)"
        stroke="#8a6a22"
        strokeWidth="1"
      />
      <path
        d="M22 70V64Q34 63 40 54Q50 57 58 47Q70 50 77 38Q92 40 99 28Q111 30 120 18Q129 30 141 28Q148 40 163 38Q170 50 182 47Q190 57 200 54Q206 63 218 64V70Z"
        fill="#5a1a2c"
      />
      <circle cx="120" cy="44" r="9" fill="url(#gGold)" />
      <circle cx="120" cy="44" r="4" fill="#a43a35" />
      <circle cx="120" cy="4" r="3.5" fill="url(#gGold)" />
    </svg>
  );
}

function Corner({ pos }: { pos: "tl" | "tr" | "bl" | "br" }) {
  const t: Record<typeof pos, string> = {
    tl: "left:-5px;top:-5px",
    tr: "right:-5px;top:-5px;transform:scaleX(-1)",
    bl: "left:-5px;bottom:-5px;transform:scaleY(-1)",
    br: "right:-5px;bottom:-5px;transform:scale(-1,-1)",
  };
  const style = Object.fromEntries(
    t[pos].split(";").map((d) => {
      const [k, v] = d.split(":");
      return [k, v];
    }),
  ) as CSSProperties;
  return (
    <svg className="pf-corner" viewBox="0 0 22 22" style={style} aria-hidden="true">
      <path d="M2 20V8Q2 2 8 2H20Q12 4 9 9Q4 12 2 20Z" fill="#f3d98c" stroke="#8a6a22" strokeWidth=".8" />
      <circle cx="7" cy="7" r="2.2" fill="#a43a35" stroke="#f8e6a8" strokeWidth=".8" />
    </svg>
  );
}
