import type { MetadataRoute } from "next";
import { site } from "@/site.config";
import { getAllInsights, latestInsightDate } from "@/lib/insights";
import { absoluteUrl, servicePath } from "@/lib/site";

/**
 * The date each page's own content last changed. Update a date only when you
 * meaningfully change that page — never for every deploy.
 */
const pageUpdated = {
  "/": "2027-01-01",
  "/work-with-me": "2027-01-01",
  "/about": "2027-01-01",
  "/speaking-collaborations": "2026-11-22",
  "/contact": "2027-01-01",
  "/privacy": "2027-01-01",
};

export default function sitemap(): MetadataRoute.Sitemap {
  const published = getAllInsights().filter((i) => i.status === "published");
  const latest = latestInsightDate();

  const pages: [string, string][] = Object.entries(pageUpdated).map(([path, date]) =>
    // The homepage lists the newest articles, so publishing one changes it too.
    [path, path === "/" && latest && latest > date ? latest : date],
  );
  for (const s of site.services) pages.push([servicePath(s.slug), s.updated]);
  if (latest) pages.push(["/insights", latest]);
  for (const i of published) pages.push([`/insights/${i.slug}`, i.updated ?? i.date]);

  return pages.map(([path, lastModified]) => ({ url: absoluteUrl(path).replace(/\/$/, ""), lastModified }));
}
