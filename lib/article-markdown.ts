export type ArticleLinkKind = "internal" | "phone" | "line";

export type InlineNode =
  | { type: "text"; value: string }
  | { type: "bold"; children: InlineNode[] }
  | { type: "link"; href: string; kind: ArticleLinkKind; children: InlineNode[] }
  | { type: "dropped"; children: InlineNode[] };

export type ArticleBlock =
  | { type: "heading"; level: 1 | 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "quote"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "rule" };

export type ArticleFaq = { question: string; answer: string };

export type PublishedGuide = {
  slug: string;
  title: string;
  description: string;
  category: string;
  publishedAt: string;
  heading: string;
  blocks: ArticleBlock[];
  faqs: ArticleFaq[];
};

const fixedPaths = new Set(["/cars", "/sell-car", "/about", "/articles"]);

export function resolveArticleHref(href: string, articleSlugs: readonly string[]): { href: string; kind: ArticleLinkKind } | null {
  const trimmed = href.trim();
  if (/^tel:/i.test(trimmed)) return { href: trimmed, kind: "phone" };
  if (/^https:\/\/line\.me\//i.test(trimmed)) return { href: trimmed, kind: "line" };

  let path = trimmed;
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const url = new URL(trimmed);
      if (url.hostname !== "www.pdcarcenter.com" && url.hostname !== "pdcarcenter.com") return null;
      path = `${url.pathname}${url.search}`;
    } catch {
      return null;
    }
  }
  if (!path.startsWith("/")) return null;
  const pathname = path.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  if (fixedPaths.has(pathname)) return { href: pathname, kind: "internal" };
  const articleSlug = pathname.startsWith("/articles/") ? pathname.slice("/articles/".length) : "";
  if (articleSlug && articleSlugs.includes(articleSlug)) return { href: pathname, kind: "internal" };
  return null;
}

export function parseInline(source: string, articleSlugs: readonly string[]): InlineNode[] {
  const nodes: InlineNode[] = [];
  let text = "";
  let index = 0;
  const flush = () => {
    if (!text) return;
    nodes.push({ type: "text", value: text });
    text = "";
  };

  while (index < source.length) {
    if (source.startsWith("**", index)) {
      const end = source.indexOf("**", index + 2);
      if (end !== -1) {
        flush();
        nodes.push({ type: "bold", children: parseInline(source.slice(index + 2, end), articleSlugs) });
        index = end + 2;
        continue;
      }
    }
    if (source[index] === "[") {
      const labelEnd = source.indexOf("]", index + 1);
      if (labelEnd !== -1 && source[labelEnd + 1] === "(") {
        const hrefEnd = source.indexOf(")", labelEnd + 2);
        if (hrefEnd !== -1) {
          flush();
          const children = parseInline(source.slice(index + 1, labelEnd), articleSlugs);
          const resolved = resolveArticleHref(source.slice(labelEnd + 2, hrefEnd), articleSlugs);
          nodes.push(resolved
            ? { type: "link", href: resolved.href, kind: resolved.kind, children }
            : { type: "dropped", children });
          index = hrefEnd + 1;
          continue;
        }
      }
    }
    text += source[index];
    index += 1;
  }
  flush();
  return nodes;
}

export function inlinePlain(source: string, articleSlugs: readonly string[] = []): string {
  const walk = (node: InlineNode): string => node.type === "text" ? node.value : node.children.map(walk).join("");
  return parseInline(source, articleSlugs).map(walk).join("").replace(/\s+/g, " ").trim();
}

function unquote(value: string) {
  const trimmed = value.trim();
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

export function readFrontmatter(source: string) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error("article_frontmatter_missing");
  const data: Record<string, string | string[]> = {};
  const lines = match[1].split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    const field = lines[index].match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!field) continue;
    if (field[2] === "") {
      const items: string[] = [];
      while (index + 1 < lines.length && /^\s+-\s+/.test(lines[index + 1])) {
        index += 1;
        items.push(unquote(lines[index].replace(/^\s+-\s+/, "")));
      }
      data[field[1]] = items;
      continue;
    }
    data[field[1]] = unquote(field[2]);
  }
  return { data, body: match[2].replace(/^\r?\n/, "") };
}

