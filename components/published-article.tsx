import Link from "next/link";
import type { ArticleBlock, InlineNode, PublishedGuide } from "@/lib/article-markdown";
import { parseInline } from "@/lib/article-markdown";
import { publishedArticleSlugs } from "@/lib/published-articles";
import { thaiDate } from "@/lib/article-approval/types";

function InlineText({ nodes }: { nodes: InlineNode[] }) {
  return nodes.map((node, index) => {
    if (node.type === "text") return node.value;
    if (node.type === "bold") return <strong key={index}><InlineText nodes={node.children} /></strong>;
    if (node.type === "dropped") return <InlineText key={index} nodes={node.children} />;
    const children = <InlineText nodes={node.children} />;
    if (node.kind === "phone") {
      return <a key={index} href={node.href} data-analytics="phone_click" data-analytics-placement="article">{children}</a>;
    }
    if (node.kind === "line") {
      return <a key={index} href={node.href} target="_blank" rel="noopener noreferrer" data-analytics="line_click" data-analytics-placement="article">{children}</a>;
    }
    return <Link key={index} href={node.href}>{children}</Link>;
  });
}

function Rich({ text }: { text: string }) {
  return <InlineText nodes={parseInline(text, publishedArticleSlugs)} />;
}

function Block({ block }: { block: ArticleBlock }) {
  if (block.type === "heading") {
    if (block.level === 1) return <h1><Rich text={block.text} /></h1>;
    if (block.level === 2) return <h2><Rich text={block.text} /></h2>;
    return <h3><Rich text={block.text} /></h3>;
  }
  if (block.type === "paragraph") return <p><Rich text={block.text} /></p>;
  if (block.type === "quote") return <blockquote><p><Rich text={block.text} /></p></blockquote>;
  if (block.type === "list") {
    const items = block.items.map((item, index) => <li key={`${index}-${item}`}><Rich text={item} /></li>);
    return block.ordered ? <ol>{items}</ol> : <ul>{items}</ul>;
  }
  if (block.type === "table") {
    return <div className="pd-article-table"><table>
      <thead><tr>{block.headers.map((cell, index) => <th key={index}><Rich text={cell} /></th>)}</tr></thead>
      <tbody>{block.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}><Rich text={cell} /></td>)}</tr>)}</tbody>
    </table></div>;
  }
  return <hr />;
}

export function PublishedArticle({ article }: { article: PublishedGuide }) {
  const contactAt = article.blocks.findIndex((block) => block.type === "heading" && block.level === 2 && block.text.includes("ประเมินรถเบื้องต้น"));
  const story = contactAt === -1 ? article.blocks : article.blocks.slice(0, contactAt);
  const contact = contactAt === -1 ? [] : article.blocks.slice(contactAt);
  const [first, ...rest] = story;
  return <article>
    <nav className="pd-article-breadcrumb" aria-label="เส้นทางในเว็บ">
      <Link href="/">หน้าแรก</Link>
      <span aria-hidden="true">/</span>
      <Link href="/articles">บทความ</Link>
      <span aria-hidden="true">/</span>
      <span>{article.heading}</span>
    </nav>
    {first ? <Block block={first} /> : <h1>{article.heading}</h1>}
    <time className="pd-article-date" dateTime={article.publishedAt}>เผยแพร่ {thaiDate(article.publishedAt)}</time>
    {rest.map((block, index) => <Block key={`${block.type}-${index}`} block={block} />)}
    {contact.length ? <section className="pd-article-contact">{contact.map((block, index) => <Block key={`contact-${index}`} block={block} />)}</section> : null}
  </article>;
}
