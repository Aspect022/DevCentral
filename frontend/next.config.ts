import type { NextConfig } from "next";

// Without a backend, everything still works and is saved in the browser.
const backend = process.env.BACKEND_URL;

const config: NextConfig = {
  output: process.env.VERCEL ? undefined : "standalone",
  rewrites: async () => (backend ? [{ source: "/api/:path*", destination: `${backend}/api/:path*` }] : []),
};

export default config;
