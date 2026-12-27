# Changelog

Notable changes to ASCII Gaze. Format loosely follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); this project does not
cut tagged releases yet, so everything lands under **Unreleased**.

## Unreleased

### Added

- Image sources in the CLI and the web studio (PNG/JPG/WebP and other formats
  OpenCV/the browser can decode), rendered through the same ASCII engine as video.
- Text sources: `--text` / `.txt` files in the CLI and a Text tab (textarea +
  letter size) in the web studio, rendered as bold block letters.
- CLI PNG export (`python export.py out.png ...`), `--font-size`, and
  `--duration` for still-image/text MP4 clips.
- Web still exports: PNG/GIF/sprite are a single frame; MP4/WebM repeat the
  still into a 2-second clip.

### Fixed

- Removed the stray root `netlify.toml` (only `web/netlify.toml` is used) and the
  generated-global `LayoutProps` type that broke `pnpm typecheck` on a fresh
  checkout in CI (see `web/app/layout.tsx`).
