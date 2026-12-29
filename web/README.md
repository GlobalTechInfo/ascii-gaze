# ASCII Gaze Studio

[![Netlify Status](https://api.netlify.com/api/v1/badges/9d63d4e8-312e-4803-a96b-51fa33f465ea/deploy-status)](https://app.netlify.com/projects/ascii-gaze/deploys)

Client-side Next.js web studio for ASCII Gaze. Upload a video (or use the bundled sample), an image, or text, tune ASCII rendering (defaults: 180 columns, 30 fps), preview live, and export as GIF, MP4, WebM, PNG, or a sprite sheet. All processing runs in the browser; your video, image or text never leaves the page.

**Drop a clip, an image, or some text [ascii-gaze.surge.sh](https://ascii-gaze.surge.sh) Mirror Link : [Netlify](https://ascii-gaze.netlify.app)**

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- `gifenc` for GIF export
- `mediabunny` (WebCodecs) for MP4 export
- `MediaRecorder` for WebM export
- Vitest for unit tests, Playwright for E2E smoke

## Sources

One render engine, three source types (`lib/source.ts`):

- **Video** — MP4/WebM/MOV via a `<video>` element (the bundled sample auto-loads).
- **Image** — PNG/JPG/WebP/… loaded as a still frame.
- **Text** — typed or `.txt`-file text rendered as bold block letters on a canvas
  (`lib/text-render.ts`), then sampled like any image.

Exports for stills: PNG and GIF are a single frame, sprite sheet is one tile, and
MP4/WebM repeat the still into a 2-second clip at the selected FPS
(`lib/pipeline.ts` `frameCountFor`). The transport/scrub bar only applies to video.

## Run

```bash
cd web
pnpm install
pnpm dev
```

Open http://localhost:3000.

## Checks

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e   # requires: pnpm exec playwright install chromium
```

`pnpm check` runs lint, typecheck, test, and build.

## Local production preview

The build is a static export (`output: "export"` in `next.config.ts`):

```bash
pnpm build    # writes out/
pnpm start    # zero-dependency static server (tsx preview.ts), PORT=3000 by default
```

## Deploy

Both platforms receive the same static `out/` build — no server code and no functions.
Platform config (`vercel.json` / `netlify.toml`) adds the same security headers (CSP,
`nosniff`, referrer/permissions policy, HSTS) and immutable caching for `/_next/static/*`;
`preview.ts` mirrors them locally so `pnpm start` exercises the shipped policy.

### Production origin & SEO (one-time setup)

Set **`NEXT_PUBLIC_SITE_URL`** in the hosting project's environment variables to the
production origin (e.g. `https://your-domain.example`, no trailing slash) **before the
first production build**. It drives `metadataBase`, canonical/OG/Twitter URLs,
`robots.txt` and `sitemap.xml` (`lib/site.ts`). On Vercel, the production domain is
picked up automatically when the env var is unset. Already covered without extra config:

- Title/description/keywords, Open Graph + Twitter cards with a 1200×630 `og.png`,
  canonical URL, robots directives — `app/layout.tsx`
- `robots.txt`, `sitemap.xml`, `manifest.webmanifest` (PWA icons), favicons, theme color
- JSON-LD: `WebSite` + `WebApplication` (`app/layout.tsx`), `FAQPage` generated from the
  same FAQ rows the page renders (`app/page.tsx` ← `components/Docs.tsx`)
- Semantic landing structure: sticky header/nav, hero, studio, features, how-it-works,
  format comparison table, docs/FAQ, footer; skip-link, labelled sections, reduced-motion
  and print styles

Still to do in the hosting/Search Console accounts (cannot be coded in-repo): verify the
domain in Google Search Console, submit `sitemap.xml`, and optionally add analytics —
deliberately none is bundled, keeping the privacy promise ("no uploads") literal.

### Vercel

1. New project → point at this repo.
2. Set **Root Directory** to `web`.
3. Deploy — `web/vercel.json` pins the framework (Next.js) and the pnpm
   install/build commands, so nothing else to configure.

### Netlify

1. New site → point at this repo.
2. Set **Build base directory** to `web` (then `web/netlify.toml` is picked up).
3. Build command `pnpm install --frozen-lockfile && pnpm build`, publish directory `out` are defined in `netlify.toml`. Node version and pnpm are read from `package.json`.

## Caveats (by design — all processing is client-side)

The deployed site has no backend: every visitor's video, image or text is decoded, rendered,
and encoded in their own browser, and never uploaded anywhere. Know the limits:

- **Images & text are stills.** PNG/GIF export one frame, sprite sheets one tile, and
  MP4/WebM repeat the still for 2 seconds. Text is rendered with the browser's system
  sans font, so glyph shapes vary slightly by platform.

- **Video codec support.** A visitor's video must use a codec their browser can decode
  (typically MP4/H.264, WebM, MOV). Anything else shows a clear decode error in the UI.
- **Which export needs what.** MP4 export needs WebCodecs + an H.264 encoder (mainly
  desktop Chrome/Edge). WebM export needs `MediaRecorder`. GIF, PNG, and sprite export work
  in any modern browser. Unsupported formats show a friendly error instead of a broken button.
- **Long / large videos.** Exports are capped at 1200 frames. At the 180-column / 30 fps
  defaults, very long or large videos take a while (heavier on phones) — that's CPU time in
  the visitor's browser, not a server limit. Lower the column count or FPS for big clips.
