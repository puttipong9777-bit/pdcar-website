import assert from "node:assert/strict";
import { test } from "node:test";
import { loadTs } from "./helpers/load-ts.mjs";

const presentation = loadTs("lib/vehicle-presentation.ts");
const vehicle = (fields = {}) => ({
  carId: "PD0018", slug: "pd0018", status: "reserved", brand: "Toyota", model: "Fortuner", year: 2019,
  title: "Toyota Fortuner 2.4 2019", description: "ข้อความขายยาวมาก ".repeat(100), salePrice: 819000, mileage: 120000,
  featured: false, photos: [], updatedAt: "2026-01-01", ...fields
});

test("vehicle metadata uses Thai facts and does not repeat the raw listing", () => {
  const description = presentation.vehicleMetaDescription(vehicle());
  assert(description.length <= 320);
  assert(description.includes("ปี 2019"));
  assert(description.includes("ติดจอง"));
  assert(description.includes("819,000"));
  assert(description.includes("120,000"));
  assert(description.includes("084-007-9122"));
  assert(!description.includes("ข้อความขายยาวมาก"));
});

test("known showroom cars follow the Thai title and heading template", () => {
  const civic = vehicle({
    carId: "PD0016", brand: "HONDA", model: "CIVIC", year: 2010, status: "available",
    title: "HONDA CIVIC FD 2010", salePrice: 179000, mileage: 215903,
    fuelType: "เบนซิน", transmission: "อัตโนมัติ", color: "ขาว",
    description: "Honda Civic FD 1.8E (A/T) 2010\nขายเงินสดเท่านั้น"
  });
  const revo = vehicle({
    carId: "PD0001", brand: "TOYOTA", model: "Hilux Revo", year: 2018, status: "available",
    title: "TOYOTA Hilux Revo 2.4E 4ประตู prerunner 2018", salePrice: 488000, mileage: 64000,
    fuelType: "ดีเซล", transmission: "อัตโนมัติ", color: "ขาว"
  });
  const dmax = vehicle({
    carId: "PD0020", brand: "ISUZU", model: "D-MAX", variant: "1.9S spacecab", year: 2021, status: "available",
    title: "ISUZU D-MAX 1.9S spacecab 2021", salePrice: 389000, mileage: 65911,
    fuelType: "ดีเซล", transmission: "ธรรมดา"
  });
  assert.equal(presentation.vehicleSeoTitle(civic), "ฮอนด้า ซีวิค FD 1.8E 2010 179,000 บาท รถมือสอง นครปฐม");
  assert.equal(presentation.vehiclePublicHeading(civic), "ฮอนด้า ซีวิค FD 2010 มือสอง");
  assert.match(presentation.vehicleMetaDescription(civic), /ขายเงินสดเท่านั้น/);
  assert.match(presentation.vehicleMetaDescription(civic), /รถมือสอง นครปฐม/);
  assert.equal(/ผ่อน|งวด|ดาวน์/.test(presentation.vehicleMetaDescription(civic)), false);
  assert.equal(presentation.vehicleSeoTitle(revo), "โตโยต้า ไฮลักซ์ รีโว่ 2.4E 4 ประตู 2018 488,000 บาท รถมือสอง นครปฐม");
  assert.equal(presentation.vehiclePublicHeading(revo), "โตโยต้า ไฮลักซ์ รีโว่ 2.4E 4 ประตู 2018 มือสอง");
  assert.match(presentation.vehicleMetaDescription(revo), /พรีรันเนอร์/);
  assert.match(presentation.vehicleMetaDescription(revo), /รถมือสอง นครปฐม/);
  const civicIntro = presentation.vehicleIntro(civic, 18);
  assert.match(civicIntro, /รถมือสอง นครปฐม/);
  assert.match(civicIntro, /215,903/);
  assert.match(civicIntro, /ขายเงินสดเท่านั้น/);
  assert.equal(/ผ่อน|งวด|ดาวน์/.test(civicIntro), false);
  const bare = vehicle({ year: 2019, salePrice: undefined, mileage: undefined, fuelType: undefined, transmission: undefined, color: undefined, description: undefined });
  const bareIntro = presentation.vehicleIntro(bare, 0);
  assert.match(bareIntro, /ปี 2019/);
  assert.match(bareIntro, /รถมือสอง นครปฐม/);
  assert.equal(/กม\.|เกียร์|เครื่อง|สี|ราคา|ผ่อน/.test(bareIntro), false);
  assert.equal(presentation.vehicleSeoTitle(dmax), "อีซูซุ ดีแมคซ์ 1.9S สเปซแค็บ 2021 389,000 บาท รถมือสอง นครปฐม");
  assert.equal(presentation.vehiclePublicHeading(dmax), "อีซูซุ ดีแมคซ์ 1.9S สเปซแค็บ 2021 มือสอง");
  assert.equal(presentation.vehicleSchemaModel(dmax), "D-MAX 1.9S spacecab");
});

test("listing text drops repeated benefits, hashtags, and a retired office phone line", () => {
  const visible = presentation.visibleListingDescription("#TOYOTA #รถมือสอง\nฟรีโปรแกรม Car Spa ทำความสะอาดและฆ่าเชื้อโรค\n☎️เบอร์ office : 034 252 092\nสีขาว สภาพดี\nโทร 084-007-9122");
  assert.equal(/034/.test(visible), false);
  assert.match(visible, /สีขาว สภาพดี/);
  assert.match(visible, /084-007-9122/);
  assert.equal(/Car Spa/.test(visible), false);
  assert.equal(visible.includes("#"), false);
});

test("in-stock suggestions prefer available cars and keep the published order", () => {
  const inventory = [
    vehicle({ carId: "R", status: "reserved" }),
    vehicle({ carId: "A", status: "available" }),
    vehicle({ carId: "B", status: "available" })
  ];
  assert.deepEqual(presentation.inStockSuggestions(inventory).map((item) => item.carId), ["A", "B", "R"]);
  assert.deepEqual(presentation.inStockSuggestions(inventory, 2).map((item) => item.carId), ["A", "B"]);
});

test("related vehicles prefer same-brand available stock without mutating input", () => {
  const inventory = [
    vehicle(),
    vehicle({ carId: "A", brand: "Honda", status: "available" }),
    vehicle({ carId: "B", brand: "Toyota", status: "reserved" }),
    vehicle({ carId: "C", brand: "Toyota", status: "available" })
  ];
  const before = inventory.map((item) => item.carId).join(",");
  assert.deepEqual(presentation.relatedVehicles(inventory[0], inventory).map((item) => item.carId), ["C", "B", "A"]);
  assert.equal(inventory.map((item) => item.carId).join(","), before);
});
