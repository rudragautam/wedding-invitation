import site from "../../content/site.json";
import pics from "../../content/photos.json";
import type { Character, CharacterId, Content, Coordinates, WeddingEvent } from "@/types/wedding";

/**
 * Typed loader for content/site.json — the single source of truth for every
 * name, date and picture on the invitation (edited through /sampadak).
 *
 * Anything written in [square brackets] is a PLACEHOLDER — replace it in
 * content/site.json and the whole site updates. Nothing else on the site
 * invents names or dates. Keys starting with "_" are admin metadata and are
 * stripped here.
 */

export const PLACEHOLDER = /^\[.*\]$/;
export const isPlaceholder = (s: string | null | undefined) => !s || PLACEHOLDER.test(s.trim());

/** Deep copy of a content value without its admin metadata keys (`_help`, `_hidden`, …). */
export function stripMeta<T>(value: T): Content<T> {
  if (Array.isArray(value)) return value.map(stripMeta) as Content<T>;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([k]) => !k.startsWith("_"))
        .map(([k, v]) => [k, stripMeta(v)]),
    ) as Content<T>;
  }
  return value as Content<T>;
}

export type WeddingInfo = Content<typeof site.wedding>;
export const wedding: Readonly<WeddingInfo> = stripMeta(site.wedding);

export const copy = stripMeta(site.copy);

/** Which `wedding` field holds each portrait's name, so a name is edited in ONE place. */
const CHARACTER_NAME: Record<
  CharacterId,
  "brotherName" | "fatherName" | "motherName" | "sisterInLawName" | "bride" | "sonName"
> = {
  primaryMale: "brotherName",
  father: "fatherName",
  mother: "motherName",
  wife: "sisterInLawName",
  sister: "bride",
  son: "sonName",
};

const character = (id: CharacterId): Character => {
  const c = pics.characters[id];
  return { id, src: c.src, width: c.width, height: c.height, name: wedding[CHARACTER_NAME[id]], role: c.role, alt: c.alt };
};

/** The six locked portraits (see ASSET_MANIFEST.md). Pixel sizes are the real file sizes. */
export const characters: Record<CharacterId, Character> = {
  primaryMale: character("primaryMale"),
  father: character("father"),
  mother: character("mother"),
  wife: character("wife"),
  sister: character("sister"),
  son: character("son"),
};

export const events: WeddingEvent[] = site.events.map((e) => ({
  id: e.id as WeddingEvent["id"],
  title: e.title,
  dateTime: e.dateTime || null,
  dateLabel: e.dateLabel,
  timeLabel: e.timeLabel,
  venue: e.venue,
  city: e.city,
  address: e.address,
  directionsUrl: e.directionsUrl,
  mapQuery: e.mapQuery || null,
  // Ride-app links stay hidden until exact drop-off coordinates are set.
  coordinates: (e.coordinates as Coordinates | null) ?? null,
  note: e.note,
}));

export const weddingEvent = events.find((e) => e.id === "wedding")!;

/**
 * Family-supplied pictures and videos. Sizes are the real pixel sizes.
 * The hero pictures are shown whole (never cropped).
 */
/** A full picture. `navBar` = painted icon bar (fractions of the picture); set it to null when you swap in a real photo without one. */
export type ScenePic = {
  src: string; width: number; height: number; alt: string;
  navBar: { left: number; right: number; top: number; bottom: number } | null;
  navItems: readonly NavId[];
};
type RawScene = { src: string; width: number; height: number; alt: string; navBar: unknown; navItems: readonly string[] };
const scene = (p: RawScene): ScenePic => ({
  src: p.src, width: p.width, height: p.height, alt: p.alt,
  navBar: (p.navBar as ScenePic["navBar"]) ?? null,
  navItems: p.navItems as readonly NavId[],
});

const m = pics.media;
export const media = {
  /** `sonOverlay`: draw the Boo Boo cut-out over this picture (turn off when the picture is replaced). */
  heroMobile: { ...scene(m.heroMobile), sonOverlay: m.heroMobile.sonOverlay !== false },
  heroDesktop: scene(m.heroDesktop),
  familyGhat: scene(m.familyGhat),
  divineBlessings: scene(m.divineBlessings),
  familyInvite: scene(m.familyInvite),
  booBooPink: stripMeta(m.booBooPink),
  booBooCream: stripMeta(m.booBooCream),
  mehndiVideo: stripMeta(m.mehndiVideo),
  haldiVideo: stripMeta(m.haldiVideo),
};

/**
 * Phone / WhatsApp contacts. Format: digits only with country code, e.g. "918017749625".
 */
export const contactNumber: string = site.contactNumber;
const nameTokens: Record<string, string> = {
  parentCouple1: wedding.parentCouples[0] ?? "",
  parentCouple2: wedding.parentCouples[1] ?? "",
  brotherName: wedding.brotherName,
  sisterInLawName: wedding.sisterInLawName,
  bride: wedding.bride,
  groom: wedding.groom,
};
/** Contact names may use {tokens} (e.g. "{brotherName}") so a name edited once under `wedding` updates here too. */
export const contacts: readonly { name: string; role: string; phone: string }[] = stripMeta(site.contacts).map(
  (c: { name: string; role: string; phone: string }) => ({ ...c, name: c.name.replace(/\{(\w+)\}/g, (m, k: string) => nameTokens[k] ?? m) }),
);
/** WhatsApp number guests send their wedding photos to. */
export const photoShare: { phone: string; message: string } = stripMeta(site.photoShare);
export const telLink = (phone: string) => `tel:+${phone}`;
export const waLink = (phone: string, text?: string) =>
  `https://wa.me/${phone}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

/** Section ids used by the navigation bar (order = bar order). Labels come from content/site.json → nav. */
const NAV_IDS = ["blessings", "family", "mehndi", "haldi", "wedding", "schedule", "reach", "thanks"] as const;
export type NavId = (typeof NAV_IDS)[number];
export const navSections: readonly { id: NavId; label: string }[] = NAV_IDS.map((id) => ({ id, label: site.nav[id] }));
