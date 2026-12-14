import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadTs } from "./helpers/load-ts.mjs";

const identifier = loadTs("lib/vehicle-identifier.ts");
const link = { __esModule: true, default: ({ children, ...props }) => React.createElement("a", props, children) };
const image = { __esModule: true, default: ({ alt, src }) => React.createElement("img", { alt, src }) };
const notice = loadTs("components/missing-vehicle.tsx", { "next/link": link, "next/image": image });
const suggestion = {
  carId: "PD0099", slug: "pd0099", heading: "ฮอนด้า ซิตี้ 2021 มือสอง", status: "available",
  priceLabel: "฿389,000", coverImageUrl: "https://www.pdcarcenter.com/media/vehicle-images/cover"
};

test("public car ids are the pd plus digits form and nothing else", () => {
  for (const value of ["pd0007", "PD0018", "pd0028", " pd0016 ", "PD10000"]) {
    assert.equal(identifier.isPublicVehicleIdentifier(value), true, value);
  }
  for (const value of ["", "pd", "pd007", "pd0000000", "pd-0007", "pdhonda1", "not-a-car", "เอ็มจี-zs", "pd-synthetic-error"]) {
    assert.equal(identifier.isPublicVehicleIdentifier(value), false, value);
  }
  assert.equal(identifier.displayVehicleIdentifier(" pd0007 "), "PD0007");
});

test("a removed car id explains the sale and offers stock plus contact actions", () => {
  const markup = renderToStaticMarkup(React.createElement(notice.MissingVehicle, {
    identifier: "pd0007", suggestions: [suggestion], lineUrl: "https://line.me/R/ti/p/%40pdcar", inventoryReady: true
  }));
  assert.match(markup, /รถคันนี้ขายแล้ว/);
  assert.match(markup, /ปิดการขายแล้ว/);
  assert.match(markup, /PD0007/);
  assert.match(markup, /23\/2 หมู่ 13 ต\.โพรงมะเดื่อ อ\.เมืองนครปฐม/);
  assert.match(markup, /href="\/cars"/);
  assert.match(markup, /tel:0840079122/);
  assert.match(markup, /084-007-9122/);
  assert.match(markup, /LINE @pdcar/);
  assert.match(markup, /data-analytics="phone_click"/);
  assert.match(markup, /data-analytics="line_click"/);
  assert.match(markup, /data-analytics-placement="inline"/);
  assert.match(markup, /data-analytics-placement="sticky_bar"/);
  assert.match(markup, /href="\/cars\/pd0099"/);
  assert.match(markup, /ฮอนด้า ซิตี้ 2021 มือสอง/);
  assert.equal(markup.includes("ไม่พบหน้าที่ต้องการ"), false);
  assert.equal(/034/.test(markup), false);
});

test("a random car slug stays a plain 404 without the sold explanation or stock", () => {
  const markup = renderToStaticMarkup(React.createElement(notice.MissingVehicle, {
    identifier: "not-a-car", suggestions: [suggestion], lineUrl: "https://line.me/R/ti/p/%40pdcar", inventoryReady: true
  }));
  assert.match(markup, /ไม่พบหน้าที่ต้องการ/);
  assert.match(markup, /href="\/cars"/);
  assert.equal(markup.includes("รถคันนี้ขายแล้ว"), false);
  assert.equal(markup.includes("PD0099"), false);
  assert.equal(markup.includes("tel:"), false);
});

test("sold metadata is noindex and names the car id", async () => {
  const boundary = loadTs("app/cars/[identifier]/not-found.tsx", {
    "@/lib/vehicle-data": { getPublicVehicles: async () => ({ vehicles: [], source: "supabase" }) }
  });
  const sold = await boundary.generateMetadata({ params: Promise.resolve({ identifier: "pd0018" }) });
  const random = await boundary.generateMetadata({ params: Promise.resolve({ identifier: "hello" }) });
  assert.equal(sold.robots.index, false);
  assert.equal(sold.robots.follow, true);
  assert.equal(sold.title.absolute, "รถคันนี้ขายแล้ว PD0018");
  assert.equal(random.title.absolute, "ไม่พบหน้าที่ต้องการ");
  assert.equal(random.robots.index, false);
});
