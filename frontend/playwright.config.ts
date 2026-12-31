import { defineConfig } from "@playwright/test";

/** Tests a running site: npm run build && npm start, or docker compose up. */
export default defineConfig({
  testDir: "e2e",
  use: { baseURL: process.env.WEB_URL ?? "http://localhost:3000", channel: process.env.CHANNEL, trace: "retain-on-failure" },
});
