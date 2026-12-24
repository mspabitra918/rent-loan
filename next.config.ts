import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
const backendUrl = (process.env.BACKEND_URL || "http://localhost:4000").replace(/\/$/, "");

const META_SCRIPT = "https://connect.facebook.net";
const META_BEACON = "https://www.facebook.com";
const TURNSTILE = "https://challenges.cloudflare.com";

/**
 * 'unsafe-inline' for scripts is needed because Next.js writes inline
 * bootstrap scripts into prerendered pages. Third-party hosts are listed only
 * for public pages; the admin panel allows none.
 */
function csp({ thirdParties }: { thirdParties: boolean }) {
  const extra = (...hosts: string[]) => (thirdParties ? hosts : []);
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      ...(isDev ? ["'unsafe-eval'"] : []),
      ...extra(META_SCRIPT, TURNSTILE),
    ],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", ...extra(META_BEACON)],
    "font-src": ["'self'"],
    "connect-src": [
      "'self'",
      ...(isDev ? ["ws:"] : []),
      ...extra(META_BEACON, META_SCRIPT, TURNSTILE),
    ],
    "frame-src": thirdParties ? [TURNSTILE] : ["'none'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };
  return Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(" ")}`)
    .join("; ");
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Stops Next.js looking for lockfiles in folders above this one.
  turbopack: { root: __dirname },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp({ thirdParties: true }) },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        // Listed second so its policy replaces the public one.
        source: "/admin/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp({ thirdParties: false }) },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
    ];
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${backendUrl}/api/:path*` }];
  },
};

export default nextConfig;
