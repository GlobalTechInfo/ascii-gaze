import type { MetadataRoute } from "next";

// Required so the route prerenders to a static file under `output: "export"`.
export const dynamic = "force-static";
import { siteConfig } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url ?? "";
  return [
    {
      url: `${base}/`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
