import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";
import { loadTs } from "./helpers/load-ts.mjs";

test("measurement id prefers the worker var and rejects anything that is not a GA4 id", async () => {
  const preferred = loadTs("lib/google-analytics.ts", {
    "@opennextjs/cloudflare": {
      getCloudflareContext: async () => ({ env: { NEXT_PUBLIC_GA_MEASUREMENT_ID: "G-WORKER123" } })
    }
  }, { process: { env: { NEXT_PUBLIC_GA_MEASUREMENT_ID: "G-PROCESS99" } } });
  assert.equal(await preferred.readGaMeasurementId(), "G-WORKER123");

  const fallback = loadTs("lib/google-analytics.ts", {
    "@opennextjs/cloudflare": {
      getCloudflareContext: async () => ({ env: { NEXT_PUBLIC_GA_MEASUREMENT_ID: "javascript:alert(1)" } })
    }
  }, { process: { env: { NEXT_PUBLIC_GA_MEASUREMENT_ID: "G-X5LVSEFQVV" } } });
  assert.equal(await fallback.readGaMeasurementId(), "G-X5LVSEFQVV");

  const missing = loadTs("lib/google-analytics.ts", {
    "@opennextjs/cloudflare": { getCloudflareContext: async () => { throw new Error("no worker"); } }
  }, { process: { env: {} } });
  assert.equal(await missing.readGaMeasurementId(), "");
});

test("GA4 stays behind the production host gate and is configured for the web stream", () => {
  const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
  assert.match(layout, /const gaMeasurementId = trackVisits \? await readGaMeasurementId\(\) : ""/);
  assert.match(layout, /\{trackVisits && gaMeasurementId \? <GoogleAnalytics measurementId=\{gaMeasurementId\} \/> : null\}/);
  const parsed = ts.parseConfigFileTextToJson("wrangler.jsonc", readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8"));
  assert.equal(parsed.error, undefined);
  assert.equal(parsed.config.vars.NEXT_PUBLIC_GA_MEASUREMENT_ID, "G-X5LVSEFQVV");
  assert.equal(parsed.config.previews.vars.NEXT_PUBLIC_GA_MEASUREMENT_ID, undefined);
  assert.equal(parsed.config.previews.vars.SITE_ENV, "preview");
  assert.match(readFileSync(new URL("../.env.example", import.meta.url), "utf8"), /NEXT_PUBLIC_GA_MEASUREMENT_ID=G-X5LVSEFQVV/);
  assert.doesNotMatch(layout, /034-252-092/);
});
