# Functionality update

## Files
- `index.html`, `js/main.js`, `js/map.js` — updated (your Location Guide legend and label edits in map.js are preserved)
- `css/tailwind.css` — NEW compiled stylesheet (24 KB) replacing the Tailwind CDN script (~300 KB)
- `assets/og-image.jpg` — NEW social preview, rendered from the map
- `tailwind.config.js`, `src/input.css`, `package.json` — build setup
- REMOVED: `js/chart.js` and the Chart.js CDN (nothing on the page used them). `js/canvas.js` was never loaded; don't ship it.

## Do these by hand
1. **Contact form:** the form action still contains your real email address. Activate a FormSubmit alias (their dashboard gives you a random-looking ID) and put `https://formsubmit.co/<alias>` in the `<form id="contactForm" action="...">`. The AJAX upgrade works with either.
2. **Social preview:** in `index.html` replace `YOUR-DOMAIN` in the `og:image` URL once you know the live address.
3. **After adding new Tailwind classes** run `npm install` once, then `npm run build:css` (or `npm run watch:css` while editing).

## Behaviour
- Contact form sends in place (status message, button disabled while sending); falls back to a normal POST without JS.
- Scrolls are real dialogs: focus moves in, Esc closes, focus returns to what opened it. Mission modal traps focus and makes the page behind it inert. Project cards work with Enter/Space.
- Deep links: `#projects`, `#awards`, ... open that scroll; Back/Forward close/reopen; `#classic` opens Classic view.
- Classic view (header button / drawer): all sections on one page, map stopped. Remembered in localStorage.
- Map: idle at ~12 fps while a scroll is open; paused in Classic view; auto quality drop (DPR 1, fewer extras) if frame rate stays under ~33 fps; scroll opens ~0.3 s into the camera flight; intro plays once per tab session, waits for fonts, any click/key skips it.
- New `ShinobiMap` methods: `setIdle(bool)`, `pause()`, `resume()`, `jumpTo(id)`, `skipIntro()`, `setQuality('auto'|'high'|'low')`, `getStats()`.
- Head: description, theme-color, favicon, Open Graph / Twitter tags. `h-dvh` fixes the mobile viewport height. Hint text mentions zoom.
