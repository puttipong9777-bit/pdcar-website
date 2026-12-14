import assert from "node:assert/strict";
import { test } from "node:test";
import { loadTs } from "./helpers/load-ts.mjs";

const listing = loadTs("lib/listing-text.ts");
const active = "โทร 084-007-9122 หรือ 084 007 9122 และ 0840079122";

test("retired office numbers are removed in spaced, dashed, and compact forms", () => {
  const spaced = listing.stripRetiredOfficePhone("เบอร์ office : 034 252 092");
  const dashed = listing.stripRetiredOfficePhone("เบอร์ office: 034-252-092");
  const compact = listing.stripRetiredOfficePhone("office 034252092");
  const dotted = listing.stripRetiredOfficePhone("034.252.092");
  const wideSpacing = listing.stripRetiredOfficePhone("034  252  092");
  for (const value of [spaced, dashed, compact, dotted, wideSpacing]) assert.equal(value, "");
});

test("a retired office line is dropped without joining or deleting the lines around it", () => {
  const visible = listing.stripRetiredOfficePhone("Honda Civic FD 2010\n☎️เบอร์ office : 034 252 092\nสีขาว สภาพดี\nขายเงินสดเท่านั้น");
  assert.equal(visible, "Honda Civic FD 2010\nสีขาว สภาพดี\nขายเงินสดเท่านั้น");
});

test("an inline retired number is removed and the active shop phone stays", () => {
  const visible = listing.stripRetiredOfficePhone(`สีขาว ${active} หรือ 034-252-092`);
  assert.equal(visible, `สีขาว ${active}`);
  assert.match(visible, /084-007-9122/);
  assert.match(visible, /084 007 9122/);
  assert.match(visible, /0840079122/);
  assert.equal(/034/.test(visible), false);
  assert.equal(listing.stripRetiredOfficePhone("034-252-092 หรือ สีขาว"), "สีขาว");
});

test("a retired number inside a longer sentence keeps the surrounding words", () => {
  const visible = listing.stripRetiredOfficePhone("สภาพสวย เบอร์ office : 034252092 พร้อมโอน");
  assert.equal(visible, "สภาพสวย พร้อมโอน");
});

test("digits that only share a prefix with the retired number stay in place", () => {
  const visible = listing.stripRetiredOfficePhone("รหัสภายใน 0342520921 และเบอร์ 084-007-9122");
  assert.match(visible, /0342520921/);
  assert.match(visible, /084-007-9122/);
});
