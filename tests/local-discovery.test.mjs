import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { loadTs } from "./helpers/load-ts.mjs";

const content = loadTs("lib/discovery-content.ts");
const home = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const sell = readFileSync(new URL("../app/sell-car/page.tsx", import.meta.url), "utf8");

test("home answers cover local buying and selling journeys with internal links", () => {
  assert.equal(content.homeBuyingAnswers.length, 3);
  assert.deepEqual(content.homeBuyingAnswers.map((item) => item.href), ["/#inventory", "/articles/used-car-7-point-inspection", "/#sell-car"]);
  assert.equal((home.match(/href="\/sell-car"/g) || []).length, 1);
  assert.match(home, /<Link href="\/sell-car">รับซื้อรถมือสอง นครปฐม<\/Link>/);
  assert.match(content.homeHeroLead, /เต็นท์รถมือสอง นครปฐม/);
  assert.match(content.homeHeroLead, /โพรงมะเดื่อ/);
  assert.match(content.homeHeroLead, /08:00–17:00/);
  assert.match(content.homeHeroLead, /19:00/);
  assert.match(content.homeHeroLead, /LINE @pdcar/);
  assert.match(content.homeHeroLead, /084-007-9122/);
  assert.equal(content.homeHeroLead.includes("รับซื้อ"), false);
  assert.match(home, /publishedArticles\.map/);
  assert.match(home, /href=\{`\/articles\/\$\{article\.slug\}`\}/);
  const articles = loadTs("lib/published-articles.ts");
  assert.deepEqual(articles.publishedArticleSlugs, ["sell-car-under-finance", "used-car-7-point-inspection"]);
  assert.equal(content.homePageTitle.includes("รับซื้อ"), false);
  assert.equal(content.homePageDescription.includes("รับซื้อ"), false);
  assert(content.homeBuyingAnswers.every((item) => /รถ/.test(item.question) && item.answer.length > 60));
  assert(home.includes("homeBuyingAnswers.map"));
});

test("sell-car FAQ structured data comes from the same visible answers", () => {
  const schema = content.sellCarFaqPageSchema();
  assert.equal(schema["@type"], "FAQPage");
  assert.equal(schema.mainEntity.length, content.sellCarFaqs.length);
  assert.deepEqual(
    schema.mainEntity.map((item) => [item.name, item.acceptedAnswer.text]),
    content.sellCarFaqs.map((item) => [item.question, item.answer])
  );
  assert(sell.includes("sellCarFaqs.map"));
  assert(sell.includes('href="/cars"'));
  assert(sell.includes('href="/#articles"'));
  assert(sell.includes('href="#contact"'));
  assert.equal(sell.includes("<form"), false);
  assert.equal(
    content.sellPageTitle,
    "รับซื้อรถมือสอง นครปฐม ขับมาขายที่ร้าน ประเมินฟรี LINE @pdcar | ปิดจบไม่เกิน 30 นาทีเมื่อเอกสารพร้อม"
  );
});

test("sell-car drive-in copy uses the verified checklist and drops placeholders", () => {
  const answers = content.sellCarFaqs.map((item) => `${item.question} ${item.answer}`).join("\n");
  const sources = [sell, answers, content.sellPageTitle, content.sellPageDescription, content.sellPageHeading];
  for (const source of sources) {
    assert.equal(source.includes("รอร้านยืนยัน"), false);
    assert.equal(source.includes("034-252-092"), false);
    assert.equal(source.includes("ทันที"), false);
  }
  assert.equal(content.sellPageHeading, "รับซื้อรถมือสอง นครปฐม ขับมาขายที่ร้านพี.ดี.คาร์เซ็นเตอร์");
  assert.match(content.sellPageDescription, /รับซื้อรถมือสอง นครปฐม/);
  assert.match(content.sellPageDescription, /ขับมาขายที่ร้าน/);
  assert.match(content.sellPageDescription, /ประเมินฟรีทาง LINE @pdcar/);
  assert.match(content.sellPageDescription, /โอนเงินภายใน 30 นาทีเมื่อเอกสารครบ/);
  assert.match(content.sellPageDescription, /ปิดจบรับเงินไม่เกิน 30 นาทีสำหรับรถที่เอกสารพร้อม/);
  assert.deepEqual([...content.clearTitleSaleDocuments], ["บัตรประชาชนเท่านั้น"]);
  assert.deepEqual([...content.financedSaleDocuments], ["บัตรประชาชน", "ทะเบียนบ้าน", "สัญญาเช่าซื้อรถใหม่ป้ายแดง"]);
  assert.deepEqual([...content.saleDayAccessories], ["กุญแจสำรอง", "คู่มือรถ", "พ.ร.บ. หรือประกัน (ถ้ามี)", "เครื่องมือและยางอะไหล่ติดรถ"]);
  assert.match(answers, /บัตรประชาชนเท่านั้น/);
  assert.match(answers, /บัตรประชาชน, ทะเบียนบ้าน และสัญญาเช่าซื้อรถใหม่ป้ายแดง/);
  assert.match(answers, /กุญแจสำรอง, คู่มือรถ, พ\.ร\.บ\. หรือประกัน \(ถ้ามี\), เครื่องมือและยางอะไหล่ติดรถ/);
  assert.match(answers, /ขับมาขายที่ร้าน/);
  assert.match(answers, /นัดเวลาเข้ามาก่อน/);
  assert.match(answers, /ช่วยปิดไฟแนนซ์ให้/);
  assert.match(sell, /เปิดแผนที่ ขับมาที่ร้าน/);
  assert.match(sell, /businessMapUrl/);
  assert.match(sell, /target="_blank" rel="noopener noreferrer"/);
  assert.match(sell, /data-analytics="line_click" data-analytics-placement=\{placement\}/);
  assert.match(sell, /data-analytics="phone_click" data-analytics-placement=\{placement\}/);
  assert.match(sell, /placement="hero"/);
  assert.match(sell, /className="mobile-sticky-actions"/);
  assert.match(sell, /clearTitleSaleDocuments\.map/);
  assert.match(sell, /financedSaleDocuments\.map/);
  assert.match(sell, /saleDayAccessories\.map/);
});

test("robots keeps public discovery open while excluding admin and API routes", () => {
  const robots = loadTs("app/robots.ts").default();
  assert.equal(robots.rules.userAgent, "*");
  assert.equal(robots.rules.allow, "/");
  assert.deepEqual(robots.rules.disallow, ["/admin", "/article-admin", "/api/"]);
  assert.equal(robots.host, "https://www.pdcarcenter.com");
});
