import { ART } from "@/lib/art";

/** Shared SVG gradients/patterns (gGold, gVelvet …) used by every drawn scene and frame. Rendered once. */
export function ArtDefs() {
  return <div aria-hidden="true" dangerouslySetInnerHTML={{ __html: ART.DEFS }} />;
}
