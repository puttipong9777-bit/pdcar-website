import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

const measurementIdPattern = /^G-[A-Z0-9]+$/;

// Worker vars win over a build-time inline. Next replaces
// `process.env.NEXT_PUBLIC_*` during `next build`, which would hide the
// wrangler value on Cloudflare if it were the only read.
export async function readGaMeasurementId() {
  const candidates: string[] = [];
  try {
    const { env } = await getCloudflareContext({ async: true });
    const fromWorker = (env as { NEXT_PUBLIC_GA_MEASUREMENT_ID?: unknown }).NEXT_PUBLIC_GA_MEASUREMENT_ID;
    if (typeof fromWorker === "string") candidates.push(fromWorker.trim());
  } catch {
    // `next dev` and `next start` have no Worker binding.
  }
  const fromProcess = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  if (fromProcess) candidates.push(fromProcess);
  return candidates.find((value) => measurementIdPattern.test(value)) ?? "";
}
