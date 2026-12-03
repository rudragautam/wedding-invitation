import { Phone } from "lucide-react";
import { telLink, waLink } from "@/data/wedding";
import "@/styles/contacts.css";
import ui from "@/../content/ui/thanks.json";

/** Replaces {name} placeholders in an editable string. */
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in v ? String(v[k]) : m));

/** "918017749625" → "+91 80177 49625" (Indian numbers); other numbers just get a "+". */
export function formatPhone(phone: string) {
  const d = phone.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) return `+91 ${d.slice(2, 7)} ${d.slice(7)}`;
  return `+${d}`;
}

/** Generic WhatsApp-style glyph: a round chat bubble with a handset inside. */
export function WaGlyph({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path
        d="M16 3.2A12.7 12.7 0 0 0 5.1 22.5L3.4 28.6l6.3-1.6A12.7 12.7 0 1 0 16 3.2Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M11.6 9.6c.4-.4 1-.4 1.3 0l1.6 2.3c.3.4.2.9-.1 1.2l-.9.9c.6 1.5 2 2.9 3.5 3.6l.9-.9c.3-.3.9-.4 1.2-.1l2.3 1.6c.4.3.4.9 0 1.3l-1 1.1c-.6.6-1.5.8-2.3.5-3.4-1.3-6.1-4-7.4-7.4-.3-.8-.1-1.7.5-2.3Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** One family contact: name, role, readable number, and big Call / WhatsApp buttons. */
export function ContactCard({ name, role, phone }: { name: string; role: string; phone: string }) {
  const pending = name.startsWith("[");
  const num = formatPhone(phone);
  return (
    <li className="cc-card parchment">
      <span className="cc-knot" aria-hidden="true" />
      <p className={`cc-name font-display ${pending ? "cc-pending" : ""}`}>{name}</p>
      <p className="cc-role">{role}</p>
      <p className="cc-num">
        <span className="sr-only">{ui.phoneScreenReader} </span>
        {num}
      </p>
      <div className="cc-btns">
        <a className="cc-btn cc-call" href={telLink(phone)} aria-label={fill(ui.callScreenReader, { name: pending ? role : name, number: num })}>
          <Phone className="h-[18px] w-[18px]" aria-hidden="true" /> {ui.callButton}
        </a>
        <a
          className="cc-btn cc-wa"
          href={waLink(phone)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={fill(ui.whatsappScreenReader, { name: pending ? role : name, number: num })}
        >
          <WaGlyph className="h-5 w-5" /> {ui.whatsappButton}
        </a>
      </div>
    </li>
  );
}
