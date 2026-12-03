import type { WeddingEvent } from "@/types/wedding";

/**
 * Travel helpers for the "How to Reach" section.
 *
 * None of these links have been checked on a real phone yet — open each one on
 * Android and iPhone before the invitation is shared.
 */

/**
 * The text guests paste into a cab app: exactly what the family gave us, nothing
 * added — the event's `address`, or venue + city when no address is set.
 */
export function venueAddress(e: WeddingEvent): string {
  return e.address?.trim() || [e.venue, e.city].filter(Boolean).join(", ");
}

/**
 * Google Maps directions. A custom `directionsUrl` (set in the admin) wins.
 * Otherwise "Maps URLs" (api=1): with confirmed coordinates it routes to that
 * exact point; else it routes to the text query, which Google resolves to its
 * best match for the venue name.
 */
export function directionsLink(e: WeddingEvent): string | null {
  const custom = e.directionsUrl?.trim();
  if (custom) return custom;
  const dest = e.coordinates ? `${e.coordinates.lat},${e.coordinates.lng}` : e.mapQuery;
  if (!dest) return null;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`;
}

export interface RideLink {
  id: "uber" | "ola";
  label: string;
  href: string;
  /**
   * true  → the link carries the drop-off point (needs confirmed coordinates).
   * false → it only opens the cab site; the venue address is copied first so
   *         the guest can paste it as the drop location.
   */
  prefilled: boolean;
}

/** "Book Uber" / "Book Ola" buttons for one venue. */
export function rideLinks(e: WeddingEvent): RideLink[] {
  const c = e.coordinates;
  const name = encodeURIComponent(e.venue);
  if (c) {
    return [
      {
        id: "uber",
        label: "Book Uber",
        // Uber universal link format (documented by Uber); falls back to m.uber.com in a browser.
        href: `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[latitude]=${c.lat}&dropoff[longitude]=${c.lng}&dropoff[nickname]=${name}`,
        prefilled: true,
      },
      {
        id: "ola",
        label: "Book Ola",
        // Ola web booking with drop parameters — commonly used, not officially documented.
        href: `https://book.olacabs.com/?drop_lat=${c.lat}&drop_lng=${c.lng}&drop_name=${name}`,
        prefilled: true,
      },
    ];
  }
  return [
    { id: "uber", label: "Book Uber", href: "https://m.uber.com/", prefilled: false },
    { id: "ola", label: "Book Ola", href: "https://book.olacabs.com/", prefilled: false },
  ];
}

/** Copy text to the clipboard; falls back to a hidden textarea for older / non-secure browsers. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the legacy path */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

/** Short, timezone-independent date from an ISO string's own wall-clock date, e.g. "Thu, 10 Dec". */
export function shortDate(iso: string | null): string | null {
  const m = iso?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(Date.UTC(y, mo - 1, d)).getUTCDay()];
  const mon = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][mo - 1];
  return `${wd}, ${d} ${mon}`;
}
