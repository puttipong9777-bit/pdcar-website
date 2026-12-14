import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadTs } from "./helpers/load-ts.mjs";

const link = { __esModule: true, default: ({ children, ...props }) => React.createElement("a", props, children) };
const image = { __esModule: true, default: () => null };

function vehicle(fields) {
  return {
    carId: "PD0016", slug: "pd0016", status: "available", brand: "HONDA", model: "CIVIC", year: 2010,
    title: "HONDA CIVIC FD 2010", salePrice: 179000, mileage: 215903, fuelType: "เบนซิน",
    transmission: "อัตโนมัติ", color: "ขาว", featured: false, photos: [], updatedAt: "2026-12-14",
    description: "Honda Civic FD 1.8E (A/T) 2010\nขายเงินสดเท่านั้น",
    ...fields
  };
}

function page(found) {
  return loadTs("app/cars/[identifier]/page.tsx", {
    "next/link": link,
    "next/image": image,
    "next/navigation": { notFound() { throw new Error("not_found"); } },
    "@/components/vehicle-detail-gallery": { VehicleDetailGallery: () => null },
    "@/components/meta-view-content": { MetaViewContent: () => null },
    "@/lib/vehicle-data": {
      getPublicVehicle: async () => ({ status: "found", vehicle: found, vehicles: [found] }),
      VehicleDataUnavailableError: class VehicleDataUnavailableError extends Error {}
    }
  });
}

test("a cash-only car hides installment copy even when old finance numbers are present", async () => {
  const civic = vehicle({ downPayment: 0, monthlyPayment: 3500, installment: 60, financeAmount: 179000 });
  const markup = renderToStaticMarkup(await page(civic).default({ params: Promise.resolve({ identifier: "pd0016" }) }));
  assert.match(markup, /ขายเงินสดเท่านั้น/);
  assert.equal(markup.includes("ข้อมูลไฟแนนซ์จากประกาศ"), false);
  assert.equal(markup.includes("งวด"), false);
  assert.equal(markup.includes("เงินดาวน์"), false);
  assert.equal(markup.includes("เงินผ่อน"), false);
  assert.equal(markup.includes("จัดไฟแนนซ์"), false);
  assert.match(markup, /ฮอนด้า ซีวิค FD ปี 2010 รถมือสอง นครปฐม/);
  assert.match(markup, /เลขไมล์ 215,903 กม\./);
});

test("a financed car still shows its own installment figures", async () => {
  const revo = vehicle({
    carId: "PD0001", slug: "pd0001", brand: "TOYOTA", model: "Hilux Revo", year: 2018,
    title: "TOYOTA Hilux Revo 2.4E 4ประตู prerunner 2018", salePrice: 488000, mileage: 64000,
    fuelType: "ดีเซล", description: "TOYOTA Hilux Revo 2.4E 4ประตู prerunner 2018",
    monthlyPayment: 8900, installment: 72, downPayment: 0
  });
  const markup = renderToStaticMarkup(await page(revo).default({ params: Promise.resolve({ identifier: "pd0001" }) }));
  assert.equal(markup.includes("ขายเงินสดเท่านั้น"), false);
  assert.match(markup, /ข้อมูลไฟแนนซ์จากประกาศ/);
  assert.match(markup, /72 งวด/);
  assert.match(markup, /สำหรับรถอายุไม่เกิน 15 ปี/);
});

test("missing listing facts are left out of the intro", async () => {
  const markup = renderToStaticMarkup(await page(vehicle({
    mileage: undefined, fuelType: undefined, transmission: undefined, color: undefined, description: "ขายเงินสดเท่านั้น"
  })).default({ params: Promise.resolve({ identifier: "pd0016" }) }));
  assert.match(markup, /รถมือสอง นครปฐม/);
  assert.equal(markup.includes("กม."), false);
  assert.equal(markup.includes("เกียร์อัตโนมัติ"), false);
  assert.equal(markup.includes("เครื่องเบนซิน"), false);
});
