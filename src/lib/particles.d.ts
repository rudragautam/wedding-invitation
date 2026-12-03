export type FxPreset = "dawn" | "petals" | "divine" | "mehndi" | "haldi" | "gold" | "mehndiNight" | "wedding" | "finale" | "none";
export interface FX {
  set(name: FxPreset): void;
  burst(x: number, y: number, n: number, name?: FxPreset): void;
  disable(): void;
  destroy(): void;
}
export function createFX(canvas: HTMLCanvasElement): FX;
