# UNITE website

The React + Vite + Tailwind website for UNITE. It needs the API in [`../backend`](../backend/README.md) running on port 4000; the dev server passes every `/api` request to it. See the [main README](../README.md) for the full setup.

## Commands

```bash
npm install     # once
npm run dev     # website on http://localhost:5173
npm run build   # production files in dist/
npm run lint    # oxlint
```

## Where things are

- `src/pages/`: one file per screen (landing page, unions, claims, OD requests, flyers, leaderboard, review, admin). Claims, Review and Leaderboard each switch between union and solo with `?type=solo`. The landing page is shown only when signed out; `src/App.jsx` sends signed-in users to their home page.
- `src/components/`: landing-page sections; `src/components/app/` holds the parts shared by the signed-in screens
- `src/lib/`: small helpers (button styles, formatting, programme labels)
- `src/api.js`: the one function that talks to the API
- `src/data.js`: text and tables for the landing page
- `public/downloads/`: the documents offered on the landing page

## Phones

Signed-in screens use a top bar on laptops and a bottom tab bar on phones (under 768 px wide). When you change a screen, check it at 375 px wide:

- Nothing should scroll sideways. Rows of filter buttons scroll sideways on their own instead of wrapping (`no-scrollbar` in `src/index.css`).
- Dialogs use `Dialog` in `src/components/app/kit.jsx`, which stays within the screen even when the content holds a long word or name.
- Buttons and links should be at least about 40 px tall, or have a larger invisible tap area.
- Text fields show focus with their own border and ring. The global focus outline is in Tailwind's base layer, so `outline-none` on a field takes effect.
