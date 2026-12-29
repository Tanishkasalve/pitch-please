import { defineConfig } from "@playwright/test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
export default defineConfig({
  testDir: "tests",
  timeout: 75000,
  workers: 1,
  use: { baseURL: "http://127.0.0.1:3171", launchOptions: { executablePath: process.env.CHROME_PATH } },
  webServer: {
    command: "node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3171",
    port: 3171,
    env: {
      PITCH_DATA_DIR: mkdtempSync(join(tmpdir(), "pitch-test-")),
      SARVAM_API_KEY: "",
      TURSO_DATABASE_URL: "",
      TURSO_AUTH_TOKEN: "",
      PITCH_SECURE_COOKIE: "false",
    },
  },
});
