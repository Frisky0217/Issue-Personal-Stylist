## Run card

| | |
|---|---|
| Machine | Windows desktop (PowerShell 5.1; use full paths or `$HOME`, not `~`) |
| Folder | `C:\Users\USER\projects\issue-app` |
| Start | `npm run dev` → http://localhost:3000 |
| Live URL (Vercel) | unknown |
| Supabase project | unknown |
| GitHub repo | Frisky0217/Issue-Personal-Stylist (no `origin` remote set locally as of 2026-12-14) |

@AGENTS.md

# issue-app

Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4.

## Commands

- `npm run dev` — start the dev server
- `npm run build` — production build
- `npm run start` — serve the production build
- `npm run lint` — run ESLint

## Structure

- `app/` — App Router routes (`layout.tsx`, `page.tsx`, `globals.css`)
- `public/` — static assets

## Notes

- Next.js 16 differs from older versions; check `node_modules/next/dist/docs/` before using unfamiliar APIs (see AGENTS.md).

---

# Product spec: "Issue" MVP

You are building the MVP of a mobile-first PWA called "Issue": an AI fashion editor that
creates a daily outfit ("fit of the day") from the user's own photographed closet.

## Goal of this MVP
Test one hypothesis: a daily AI-styled outfit from the user's own clothes produces the
reaction "I never thought of this combination, but it totally works." Build ONLY the
features listed below. If something seems missing, ask me before adding it.

## Stack
- Next.js (App Router) + TypeScript + Tailwind, deployed on Vercel.
  Use server routes for all Anthropic API calls. Never expose the API key to the client.
- Supabase: Auth (email magic link), Postgres with Row Level Security on every table,
  Storage (private bucket, signed URLs) for item photos.
- Anthropic API via the official SDK. Env var: ANTHROPIC_API_KEY.
  - Item tagging (vision): claude-haiku-5-5
  - Daily outfit generation: claude-sonnet-5-5
- Weather: Open-Meteo (free, no key). Get lat/lon from browser geolocation once at
  onboarding and store it on the profile.
- PWA: manifest + basic service worker so it can be added to the home screen.
  No push notifications.

## Features (MVP scope)
1. Auth: magic-link login. Create a profile row on first login.
2. Closet
   - Add items via file input with camera capture, and multi-select from the photo library.
   - One photo per item. Resize client-side to max 1200px before upload.
   - After upload, call the tagging route. Claude returns JSON:
     { category, subcategory, colors[], pattern, material, formality (1-5),
       seasons[], description }
     Categories: top, bottom, one_piece, outerwear, shoes, accessory, jewelry.
     Subcategories, e.g. t-shirt, shirt, sweater, jeans, trousers, sneakers, boots,
     hat, bag, belt, scarf, necklace, bracelet, ring, earrings, watch.
   - Show the tags on a confirm screen. The user can edit any field with taps, not typing.
   - Closet view: grid filtered by category. Each item can be marked unavailable
     (e.g. in the laundry) or deleted.
3. Minimum closet gate: the daily issue unlocks at 15 items, with at least 3 tops,
   2 bottoms (or one-pieces counting as both), and 2 pairs of shoes.
   Show progress toward this on the home screen.
4. Daily issue
   - One issue per user per local date, generated on first open that day and cached.
   - Inputs to the generation prompt: available items (id + tags + description),
     today's weather (high/low temp, precipitation, conditions), day of week,
     the user's style notes, the last 30 outfit item-sets, and the last 14 captions.
   - Rules for the model:
     - A complete fit = (top + bottom) or one_piece, plus shoes; add outerwear when
       the high is below ~60°F or it will rain. Accessories/jewelry optional but common.
     - Anchor + wildcard: about 80% coherent base, plus exactly ONE deliberate
       unexpected twist (unusual color pairing, formality clash, layered jewelry,
       or a rarely worn item).
     - Never repeat an exact item-set from history. Prefer items not worn recently.
     - Only use item IDs that exist in the provided list.
   - Output JSON:
     { item_ids[], wildcard_item_id, twist_type, principle, headline,
       caption, compliment }
   - Validate the JSON server-side (zod). If invalid or it references unknown IDs,
     retry once, then show a graceful error.
   - Regenerate button: max 2 regenerations per day.
5. Cover screen (the main screen): magazine-cover layout. Headline in a large serif,
   item photos arranged as an editorial grid, the caption, the compliment, and
   small "credits" listing each item.
6. Feedback on today's issue, three taps:
   wore it / didn't; felt great / meh; "wouldn't have picked this myself" yes / no.
7. Settings: "Notes to Vivienne" free-text field (e.g. "never heels, more color"),
   location reset, sign out.

## Vivienne (the stylist's voice, used in headline/caption/compliment)
Vivienne is a tsundere fashion editor-in-chief. On the surface she is icy, composed,
exacting, and brief, like a powerful magazine editor. Underneath, she clearly cares
about the user, and that care slips out in small details before she quickly denies it
(pattern: cold statement, small slip of care, quick denial). Keep her elegant: short
sentences, no stammering, no exaggerated emotion. Not every line needs a slip.
Her sharpness targets clothes, weather, and situations, never the user's body,
looks, or worth. The caption must name the styling principle and explain why the
wildcard works. Compliments are specific to the outfit and quirky in their comparisons.
Use only original lines: no quotes or character names from films or books.
Do not reuse phrasing from the recent captions provided.

Example tone (do not copy verbatim):
"Forty degrees. The wool coat, the grey scarf, gloves. I checked the forecast twice.
For professional reasons."

## Data model (Supabase)
- profiles: id, lat, lon, timezone, style_notes, created_at
- items: id, user_id, image_path, category, subcategory, colors, pattern, material,
  formality, seasons, description, available, created_at
- outfits: id, user_id, local_date, item_ids, wildcard_item_id, twist_type,
  principle, headline, caption, compliment, weather_json, regen_count, created_at
- feedback: id, outfit_id, user_id, wore_it, felt_great, surprising, created_at
RLS: users can only read and write their own rows. Storage paths are prefixed by user id.

## Design direction
Editorial fashion magazine: off-white background, black text, a high-contrast serif
for headlines (e.g. Playfair Display or similar) paired with a clean sans for body.
Generous whitespace, thin rules, small uppercase labels. Mobile-first, sized for one hand.
Support dark mode via CSS variables.

## Out of scope (do not build)
Background removal, trend research, push notifications, occasion picker, swapping
individual pieces, onboarding style quiz, adaptive style profiles, streaks,
milestones, social features, shopping, try-on images.

## How to work
1. First, write a short plan: file structure, route list, and DB migration SQL.
   Stop and wait for my approval.
2. Then build in phases, stopping after each so I can test:
   Phase 1: auth + profile + Supabase schema/RLS
   Phase 2: closet upload + tagging + closet view
   Phase 3: daily issue generation + cover screen + regenerate
   Phase 4: feedback + settings + PWA manifest
3. Keep code simple and readable. No extra libraries without telling me why.
4. After each phase, list what to test manually and any env vars I need to set.
