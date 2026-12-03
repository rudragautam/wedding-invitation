export interface SceneLayers {
  sky: string; far: string; mid: string; near: string; front: string;
  extra?: Record<string, string>;
}
export type EnvName =
  | "palace" | "courtyard" | "terrace" | "temple" | "mehndiCourt" | "haldiRoom"
  | "velvet" | "mehndiEvent" | "haldiEvent" | "mandap" | "chamber"
  | "ghat" | "mehndiGarden" | "haldiCourt"
  | "haldiMarigold";
export const ART: {
  ENV: Record<EnvName, (night?: boolean) => SceneLayers>;
  DEFS: string;
  mandala(R: number, col?: string, cls?: string): string;
  paisley(x: number, y: number, s: number, rot: number, col?: string): string;
  diya(x: number, y: number, s?: number, glow?: boolean): string;
  ganesha(): string;
};
