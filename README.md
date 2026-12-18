# I love you, Cupcake — you made my year

A mobile-first, single-page love letter / yearbook site from **Sunshine** to **Cupcake**.  
Plain static HTML, CSS, and vanilla JS — no build step, no dependencies, ready for GitHub Pages.

## What's inside

- **Hero** — “I love you, Cupcake. You made my year.” with a floating photo wall.
- **01 · The good part** — a scrolling wall of good photos and a warm intro.
- **02 · A year in chapters** — seven sticky, scroll-driven chapters (good mornings, cooking, dressing up, airport runs, long calls, being silly, still us) with real chat quotes.
- **Dark interlude** — “I’m not done loving you / still choosing you.”
- **03 · How to love you better** — an interactive photo frame with four “how-to” steps.
- **04 · The receipts** — real chat stats and a WhatsApp-style chat mockup built from actual messages.
- **05 · The hard parts** — six honest apology cards, all from Sunshine’s own messages.
- **06 · Look at us again** — a full-bleed photo with interactive mood filters and an amount slider.
- **07 · The photo dump** — all **69** supplied photos in a horizontal rail (arrows, swipe, or scroll).
- **08 · The letter** — the closing letter, including the gentle, honest paragraph about attraction and fear, and the “not giving up yet” ending.
- **Footer** — quick links, privacy note, and giant “Sunshine & Cupcake” wordmark.

Also included: mobile menu with focus trap / Escape / scrim close, reduced-motion support, keyboard-accessible controls, descriptive alt text, and no-JS fallbacks where practical.

## Preview locally

From this folder:

```powershell
python -m http.server 8088
```

Then open <http://localhost:8088/>. (Opening `index.html` directly with `file://` mostly works too, but a local server matches production and lets the photo rail load reliably.)

## Deploy to GitHub Pages

The site files live at the **root of this folder** (`index.html`, `styles.css`, `main.js`, `photo-data.js`, `assets/`, `.nojekyll`, `.github/workflows/deploy.yml`).

1. Create a new repository on GitHub.
2. Push the **contents of this folder** to the repository's `main` branch:

   ```powershell
   cd made-my-year
   git init -b main
   git add .
   git commit -m "A year of us, for Cupcake"
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```

3. In the repository on GitHub, go to **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
4. The included workflow (`.github/workflows/deploy.yml`) runs on every push to `main`, uploads this folder as the site artifact, and deploys it.
5. Your site will be at `https://<your-username>.github.io/<repo-name>/` (or `https://<your-username>.github.io/` if you name the repo `<your-username>.github.io`).

You can also re-run the workflow from the **Actions** tab (`workflow_dispatch` is enabled).

### Alternative: deploy without Actions

Push to `main`, then choose **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`**. `.nojekyll` is already present so GitHub serves the files as-is. The Actions workflow is the recommended path.

### If the workflow fails at “Configure Pages”

That almost always means Pages hasn't been switched to **GitHub Actions** in **Settings → Pages** yet. Set it, then re-run the job from the **Actions** tab.

## A note on privacy

This page contains real chat quotes and personal photos.

- The page asks search engines not to index it (`<meta name="robots" content="noindex, nofollow, noarchive">` plus `robots.txt`), **but that is not a password**.
- GitHub Pages sites are reachable by anyone who has the URL. Treat the URL as public, even if the repository is private (GitHub Pages is served publicly on typical plans).
- If you want actual access control, put the same static folder behind a service that supports it — for example **Cloudflare Pages + Cloudflare Access**, or **Netlify** with password protection / visitor auth. Everything here is plain static files, so it moves as-is.

There are no external requests: fonts, favicon, photos, CSS, and JS are all stored locally under `assets/`.

## Project structure

```text
made-my-year/
├─ index.html                  Page markup + all copy and chat quotes
├─ styles.css                  Complete stylesheet (mobile-first + desktop ≥1040px)
├─ main.js                     Menu, scroll chapters, rituals, filters, counters, dump rail
├─ photo-data.js               window.PHOTO_DATA — 69 photos (id, dimensions, alt text)
├─ assets/
│  ├─ favicon.svg
│  ├─ fonts/                   4 local woff2 files (Inter Tight + Instrument Serif, SIL OFL)
│  └─ photos/
│     ├─ photo-01.webp … photo-69.webp      Full-size display photos
│     └─ photo-01-sm.webp … photo-69-sm.webp  Rail/thumbnail versions
├─ robots.txt
├─ .nojekyll
├─ .github/workflows/deploy.yml
└─ README.md
```

## Editing notes

- **Text, quotes, letter** — edit `index.html`. Quotes are clearly marked in each section; the letter is inside `<article class="paper">`.
- **Colours, spacing, animation, breakpoints** — edit `styles.css`. The single desktop breakpoint is `@media (min-width: 1040px)`; the rest is mobile-first.
- **Interactions** — `main.js`, organized per feature with comments. Reduced-motion users get static content and instant menu closing.
- **Photos** — to swap a photo, replace the matching `.webp` files and update its entry in `photo-data.js` (dimensions and alt text). The dump rail renders directly from `PHOTO_DATA` in numeric order. The full-size images are cropped with CSS `object-fit: cover`; for the key art directed spots, update `object-position` or swap the `<img>` source in `index.html`.
- **Stats** — the four numbers live in `index.html` (`data-count` and visible fallback text) and in `main.js` (`RITUAL_META` holds the ritual tag/count microcopy).

## Credits

- Built for Cupcake, by Sunshine.
- Typefaces: **Inter Tight** and **Instrument Serif** (SIL Open Font License), self-hosted.
- All chat excerpts are from the supplied WhatsApp export; all photos are the supplied 69 images. Light typographic cleanup only (curly quotes / spacing); wording is kept as written.
