import assert from "node:assert/strict";
import { test } from "node:test";
import { loadTs } from "./helpers/load-ts.mjs";

const { brandKey, catalogBrands, isExplicitCashOnly, catalogQuery, filterCatalog, getCatalogPhotos, parseCatalogQuery, defaultCatalogFilters } = loadTs("lib/vehicle-catalog.ts");
const makeVehicle = (fields) => Object.freeze({ carId: "TEST", slug: "test", status: "available", brand: "Toyota", model: "Yaris", title: "Toyota Yaris", year: 2020, photos: [], featured: false, updatedAt: "2026-01-01", ...fields });
const vehicles = Object.freeze([
  makeVehicle({ carId: "A", salePrice: 500000, year: 2023, featured: true }),
  makeVehicle({ carId: "B", salePrice: 300000, brand: "Honda", title: "Honda City", status: "reserved", year: 2021 }),
  makeVehicle({ carId: "C", year: 2024 }),
  makeVehicle({ carId: "D", salePrice: 800000, title: "Toyota Fortuner", model: "Fortuner", year: 2019 })
]);
const ids = (filters = {}) => filterCatalog(vehicles, { ...defaultCatalogFilters, ...filters }).map((vehicle) => vehicle.carId).join(",");

test("default preserves all cars and the source order", () => assert.equal(ids(), "A,B,C,D"));
test("arrivals follow sale listings, including when sorted or reserved", () => {
  const incoming = makeVehicle({ carId: "IN", status: "incoming", arrivalStatus: "new_arrival", year: 2026 });
  const reservedArrival = makeVehicle({ carId: "RI", status: "reserved", arrivalStatus: "reserved", year: 2025 });
  const mixed = [incoming, vehicles[0], reservedArrival, vehicles[1]];
  const order = (filters = {}) => filterCatalog(mixed, { ...defaultCatalogFilters, ...filters }).map((vehicle) => vehicle.carId).join(",");
  assert.equal(order(), "A,B,IN,RI");
  assert.equal(order({ sort: "year-desc" }), "A,B,IN,RI");
  assert.equal(order({ sort: "price-asc" }), "B,A,IN,RI");
  assert.equal(order({ status: "incoming" }), "IN,RI");
});
test("search trims whitespace and ignores English case", () => assert.equal(ids({ query: "  fOrTuNeR  " }), "D"));
test("search includes Car ID and year", () => { assert.equal(ids({ query: "2023" }), "A"); assert.equal(ids({ query: "C" }), "B,C"); });
test("brand, status and year filters compose", () => assert.equal(ids({ brand: "Honda", status: "reserved", year: "2021" }), "B"));
test("budget is inclusive and excludes an unknown price", () => assert.equal(ids({ maxPrice: "500000" }), "A,B"));
test("both price sorts keep unknown prices last", () => { assert.equal(ids({ sort: "price-asc" }), "B,A,D,C"); assert.equal(ids({ sort: "price-desc" }), "D,A,B,C"); });
test("year sorting and empty results", () => { assert.equal(ids({ sort: "year-desc" }), "C,A,B,D"); assert.equal(ids({ query: "no-such-car" }), ""); });
test("filtering and sorting never mutate inventory records", () => { const before = JSON.stringify(vehicles); ids({ sort: "price-desc" }); ids({ maxPrice: "300000" }); assert.equal(JSON.stringify(vehicles), before); });
test("photo list preserves originals, removes duplicates and puts cover first", () => { const photos = getCatalogPhotos(makeVehicle({ coverImageUrl: "/cover.jpg", photos: [{ url: "/side.jpg" }, { url: "/cover.jpg" }] })); assert.equal(photos.join(","), "/cover.jpg,/side.jpg"); });
test("photo and inventory empty states are safe", () => { assert.equal(getCatalogPhotos(makeVehicle({})).length, 0); assert.equal(filterCatalog([], defaultCatalogFilters).length, 0); });
test("shareable catalog query accepts only known filter values", () => {
  const parsed = parseCatalogQuery({ q: "Fortuner", brand: "Toyota", year: "2019", max: "800000", status: "reserved", sort: "price-desc" }, ["Honda", "Toyota"], [2024, 2019]);
  assert.deepEqual({ ...parsed }, { query: "Fortuner", brand: "Toyota", year: "2019", maxPrice: "800000", status: "reserved", sort: "price-desc" });
  assert.deepEqual({ ...parseCatalogQuery({ brand: "Unknown", year: "1900", max: "999", status: "sold", sort: "random" }, ["Toyota"], [2019]) }, { ...defaultCatalogFilters });
});
test("catalog query serializes only non-default filters", () => {
  assert.deepEqual({ ...catalogQuery(defaultCatalogFilters) }, {});
  assert.deepEqual({ ...catalogQuery({ ...defaultCatalogFilters, brand: "Toyota", status: "reserved" }) }, { brand: "Toyota", status: "reserved" });
});


test("brand grouping and filtering unify case and whitespace without mutating records", () => {
  const cars = [makeVehicle({brand: "HONDA"}), makeVehicle({brand: "Honda"}), makeVehicle({brand: " honda "}), makeVehicle({brand: "Toyota"})];
  const before = JSON.stringify(cars);
  assert.equal(catalogBrands(cars).join(","), "HONDA,Toyota");
  assert.equal(filterCatalog(cars, {...defaultCatalogFilters, brand: "hOnDa"}).length, 3);
  assert.equal(parseCatalogQuery({brand: " Honda "}, catalogBrands(cars), []).brand, "HONDA");
  assert.equal(brandKey(" Toyota "), "toyota");
  assert.equal(JSON.stringify(cars), before);
});
test("cash-only requires explicit declaration, not missing payment or incidental wording", () => {
  for (const description of ["Honda Civic\nขายเงินสดเท่านั้น 198,000 บาท", "เงินสดเท่านั้น", "Honda Civic FD 1.8E (A/T) 2010\n\n💰ขายเงินสดเท่านั้น 198,000 บาท", "✅ เงินสดเท่านั้น", "• ขายเงินสดเท่านั้น"]) {
    assert.equal(isExplicitCashOnly(makeVehicle({description})), true);
  }
  for (const description of [undefined, "มีบริการเงินสด/เงินผ่อน", "ไม่ได้ขายเงินสดเท่านั้น", "สอบถามว่าขายเงินสดเท่านั้นหรือไม่", "💰ไม่ได้ขายเงินสดเท่านั้น", "✅สอบถามว่าขายเงินสดเท่านั้นหรือไม่"]) {
    assert.equal(isExplicitCashOnly(makeVehicle({description})), false);
  }
  assert.equal(isExplicitCashOnly(makeVehicle({description: "ขายเงินสดเท่านั้น 198,000 บาท", monthlyPayment: 999})), true);
});
