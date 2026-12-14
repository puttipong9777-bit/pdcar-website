import assert from "node:assert/strict";
import { test } from "node:test";
import { loadTs } from "./helpers/load-ts.mjs";

function page(lookup) {
  return loadTs("app/cars/[identifier]/page.tsx", {
    "@/lib/vehicle-data": { getPublicVehicle: async () => lookup },
    "@/components/business-visit-info": {},
    "@/components/meta-view-content": {},
    "@/components/vehicle-detail-gallery": {},
  });
}
const vehicle = {
  carId: "PD0016", slug: "pd0016", status: "available", brand: "HONDA",
  model: "CIVIC", year: 2010, title: "HONDA CIVIC FD 2010", salePrice: 198000,
  coverImageUrl: "https://www.pdcarcenter.com/media/vehicle-images/test-cover",
  photos: [], featured: false, updatedAt: "2026-01-01"
};
const presentation = loadTs("lib/vehicle-presentation.ts");

test("car Twitter preview uses the same vehicle facts and cover as Open Graph", async () => {
  const metadata = await page({ status: "found", vehicle }).generateMetadata({ params: Promise.resolve({ identifier: "pd0016" }) });
  assert.equal(metadata.twitter.title, presentation.vehicleSeoTitle(vehicle));
  assert.equal(metadata.title.absolute, metadata.twitter.title);
  assert.equal(metadata.twitter.description, metadata.openGraph.description);
  assert(metadata.twitter.description.includes("ฮอนด้า"));
  assert(metadata.twitter.description.includes("นครปฐม"));
  assert.equal(metadata.twitter.card, "summary_large_image");
  assert.deepEqual(metadata.twitter.images, metadata.openGraph.images);
  assert.equal(metadata.alternates.canonical, "/cars/pd0016");
});
test("car without a cover does not inherit unrelated shop imagery", async () => {
  const metadata = await page({ status: "found", vehicle: { ...vehicle, coverImageUrl: undefined, status: "reserved" } }).generateMetadata({ params: Promise.resolve({ identifier: "pd0016" }) });
  assert.equal(metadata.twitter.card, "summary");
  assert.deepEqual(metadata.twitter.images, []);
  assert(metadata.twitter.description.includes("ติดจอง"));
  assert(metadata.twitter.title.includes("(ติดจอง)"));
});
test("missing and unavailable vehicles retain their existing metadata behavior", async () => {
  const args = { params: Promise.resolve({ identifier: "missing" }) };
  const missing = await page({ status: "not_found" }).generateMetadata(args);
  assert.equal(missing.twitter, undefined);
  assert.equal(missing.robots.index, false);
  assert.equal(missing.title.absolute, "ไม่พบหน้าที่ต้องการ");
  const unavailable = await page({ status: "unavailable" }).generateMetadata(args);
  assert.equal(unavailable.robots.index, false);
  assert.equal(unavailable.twitter, undefined);
});

test("a removed public car id is noindex and still ends in notFound", async () => {
  const source = page({ status: "not_found", vehicles: [] });
  const metadata = await source.generateMetadata({ params: Promise.resolve({ identifier: "pd0007" }) });
  assert.equal(metadata.robots.index, false);
  assert.equal(metadata.robots.follow, true);
  assert.equal(metadata.title.absolute, "รถคันนี้ขายแล้ว PD0007");
  assert.match(metadata.description, /084-007-9122/);
  assert.match(metadata.description, /@pdcar/);
  assert.equal(/034/.test(metadata.description), false);
  const navigation = { notFound() { throw new Error("not_found"); } };
  const rendering = loadTs("app/cars/[identifier]/page.tsx", {
    "@/lib/vehicle-data": {
      getPublicVehicle: async () => ({ status: "not_found", vehicles: [] }),
      VehicleDataUnavailableError: class VehicleDataUnavailableError extends Error {
        constructor(message) { super(message); this.name = "VehicleDataUnavailableError"; }
      }
    },
    "next/navigation": navigation
  });
  await assert.rejects(() => rendering.default({ params: Promise.resolve({ identifier: "pd0007" }) }), /not_found/);
  await assert.rejects(() => rendering.default({ params: Promise.resolve({ identifier: "not-a-car" }) }), /not_found/);
});
