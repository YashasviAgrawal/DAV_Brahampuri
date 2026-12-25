import type { MetadataRoute } from "next";

const PAGES = ["", "/about", "/academics", "/admissions", "/admissions/fee-structure", "/facilities", "/gallery", "/news", "/faculty", "/faqs", "/feedback", "/contact", "/mandatory-disclosure"];

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const site = (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  return PAGES.map((p) => ({ url: `${site}${p}`, changeFrequency: "weekly", priority: p === "" ? 1 : 0.7 }));
}
