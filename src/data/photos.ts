import pics from "../../content/photos.json";
import type { Content } from "@/types/wedding";
import { stripMeta } from "./wedding";

/**
 * PHOTO SLOTS — the easy way to change pictures later (see /PHOTOS.md).
 * Data lives in content/site.json → photos (edited through /sampadak).
 *
 * Each slot points at a file under /public. If the file is missing, the slot
 * shows a pretty "photo coming soon" frame instead — nothing breaks.
 *
 * Any shape of photo works: it is shown whole (object-fit: contain) over a
 * soft blurred copy of itself, so nobody's head or hands are cut off.
 */
export type PhotoSlotId = keyof Content<typeof pics.photos>;

export type PhotoSlotData = {
  /** Path under /public. */
  src: string;
  /** Description for screen readers. */
  alt: string;
  /** Small caption under the frame. */
  label: string;
  /** Shown while the file is missing. */
  placeholder: string;
};

export const photos: Record<PhotoSlotId, PhotoSlotData> = stripMeta(pics.photos);
