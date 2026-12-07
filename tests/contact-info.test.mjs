import assert from "node:assert/strict";
import { after, test } from "node:test";
import { loadTs } from "./helpers/load-ts.mjs";

const original = process.env.NEXT_PUBLIC_LINE_URL;
const contact = loadTs("lib/contact-info.ts");

after(() => {
  if (original === undefined) delete process.env.NEXT_PUBLIC_LINE_URL; else process.env.NEXT_PUBLIC_LINE_URL = original;
});

test("verified LINE OA fallback opens the public profile without a message payload", () => {
  delete process.env.NEXT_PUBLIC_LINE_URL;
  assert.equal(contact.getPublicLineUrl(), "https://line.me/R/ti/p/%40pdcar");
  assert.equal(contact.publicLineOaId, "@pdcar");
  assert.equal(new URL(contact.getPublicLineUrl()).search, "");
});

test("vehicle appointment opens the shop chat with editable Thai text and the listing link", () => {
  const vehicle = { brand: "MG", model: "ZS", variant: "D & X+", year: 2020, title: "รถแนะนำ", carId: "PD0029", status: "available" };
  const vehicleUrl = "https://www.pdcarcenter.com/cars/" + encodeURIComponent("เอ็มจี-zs");
  const link = new URL(contact.getVehicleAppointmentUrl(vehicle, vehicleUrl));
  assert.equal(link.origin + link.pathname, "https://line.me/R/oaMessage/%40pdcar/");
  assert.deepEqual(decodeURIComponent(link.search.slice(1)).split("\n"), [
    "สวัสดี สนใจนัดดูรถคันนี้", "รุ่น MG ZS D & X+ 2020", "รหัสรถ PD0029", vehicleUrl
  ]);
  const reserved = contact.getVehicleAppointmentUrl({ ...vehicle, model: "", status: "reserved" }, vehicleUrl);
  assert.match(decodeURIComponent(new URL(reserved).search), /ติดจอง.*\nรุ่น รถแนะนำ/);
});

test("only an explicit HTTPS destination overrides the verified fallback", () => {
  process.env.NEXT_PUBLIC_LINE_URL = "https://lin.ee/verified";
  assert.equal(contact.getPublicLineUrl(), "https://lin.ee/verified");
  process.env.NEXT_PUBLIC_LINE_URL = "javascript:alert(1)";
  assert.equal(contact.getPublicLineUrl(), contact.defaultPublicLineUrl);
});
