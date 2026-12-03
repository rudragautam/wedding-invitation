"use client";
import { Car, Copy, Navigation, Share2 } from "lucide-react";
import { copy } from "@/data/wedding";
import { copyText, directionsLink, rideLinks, venueAddress } from "@/lib/navigation";
import type { WeddingEvent } from "@/types/wedding";
import ui from "@/../content/ui/reach.json";

/** Replaces {name} placeholders in an editable string. */
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in v ? String(v[k]) : m));

/**
 * Directions + cab buttons for one venue.
 * Without confirmed coordinates the cab buttons copy the venue address and then
 * open the cab site (the link itself does the opening, so pop-up blockers don't
 * interfere). Links have not been tested on a real phone yet.
 */
export function TravelLinks({
  event, title, onToast,
}: { event: WeddingEvent; title: string; onToast: (msg: string) => void }) {
  const dir = directionsLink(event);
  const rides = rideLinks(event);
  const address = venueAddress(event);
  const prefilled = rides.some((r) => r.prefilled);

  const copyAddress = async (msg: string) => {
    const ok = await copyText(address);
    onToast(ok ? msg : fill(ui.toastCopyFailed, { address }));
  };

  const share = async () => {
    const text = `${title}: ${address}`;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, ...(dir ? { url: dir } : {}) });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    const ok = await copyText(dir ? `${text}\n${dir}` : text);
    onToast(ok ? ui.toastShared : fill(ui.toastCopyFailed, { address }));
  };

  return (
    <div className="rc-links">
      {!dir && <p className="rc-note">{copy.travel.pendingMap}</p>}
      {dir && (
        <a className="rc-dir" href={dir} target="_blank" rel="noopener noreferrer">
          <Navigation aria-hidden="true" /> {ui.directionsButton}
          <span className="sr-only"> {fill(ui.directionsScreenReader, { venue: event.venue })}</span>
        </a>
      )}
      <div className="rc-rides">
        {rides.map((r) => (
          <a
            key={r.id}
            className={`rc-ride rc-ride-${r.id}`}
            href={r.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={r.prefilled ? undefined : () => void copyAddress(ui.toastCopiedForCab)}
          >
            <Car aria-hidden="true" /> {ui.rides[r.id] ?? r.label}
            <span className="sr-only">
              {" "}{r.prefilled ? ui.rideScreenReaderOpens : ui.rideScreenReaderCopies}
            </span>
          </a>
        ))}
      </div>
      <div className="rc-utils">
        <button type="button" className="rc-util" onClick={() => void copyAddress(ui.toastCopied)}>
          <Copy aria-hidden="true" /> {ui.copyAddressButton}
        </button>
        <button type="button" className="rc-util" onClick={() => void share()}>
          <Share2 aria-hidden="true" /> {ui.shareButton}
        </button>
      </div>
      {!prefilled && <p className="rc-note">{ui.cabNote}</p>}
    </div>
  );
}
