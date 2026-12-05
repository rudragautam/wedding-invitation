import raw from "../../content/invites.json";
import type { WeddingEvent } from "@/types/wedding";

/**
 * Guest links (content/invites.json, edited through /sampadak). Each link shows
 * the Wedding plus the optional events ticked for that guest group; the plain
 * address uses `home`.
 */
export type EventId = WeddingEvent["id"];
/** Events a link can switch off. The Wedding is always shown. */
export const OPTIONAL_EVENTS = ["mehndi", "haldi"] as const satisfies readonly EventId[];

type Toggles = { mehndi?: boolean; haldi?: boolean };
const pick = (t: Toggles): EventId[] => [...OPTIONAL_EVENTS.filter((id) => t[id] === true), "wedding"];

const SLUG = /^[a-z0-9][a-z0-9-]*$/;
/** Paths the site already uses: a guest link may not take one of these. */
const RESERVED = new Set(["sampadak", "admin", "api", "icon", "opengraph-image", "photos", "assets", "uploads", "_next"]);

export const homeInvite: EventId[] = pick(raw.home);

export const inviteLinks: { slug: string; events: EventId[] }[] = raw.links
  .map((l) => ({ slug: l.slug.trim().toLowerCase(), events: pick(l) }))
  .filter((l, i, all) => SLUG.test(l.slug) && !RESERVED.has(l.slug) && all.findIndex((x) => x.slug === l.slug) === i);

export const inviteFor = (slug: string): EventId[] | null => inviteLinks.find((l) => l.slug === slug)?.events ?? null;
