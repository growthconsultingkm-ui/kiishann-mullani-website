import type { NextConfig } from "next";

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

export default nextConfig;
