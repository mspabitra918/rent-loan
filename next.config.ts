import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
const backendUrl = (process.env.BACKEND_URL || "http://localhost:4000").replace(/\/$/, "");
// The browser calls this address directly when it is set, so the CSP must allow it.
const publicApiUrl = process.env.NEXT_PUBLIC_API_URL;

const META_SCRIPT = "https://connect.facebook.net";
const META_BEACON = "https://www.facebook.com";
const TURNSTILE = "https://challenges.cloudflare.com";

/**
 * 'unsafe-inline' for scripts is needed because Next.js writes inline
 * bootstrap scripts into prerendered pages.
 */
const csp = Object.entries({
  "default-src": ["'self'"],
  "script-src": [
    "'self'",
    "'unsafe-inline'",
    ...(isDev ? ["'unsafe-eval'"] : []),
    META_SCRIPT,
    TURNSTILE,
  ],
  "style-src": ["'self'", "'unsafe-inline'"],
  "img-src": ["'self'", "data:", META_BEACON],
  "font-src": ["'self'"],
  "connect-src": [
    "'self'",
    ...(isDev ? ["ws:"] : []),
    ...(publicApiUrl ? [new URL(publicApiUrl).origin] : []),
    META_BEACON,
    META_SCRIPT,
    TURNSTILE,
  ],
  "frame-src": [TURNSTILE],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'none'"],
})
  .map(([name, values]) => `${name} ${values.join(" ")}`)
  .join("; ");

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
          { key: "Content-Security-Policy", value: csp },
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
    ];
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${backendUrl}/api/:path*` }];
  },
};

export default nextConfig;
