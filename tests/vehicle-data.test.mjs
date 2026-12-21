import assert from "node:assert/strict";
import { after, test } from "node:test";
import { loadTs } from "./helpers/load-ts.mjs";

const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const originalKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const originalMedia = process.env.NEXT_PUBLIC_VEHICLE_IMAGE_BASE_URL;
let response = { data: [], error: null };

const query = {
  select() { return this; },
  order() { return this; },
  then(resolve, reject) {
    return response instanceof Error ? Promise.reject(response).then(resolve, reject) : Promise.resolve(response).then(resolve, reject);
  }
};

const vehicleData = loadTs("lib/vehicle-data.ts", {
  react: { cache: (fn) => fn },
  "@supabase/supabase-js": { createClient: () => ({ from: () => query }) }
});

after(() => {
  if (originalUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL; else process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl;
  if (originalKey === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY; else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = originalKey;
  if (originalMedia === undefined) delete process.env.NEXT_PUBLIC_VEHICLE_IMAGE_BASE_URL; else process.env.NEXT_PUBLIC_VEHICLE_IMAGE_BASE_URL = originalMedia;
});

test("public inventory preserves published available/reserved while excluding sold and explicitly unpublished rows", async () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "public-test-key";
  process.env.NEXT_PUBLIC_VEHICLE_IMAGE_BASE_URL = "https://media.example/vehicles";
  response = {
    error: null,
    data: [
      {
        car_id: "PD0018", status: "reserved", brand: "Toyota Toyota", model: "Fortunner", variant: "2.4 Auto",
        year: 2019, fuel_type: "diesel", transmission: "automatic", website_title: "Toyota Fortunner 2019",
        photos: [
          { fileId: "FILE-side", isPrimary: false, sortOrder: 2 },
          { fileId: "FILE-cover", isPrimary: true, sortOrder: 9 }
        ], updated_at: "2026-01-01"
      },
      { car_id: "PD-SOLD", status: "sold", brand: "Honda", model: "City", year: 2022, photos: [] },
      { car_id: "PD-UNPUBLISHED", status: "available", website_published: false, brand: "Mazda", model: "2", year: 2023, photos: [] }
    ]
  };

  const result = await vehicleData.getPublicVehicles();
  assert.equal(result.source, "supabase");
  assert.equal(result.vehicles.length, 1);
  assert.equal(result.vehicles[0].status, "reserved");
  assert.equal(result.vehicles[0].brand, "Toyota");
  assert.equal(result.vehicles[0].model, "Fortuner");
  assert.equal(result.vehicles[0].fuelType, "ดีเซล");
  assert.equal(result.vehicles[0].transmission, "อัตโนมัติ");
  assert.equal(result.vehicles[0].coverImageUrl, "https://media.example/vehicles/FILE-cover");
});

test("mapped descriptions drop a retired office line and keep the shop mobile number", async () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "public-test-key";
  response = {
    error: null,
    data: [{
      car_id: "PD0016", status: "available", brand: "HONDA", model: "CIVIC", year: 2010,
      public_description: "Honda Civic FD 2010\n☎️เบอร์ office : 034 252 092\nโทร 084-007-9122\nขายเงินสดเท่านั้น",
      photos: [], updated_at: "2026-01-01"
    }]
  };
  const result = await vehicleData.getPublicVehicles();
  const description = result.vehicles[0].description;
  assert.match(description, /Honda Civic FD 2010/);
  assert.match(description, /084-007-9122/);
  assert.match(description, /ขายเงินสดเท่านั้น/);
  assert.equal(/034/.test(description), false);
  assert.equal(description.includes("office"), false);
});

test("lookup distinguishes a real miss from an unavailable upstream", async () => {
  response = { data: [], error: null };
  assert.equal((await vehicleData.getPublicVehicle("PD-NOT-FOUND")).status, "not_found");

  response = { data: null, error: { message: "database offline" } };
  const unavailable = await vehicleData.getPublicVehicle("PD0018");
  assert.equal(unavailable.status, "unavailable");
  assert.equal(unavailable.source, "view_not_ready");

  response = new Error("network timeout");
  assert.equal((await vehicleData.getPublicVehicles()).source, "view_not_ready");
});

test("missing public configuration is reported as unavailable rather than empty inventory", async () => {
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const result = await vehicleData.getPublicVehicle("PD0018");
  assert.equal(result.status, "unavailable");
  assert.equal(result.source, "not_configured");
});

test("arrival previews retain only public identity until ERP releases the sale listing", async () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "public-test-key";
  const row = { car_id:"PD0105", brand:"Toyota", model:"Hilux", year:2021, color:"แดง",
    sale_price:555000, listing_down_payment:15000, public_description:"PRIVATE",
    photos:[{fileId:"PRIVATE"}], vertical_video:{youtubeVideoId:"PRIVATE"} };
  for (const status of ["new_arrival","waiting_repair","reserved","available"]) {
    response = { error:null, data:[{...row,status,is_arrival_preview:status!=="available"}] };
    const {vehicles:[v]} = await vehicleData.getPublicVehicles();
    assert.equal(v.carId,"PD0105");
    if (status==="available") {
      assert.equal(v.salePrice,555000);
      assert.equal(v.photos.length,1);
    } else {
      assert.equal(v.arrivalStatus,status);
      assert.equal(v.status,status==="reserved" ? "reserved" : "incoming");
      assert.equal(v.color,"แดง");
      assert.equal(v.salePrice,undefined);
      assert.equal(v.downPayment,undefined);
      assert.ok(!JSON.stringify(v).includes("PRIVATE"));
    }
  }
});
