import { defineConfig } from "@playwright/test";

const origin = "http://127.0.0.1:3000";

export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  expect: { timeout: 8000 },
  use: { baseURL: origin, channel: "msedge", viewport: { width: 390, height: 844 } },
  webServer: {
    command: "node scripts/web.mjs dev --hostname 127.0.0.1 --port 3000",
    url: origin,
    reuseExistingServer: false,
    timeout: 120000,
    env: {
      JIAYOU_APP_ORIGIN: origin,
      // Use a separate Next dev directory without the historical draft rewrites.
      JIAYOU_G1_E2E: "1",
      JIAYOU_TEST_MAGIC_LINK: "0",
      JIAYOU_ENABLE_GOOGLE_OAUTH: "0",
      NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:55321",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.JIAYOU_G1_LOCAL_PUBLISHABLE_KEY ?? "",
      JIAYOU_LOCAL_SUPABASE_ADMIN_KEY: process.env.JIAYOU_G1_LOCAL_ADMIN_KEY ?? "",
    },
  },
});
