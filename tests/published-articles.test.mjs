import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadTs } from "./helpers/load-ts.mjs";

const link = { __esModule: true, default: ({ children, ...props }) => React.createElement("a", props, children) };
const guides = loadTs("lib/published-articles.ts");
const markdown = loadTs("lib/article-markdown.ts");
const view = loadTs("components/published-article.tsx", { "next/link": link });
const allowed = new Set(["/", "/cars", "/sell-car", "/about", "/articles", "/articles/sell-car-under-finance", "/articles/used-car-7-point-inspection"]);

function renderGuide(slug, host = "www.pdcarcenter.com", siteEnv = "production") {
  const page = loadTs("app/articles/[slug]/page.tsx", {
    "next/link": link,
    "next/headers": { headers: async () => ({ get: (name) => name === "host" ? host : null }) },
    "@/lib/article-approval/public": { getArticle: async () => null }
  }, { process: { env: { ...process.env, SITE_ENV: siteEnv } } });
  const props = { params: Promise.resolve({ slug }) };
  return { page, props };
}

test("owner articles keep their frontmatter and only link to pages that exist", () => {
  assert.deepEqual(guides.publishedArticles.map((article) => article.slug), [
    "sell-car-under-finance",
    "used-car-7-point-inspection"
  ]);
  for (const article of guides.publishedArticles) {
    assert.equal(article.publishedAt, "2026-12-14T00:00:00+07:00");
    assert.ok(article.title.length > 20);
    assert.ok(article.description.length > 40);
    assert.equal(article.faqs.length >= 5, true);
    const markup = renderToStaticMarkup(React.createElement(view.PublishedArticle, { article }));
    assert.equal(markup.includes("034-252-092"), false);
    assert.equal(markup.includes("034 252"), false);
    assert.equal(markup.includes("โอนเงินทันที"), false);
    assert.equal(markup.includes("/articles/sell-car-cross-province"), false);
    assert.equal(markup.includes("/articles/used-car-finance-conditions"), false);
    assert.equal(markup.includes("/articles/pickup-comparison"), false);
    assert.equal(/\/cars\/pd/i.test(markup), false);
    const hrefs = [...markup.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
    for (const href of hrefs) {
      if (href.startsWith("tel:") || href.startsWith("https://line.me/")) continue;
      assert.equal(allowed.has(href), true, href);
    }
    assert.match(markup, /data-analytics="phone_click"/);
    assert.match(markup, /data-analytics="line_click"/);
    assert.match(markup, /data-analytics-placement="article"/);
  }
});

test("published article pages expose title, canonical, indexable robots, Article and FAQ structured data", async () => {
  const sell = guides.getPublishedArticle("sell-car-under-finance");
  const inspection = guides.getPublishedArticle("used-car-7-point-inspection");
  const { page, props } = renderGuide(sell.slug);
  const metadata = await page.generateMetadata(props);
  assert.equal(metadata.title.absolute, sell.title);
  assert.equal(metadata.description, sell.description);
  assert.equal(metadata.alternates.canonical, "/articles/sell-car-under-finance");
  assert.equal(metadata.robots.index, true);
  assert.equal(metadata.robots.follow, true);
  assert.equal(metadata.openGraph.type, "article");
  assert.equal(metadata.openGraph.url, "/articles/sell-car-under-finance");
  assert.equal(metadata.openGraph.publishedTime, "2026-12-14T00:00:00+07:00");
  const preview = await renderGuide(sell.slug, "seo-preview.example.workers.dev", "preview").page.generateMetadata(props);
  assert.equal(preview.robots.index, false);
  assert.equal(preview.robots.follow, false);

  const markup = renderToStaticMarkup(await page.default(props));
  assert.match(markup, new RegExp(`<h1>${sell.heading}</h1>`));
  assert.match(markup, /dateTime="2026-12-14T00:00:00\+07:00"/);
  assert.match(markup, /"@type":\["BlogPosting","Article"\]/);
  assert.match(markup, /"name":"PD Car Center"/);
  assert.match(markup, /"datePublished":"2026-12-14T00:00:00\+07:00"/);
  assert.match(markup, /"@type":"BreadcrumbList"/);
  assert.match(markup, /"@type":"FAQPage"/);
  const data = markdown.articleStructuredData(sell);
  const faq = data["@graph"].find((entry) => entry["@type"] === "FAQPage");
  assert.deepEqual(faq.mainEntity.map((item) => item.name), sell.faqs.map((item) => item.question));
  assert.deepEqual(faq.mainEntity.map((item) => item.acceptedAnswer.text), sell.faqs.map((item) => item.answer));
  for (const item of sell.faqs) assert.match(markup, new RegExp(`<h3>${item.question}</h3>`));
  for (const item of sell.faqs) assert.match(markup, new RegExp(item.answer.slice(0, 24).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(markup, /ขายได้ แต่ต้องจัดการกับไฟแนนซ์ก่อน/);
  assert.equal(inspection.faqs.some((item) => item.question.includes("รถน้ำท่วม")), true);
  assert.match(renderToStaticMarkup(React.createElement(view.PublishedArticle, { article: inspection })), /PD0001 Toyota Hilux Revo/);
});

test("article index lists the published guides instead of the empty state", async () => {
  const page = loadTs("app/articles/page.tsx", {
    "next/link": link,
    "@/lib/article-approval/public": { getArticles: async () => [] }
  });
  const markup = renderToStaticMarkup(await page.default({ searchParams: Promise.resolve({}) }));
  assert.equal(markup.includes("ยังไม่มีบทความฉบับเต็มที่เผยแพร่"), false);
  assert.match(markup, /href="\/articles\/sell-car-under-finance"/);
  assert.match(markup, /href="\/articles\/used-car-7-point-inspection"/);
  assert.match(markup, /data-analytics-placement="sticky_bar"/);
});

test("a disallowed article link is rendered as text and FAQ schema ignores the contact box", () => {
  const source = `---
title: "ทดสอบบทความ"
slug: test-article
meta_description: "คำอธิบายทดสอบที่ยาวพอสำหรับเมตา"
date_published: 2026-12-14
---
# ทดสอบบทความ
ย่อหน้า [หน้าที่ไม่มี](/articles/missing-guide) และ [รถในร้าน](/cars)
## คำถามที่พบบ่อย (FAQ)
### ขายได้ไหม
ขายได้เมื่อเอกสารครบ
## ประเมินรถเบื้องต้นฟรี ทักได้เลย
- โทร: [084-007-9122](tel:0840079122)
`;
  const article = markdown.parseArticleMarkdown(source, ["test-article"]);
  assert.deepEqual(article.faqs, [{ question: "ขายได้ไหม", answer: "ขายได้เมื่อเอกสารครบ" }]);
  const markup = renderToStaticMarkup(React.createElement(view.PublishedArticle, { article }));
  assert.equal(markup.includes("/articles/missing-guide"), false);
  assert.match(markup, /หน้าที่ไม่มี/);
  assert.match(markup, /href="\/cars"/);
  assert.equal(markdown.articleStructuredData(article)["@graph"].some((entry) => entry["@type"] === "FAQPage" && entry.mainEntity.length === 1), true);
});
