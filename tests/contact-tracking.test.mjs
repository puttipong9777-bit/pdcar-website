import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) files.push(...walk(path));
    else if (path.endsWith(".tsx")) files.push(path);
  }
  return files;
}

function anchors(source) {
  const tags = [];
  const start = /<a\b/g;
  let match;
  while ((match = start.exec(source))) {
    let index = match.index;
    let quote = "";
    while (index < source.length) {
      const char = source[index];
      if (quote) {
        if (char === "\\") { index += 2; continue; }
        if (char === quote) quote = "";
        index += 1;
        continue;
      }
      if (char === "\"" || char === "'" || char === "`") { quote = char; index += 1; continue; }
      if (char === ">" && source[index - 1] !== "=") {
        tags.push(source.slice(match.index, index + 1));
        break;
      }
      index += 1;
    }
  }
  return tags;
}

test("every phone and LINE anchor is tracked and carries a placement", () => {
  const misses = [];
  for (const file of [...walk("app"), ...walk("components")]) {
    const tags = anchors(readFileSync(file, "utf8"));
    for (const tag of tags) {
      const phone = /tel:/.test(tag);
      const line = /line\.me|\{lineUrl\}|getPublicLineUrl\(/.test(tag);
      if (!phone && !line) continue;
      if (phone && !tag.includes('data-analytics="phone_click"')) misses.push(`${file} missing phone_click: ${tag}`);
      if (line && !tag.includes('data-analytics="line_click"')) misses.push(`${file} missing line_click: ${tag}`);
      if (!/data-analytics-placement=(?:"[^"]+"|\{)/.test(tag)) misses.push(`${file} missing placement: ${tag}`);
    }
  }
  assert.deepEqual(misses, []);
});

test("the retired landline is not rendered anywhere in the site source", () => {
  const roots = ["app", "components", "lib", "wrangler.jsonc", ".env.example"];
  const hits = [];
  const visit = (path) => {
    if (statSync(path).isDirectory()) {
      if (path.endsWith("node_modules") || path.endsWith(".next")) return;
      for (const entry of readdirSync(path)) visit(join(path, entry));
      return;
    }
    if (!/\.(tsx?|mjs|jsonc|example|css|md)$/.test(path)) return;
    if (readFileSync(path, "utf8").includes("034-252-092")) hits.push(path);
  };
  for (const root of roots) visit(root);
  assert.deepEqual(hits, []);
});
