/**
 * Single source of truth for site identity, SEO and discovery metadata.
 *
 * `url` comes from NEXT_PUBLIC_SITE_URL at build time (set it in the Vercel /
 * Netlify project settings to the production origin, e.g.
 * "https://your-domain.example"). Vercel's deployment URLs are picked up
 * automatically. Without it, metadata uses relative URLs and sitemap/robots
 * stay local-only — correct for `pnpm dev`/preview, not for indexing.
 */
const vercelProductionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : undefined;

export const siteConfig = {
  name: "ASCII Gaze",
  shortName: "ASCII Gaze",
  title: "ASCII Gaze — Turn Video into ASCII Art Online, Free & Private",
  titleShort: "ASCII Gaze — ASCII video studio",
  description:
    "Free online ASCII video converter. Turn any video into ASCII art in your browser and export GIF, MP4, WebM, PNG or a sprite sheet. No uploads, no sign-up — rendering is 100% client-side.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? vercelProductionUrl)?.replace(/\/$/, ""),
  repoUrl: "https://github.com/GlobalTechInfo/ascii-gaze",
  locale: "en_US",
  themeColor: "#09090b",
  keywords: [
    "ascii video converter",
    "video to ascii",
    "ascii art generator",
    "convert video to gif ascii",
    "ascii animation",
    "text video",
    "online ascii converter",
    "free ascii video tool",
    "browser video to ascii",
  ],
} as const;

export type SiteConfig = typeof siteConfig;
