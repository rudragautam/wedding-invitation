# content/ — every editable word and picture on the site

The editor (`/sampadak`) edits the JSON files in this folder. The site imports them at build time.

- Log in with the fixed username and password (only a hash of the password is in `src/app/api/admin/_auth.ts`).
- On this computer (`npm run dev`): a save writes the file here and shows up on refresh.
- On the live site: a save becomes one commit to GitHub (using `GITHUB_TOKEN`, an environment variable on Vercel), and Vercel publishes it in about 2 minutes. Online uploads are limited to about 4 MB (big photos are shrunk in the browser first; upload big videos from the computer).

## Files

- `site.json` — core facts and shared copy:
  - wedding names, parents, contacts and phone numbers
  - events, with date, time, venue, address and directions link
  - portraits, scene pictures, videos and photo slots
  - nav labels and the shared `copy` text
- `ui/<section>.json` — the fixed text of one section (headings, button labels, small lines).
  - One file per group of components.
  - Only the component that owns the file imports it.

## JSON conventions (the admin panel relies on these)

Every file is one top-level object. Keys starting with `_` are **metadata**. The admin never shows them as editable fields.

| key | where | meaning |
|---|---|---|
| `_title` | top level | Section name shown in the admin, e.g. `"Mehndi"`. |
| `_section` | top level | Page anchor id for "Preview this section" (`/#mehndi`). |
| `_order` | top level | Number used to sort files in the admin (site order: hero 10, blessings 20, family 30, mehndi 40, haldi 50, wedding 60, bride 70, schedule 80, reach 90, thanks 100, nav 5, general 1). |
| `_help` | any object | Map from a key in the same object to a plain-English note on where it appears, e.g. `{"title": "Big heading at the top of the Mehndi screen"}`. |
| `_hidden` | any object | Array of keys the admin must not show (technical values: ids, `navBar`, `navItems`, ISO `dateTime` if a label exists, etc.). |
| `_type` | any object | Map from key to a special editor: `"textarea"`, `"phone"` (digits with country code), `"url"`, `"latlng"` (value is `{"lat":n,"lng":n}` or `null`), `"datetime"` (ISO with +05:30 offset), `"image"`, `"video"`. |

Implicit rules:
- An object with a `src` ending in `.jpg`, `.jpeg`, `.png`, `.webp` or `.avif` is an **image**. The admin shows a thumbnail and a "Change picture" upload.
  - On upload it sets `src`, plus `width` and `height` when the object has them.
  - It also sets `navBar` to `null` when that key exists.
- An object with a `src` ending in `.mp4` or `.webm` is a **video**, with the same treatment.
- A string longer than 70 characters gets a textarea.
- Arrays of strings and arrays of objects can be edited, added to and removed from.

Uploaded files go to `public/uploads/`. Background images are NOT part of the content, on purpose.
