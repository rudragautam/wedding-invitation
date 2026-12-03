export type CharacterId = "primaryMale" | "father" | "mother" | "wife" | "sister" | "son";

export interface Character {
  id: CharacterId;
  /** Path under /public. These six files are locked: never edit, crop or replace them. */
  src: string;
  width: number;
  height: number;
  /** Visible name. Text in [square brackets] is a placeholder still to be confirmed. */
  name: string;
  /** Relationship label shown on the frame's nameplate. */
  role: string;
  alt: string;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface WeddingEvent {
  id: "mehndi" | "haldi" | "wedding";
  title: string;
  /** ISO date-time with offset, or null while still a placeholder. */
  dateTime: string | null;
  dateLabel: string;
  timeLabel: string;
  venue: string;
  city: string;
  /** Full address line (what guests paste into a cab app). Falls back to venue + city when empty. */
  address: string;
  /** Optional custom Google Maps link. "" = build it from coordinates / mapQuery. */
  directionsUrl: string;
  /** Free-text query for Google Maps search. null hides the map link. */
  mapQuery: string | null;
  /** Exact drop-off point. Ride-app links stay hidden until this is set. */
  coordinates: Coordinates | null;
  note: string;
}

/**
 * The shape of a content/*.json value with its admin metadata keys
 * (`_title`, `_help`, `_hidden`, `_type`, …) removed, recursively.
 */
export type Content<T> = T extends readonly (infer U)[]
  ? Content<U>[]
  : T extends object
    ? { [K in keyof T as K extends `_${string}` ? never : K]: Content<T[K]> }
    : T;
