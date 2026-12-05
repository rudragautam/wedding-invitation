/**
 * Pre-drawn decorations in public/art/. Each was exported from the inline SVG
 * it replaces: one <image> instead of hundreds of shapes keeps the page light
 * and scrolling smooth on phones, while the surrounding <svg> (its class,
 * viewBox, CSS and animations) stays exactly as before.
 *
 * The box is the file's own viewBox in the parent <svg>'s units. It can be
 * larger than the parent viewBox, because some art spills past its frame
 * (e.g. tassels hanging below), which the parent shows with overflow: visible.
 */
const ART_FILES = {
  "marigold-spray": [-2, -2, 92, 92], // schedule card corners, viewBox 0 0 90 90
  toran: [-36, -26, 1272, 116], // wedding screens, viewBox 0 0 1200 90
  "finale-garland": [-34, -22, 1268, 114], // thank-you screen, viewBox 0 0 1200 80
  "card-top": [-10, -6, 119, 90], // invitation card top half, viewBox 0 0 100 83.33
  "card-bottom": [-9, 0, 205, 88], // invitation card bottom half, viewBox 0 0 100 83.33
  "strands-left": [-6, -9, 66, 467], // thank-you screen, viewBox 0 0 60 440
  "strands-right": [0, -9, 66, 467],
  "lights-1": [-24, -22, 1248, 116], // family screen string lights (wire + dim bulbs), viewBox 0 0 1200 90
  "lights-2": [-17, -26, 1229, 128], // lit bulbs, set a
  "lights-3": [-12, -26, 1229, 128], // lit bulbs, set b
  mandala: [0, 0, 1000, 1000], // blessings screen, viewBox 0 0 1000 1000
} as const satisfies Record<string, readonly [number, number, number, number]>;

export type ArtName = keyof typeof ART_FILES;

export function ArtFile({ name }: { name: ArtName }) {
  const [x, y, width, height] = ART_FILES[name];
  return <image href={`/art/${name}.svg`} x={x} y={y} width={width} height={height} />;
}
