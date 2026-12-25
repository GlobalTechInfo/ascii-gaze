# ASCII Gaze Studio

Client-side Next.js web studio for ASCII Gaze. Upload a video (or use the bundled sample), tune ASCII rendering (defaults: 180 columns, 30 fps), preview live, and export as GIF, MP4, WebM, PNG, or a sprite sheet. All processing runs in the browser; the video never leaves the page.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- `gifenc` for GIF export
- `mediabunny` (WebCodecs) for MP4 export
- `MediaRecorder` for WebM export
- Vitest for unit tests, Playwright for E2E smoke

## Run

```bash
cd web
pnpm install
pnpm dev
```

Open http://localhost:3000.

## Checks

```bash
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

Both platforms receive the same static `out/` build — no server code, no functions, no environment variables, no special headers.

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

The deployed site has no backend: every visitor's video is decoded, rendered, and encoded in
their own browser, and never uploaded anywhere. Know the limits:

- **Video codec support.** A visitor's video must use a codec their browser can decode
  (typically MP4/H.264, WebM, MOV). Anything else shows a clear decode error in the UI.
- **Which export needs what.** MP4 export needs WebCodecs + an H.264 encoder (mainly
  desktop Chrome/Edge). WebM export needs `MediaRecorder`. GIF, PNG, and sprite export work
  in any modern browser. Unsupported formats show a friendly error instead of a broken button.
- **Long / large videos.** Exports are capped at 1200 frames. At the 180-column / 30 fps
  defaults, very long or large videos take a while (heavier on phones) — that's CPU time in
  the visitor's browser, not a server limit. Lower the column count or FPS for big clips.