function publishedTimestamp(value: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${value}T00:00:00+07:00`;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) throw new Error("article_date_invalid");
  return value;
}

function tableCells(line: string) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
}

function parseBlocks(body: string): ArticleBlock[] {
  const lines = body.split(/\r?\n/);
  const blocks: ArticleBlock[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index += 1;
      continue;
    }
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      blocks.push({ type: "heading", level: heading[1].length as 1 | 2 | 3, text: heading[2].trim() });
      index += 1;
      continue;
    }
    if (/^---\s*$/.test(line)) {
      blocks.push({ type: "rule" });
      index += 1;
      continue;
    }
    if (line.startsWith(">")) {
      const quote: string[] = [];
      while (index < lines.length && lines[index].startsWith(">")) {
        quote.push(lines[index].replace(/^>\s?/, ""));
        index += 1;
      }
      blocks.push({ type: "quote", text: quote.join(" ").trim() });
      continue;
    }
    if (line.trim().startsWith("|")) {
      const tableLines: string[] = [];
      while (index < lines.length && lines[index].trim().startsWith("|")) {
        tableLines.push(lines[index]);
        index += 1;
      }
      const [header, ...rest] = tableLines;
      const rows = rest.filter((row) => !/^\s*\|?\s*:?-{3,}/.test(row));
      blocks.push({ type: "table", headers: tableCells(header), rows: rows.map(tableCells) });
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^[-*]\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^[-*]\s+/, "").trim());
        index += 1;
      }
      blocks.push({ type: "list", ordered: false, items });
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\d+\.\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\d+\.\s+/, "").trim());
        index += 1;
      }
      blocks.push({ type: "list", ordered: true, items });
      continue;
    }
    const paragraph: string[] = [];
    while (index < lines.length && lines[index].trim() && !/^(#{1,3}\s|>|\||---\s*$|[-*]\s+|\d+\.\s+)/.test(lines[index])) {
      paragraph.push(lines[index].trim());
      index += 1;
    }
    blocks.push({ type: "paragraph", text: paragraph.join(" ") });
  }
  return blocks;
}

export function articleFaqs(blocks: ArticleBlock[], articleSlugs: readonly string[]): ArticleFaq[] {
  const start = blocks.findIndex((block) => block.type === "heading" && block.level === 2 && /คำถามที่พบบ่อย|\bFAQ\b/i.test(block.text));
  if (start === -1) return [];
  const faqs: ArticleFaq[] = [];
  let current: { question: string; parts: string[] } | null = null;
  const push = () => {
    if (!current) return;
    faqs.push({ question: current.question, answer: current.parts.join(" ").replace(/\s+/g, " ").trim() });
  };
  for (const block of blocks.slice(start + 1)) {
    if (block.type === "heading" && block.level <= 2) break;
    if (block.type === "heading" && block.level === 3) {
      push();
      current = { question: inlinePlain(block.text, articleSlugs), parts: [] };
      continue;
    }
    if (!current) continue;
    if (block.type === "paragraph" || block.type === "quote") current.parts.push(inlinePlain(block.text, articleSlugs));
    if (block.type === "list") current.parts.push(...block.items.map((item) => inlinePlain(item, articleSlugs)));
  }
  push();
  return faqs.filter((faq) => faq.question && faq.answer);
}

export function readArticleSlug(source: string) {
  const slug = readFrontmatter(source).data.slug;
  if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error("article_slug_invalid");
  return slug;
}

export function parseArticleMarkdown(source: string, articleSlugs: readonly string[]): PublishedGuide {
  const { data, body } = readFrontmatter(source);
  const slug = typeof data.slug === "string" ? data.slug : "";
  const title = typeof data.title === "string" ? data.title : "";
  const description = typeof data.meta_description === "string" ? data.meta_description : "";
  const category = typeof data.category === "string" ? data.category : "";
  const published = typeof data.date_published === "string" ? data.date_published : "";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error("article_slug_invalid");
  if (!title || !description || !published) throw new Error(`article_fields_missing:${slug}`);
  const blocks = parseBlocks(body);
  const headingBlock = blocks.find((block) => block.type === "heading" && block.level === 1);
  const heading = inlinePlain(headingBlock?.type === "heading" ? headingBlock.text : title, articleSlugs);
  return {
    slug,
    title,
    description,
    category,
    publishedAt: publishedTimestamp(published),
    heading,
    blocks,
    faqs: articleFaqs(blocks, articleSlugs)
  };
}

const siteUrl = "https://www.pdcarcenter.com";

export function articleStructuredData(article: PublishedGuide) {
  const url = `${siteUrl}/articles/${article.slug}`;
  const graph: object[] = [
    {
      "@type": ["BlogPosting", "Article"],
      headline: article.heading,
      name: article.title,
      description: article.description,
      datePublished: article.publishedAt,
      dateModified: article.publishedAt,
      inLanguage: "th-TH",
      mainEntityOfPage: url,
      author: { "@type": "Organization", name: "PD Car Center", url: siteUrl },
      publisher: { "@type": "Organization", "@id": `${siteUrl}/#business`, name: "PD Car Center", url: siteUrl }
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "หน้าแรก", item: `${siteUrl}/` },
        { "@type": "ListItem", position: 2, name: "บทความ", item: `${siteUrl}/articles` },
        { "@type": "ListItem", position: 3, name: article.heading, item: url }
      ]
    }
  ];
  if (article.faqs.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: article.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer }
      }))
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}
