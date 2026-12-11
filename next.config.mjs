/** @type {import('next').NextConfig} */
const backend = process.env.BACKEND_URL || "http://localhost:4000";

export default {
  output: "standalone",
  poweredByHeader: false,
  // The browser only ever talks to this origin; /api is proxied to the Express server.
  // That keeps the session cookie first-party and removes the need for CORS.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${backend}/api/:path*` }];
  },
  experimental: { proxyTimeout: 120_000 },
};
