import type { NextConfig } from "next";

// The browser only ever talks to same-origin /v1/*; Vercel rewrites it to the Cloudflare Worker, so no API URL or key is in the bundle.
const API = process.env.CLEARING_API_ORIGIN ?? "http://localhost:8787";
const config: NextConfig = {
  transpilePackages: ["@clearing/schema", "@clearing/verifier", "@clearing/fixtures"],
  async rewrites() { return [{ source: "/v1/:path*", destination: `${API}/v1/:path*` }]; },
  async headers() {
    return [{ source: "/(.*)", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }, { key: "X-Frame-Options", value: "DENY" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ] }];
  },
  webpack(config) { config.resolve.fallback = { ...config.resolve.fallback, fs: false, path: false, os: false, child_process: false }; return config; },
};
export default config;
