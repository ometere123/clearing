import type { NextConfig } from "next";

// The browser only ever talks to same-origin /v1/*; Vercel rewrites it to the Cloudflare Worker, so no API URL or key is in the bundle.
const API = process.env.CLEARING_API_ORIGIN ?? "http://localhost:8787";
const config: NextConfig = {
  transpilePackages: ["@clearing-stellar/sdk", "@clearing-stellar/baselines", "@clearing-stellar/schema", "@clearing-stellar/verifier", "@clearing/fixtures", "@clearing-stellar/soroban"],
  async rewrites() { return [{ source: "/v1/:path*", destination: `${API}/v1/:path*` }]; },
  async headers() {
    return [{ source: "/(.*)", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }, { key: "X-Frame-Options", value: "DENY" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ] }];
  },
  turbopack: {},
};
export default config;
