# How to change photos

## 1. Photo slots (easiest: just drop in a file)

Put a photo into `site/public/photos/` with **exactly** this name:

| File name           | Where it shows                                  |
|---------------------|-------------------------------------------------|
| `couple.jpg`        | Wedding invitation: Ankita & Ankit               |
| `groom.jpg`         | Bride section: Ankit's frame                     |
| `mehndi-bride.jpg`  | Mehndi: Ankita getting mehndi on her hands       |
| `haldi-bride.jpg`   | Haldi: Ankita at her Haldi                       |

- Any size or shape works. The whole photo is shown and nobody gets cut off.
- If a file is missing, a "photo coming soon" frame shows instead.
- Then rebuild and restart: `npm run build`, then `npm run start`.
- Captions and descriptions are in `src/data/photos.ts`.

## 2. Big scene pictures (cartoon → real photo)

These live in `site/public/assets/media/`. Their sizes are listed in `src/data/wedding.ts` under `media`.

To swap one for a real photo:
1. Copy the new photo into `public/assets/media/`.
2. In `src/data/wedding.ts` → `media`, change:
   - `src` to the new file;
   - `width` and `height` to its real pixel size;
   - `alt` to a short description.
3. Set `navBar: null`. Real photos don't have the painted icon bar, and the common bottom bar is always shown anyway.

| Key in `media`    | Scene                                       |
|-------------------|---------------------------------------------|
| `heroMobile`      | First screen, phones                        |
| `heroDesktop`     | First screen, computers                     |
| `divineBlessings` | Blessings                                   |
| `familyInvite`    | Family Invite (Mom & Dad)                   |
| `familyGhat`      | Thank You                                   |
| `booBooPink`      | Haldi: Boo Boo photo                        |
| `booBooCream`     | Haldi: Boo Boo photo                        |
| `mehndiVideo`     | Mehndi: invite video (mp4)                  |
| `haldiVideo`      | Haldi: invite video (mp4)                   |

## 3. Portraits (father, mother, brother, sister-in-law, bride, son)

These are in `public/assets/characters/` and listed in `src/data/wedding.ts` under `characters`. You can either:
- replace the png with the same file name, or
- change the file name and size there.

Names come from the `wedding` object at the top of the same file.

## 4. Phone / WhatsApp numbers

These are in `src/data/wedding.ts`:
- `contactNumber`: the number used everywhere for now (`918017749625`). Write it as digits only, starting with the country code.
- `contacts`: the list shown on the Thank You page, with one `phone` per person. Change any of them to give that person their own number.
- `photoShare`: the WhatsApp number guests send their photos to, and the message that is typed in for them.

## Note on scene pictures

The painted icon bar was cut off the bottom of the scene pictures. The site uses these copies:
- `family-hero-mobile-nobar.jpg`
- `family-hero-desktop-nobar.jpg`
- `divine-blessings-nobar.jpg`
- `family-invite-nobar.jpg`
- `family-ghat-nobar.jpg`

The original files are unchanged.
