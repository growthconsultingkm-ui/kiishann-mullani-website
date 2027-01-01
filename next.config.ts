import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";
import { PHASE_PRODUCTION_SERVER } from "next/constants";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const SITE = "https://kmgrowth.in";

/** Addresses from the previous website. */
const oldAddresses = [
  ["/index.html", "/"],
  ["/about.html", "/about"],
  ["/offerings.html", "/work-with-me"],
  ["/challenges.html", "/work-with-me"],
  ["/connect.html", "/contact"],
];

// The host may reach the app directly or through a proxy that rewrites Host.
const isWww = [
  [{ type: "host" as const, value: "www\\.kmgrowth\\.in" }],
  [{ type: "header" as const, key: "x-forwarded-host", value: "www\\.kmgrowth\\.in" }],
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Pages only change with a release, so don't save served copies to disk (see below).
  experimental: { isrFlushToDisk: false },
  // GoDaddy Node.js Hosting serves private previews from *.airoapp.ai in dev mode.
  allowedDevOrigins: ["**.airoapp.ai"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      // www first, straight to the final address, so old links never take two steps.
      ...isWww.flatMap((has) => [
        ...oldAddresses.map(([source, path]) => ({ source, has, destination: `${SITE}${path}`, permanent: true })),
        { source: "/:path*", has, destination: `${SITE}/:path*`, permanent: true },
      ]),
      ...oldAddresses.map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

/**
 * Start every release with a fresh page cache.
 * Next.js saves served pages in .next/server/route-cache and prefers them to newly
 * built ones. The folder isn't tied to a build, so if the host copies a new release
 * over the old one, old pages keep being served. It only holds copies of build output.
 */
export default function config(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_SERVER) {
    fs.rmSync(path.join(process.cwd(), ".next", "server", "route-cache"), { recursive: true, force: true });
  }
  return nextConfig;
}
