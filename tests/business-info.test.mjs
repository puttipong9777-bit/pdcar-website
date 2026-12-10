import assert from "node:assert/strict";
import { test } from "node:test";
import { loadTs } from "./helpers/load-ts.mjs";

const info = loadTs("lib/business-info.ts");

test("business hours distinguish ordinary opening from appointment-only viewing", () => {
  assert.equal(info.businessMapUrl, "https://maps.app.goo.gl/nzqpjnq3GD5LNs5W6");
  assert.match(info.businessHoursText, /08:00–17:00/);
  assert.match(info.viewingAppointmentText, /นัดชมรถล่วงหน้า.*19:00/);
  assert.equal(info.businessOpeningHours.opens, "08:00");
  assert.equal(info.businessOpeningHours.closes, "17:00");
  assert.equal(info.businessOpeningHours.dayOfWeek.length, 7);
  const dealer = info.businessJsonLd()["@graph"][0];
  assert.equal(dealer["@id"], "https://www.pdcarcenter.com/#business");
  assert.equal(dealer.name, "พี.ดี.คาร์เซ็นเตอร์");
  assert.equal(dealer.alternateName, "PD Car Center");
  assert.equal(dealer.telephone, "+66-84-007-9122");
  assert.equal(dealer.address.streetAddress, "23/2 หมู่ 13 ตำบลโพรงมะเดื่อ");
  assert.equal(dealer.areaServed.name, "ประเทศไทย");
  assert.deepEqual(dealer.sameAs, ["https://www.facebook.com/pdcarcenter", "https://www.youtube.com/@beerlpdcarchannel3069"]);
  assert.equal(dealer.geo, undefined);
  assert.equal(dealer.openingHoursSpecification.closes, "17:00");
});
