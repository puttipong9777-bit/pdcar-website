import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle } from "@/lib/article-approval/public";
import { ArticleBody } from "@/components/article-content";
import { MobileContactBar } from "@/components/mobile-contact-bar";
import { PublishedArticle } from "@/components/published-article";
import { articleStructuredData } from "@/lib/article-markdown";
import { getPublishedArticle } from "@/lib/published-articles";
import { thaiDate } from "@/lib/article-approval/types";
import "../articles.css";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

async function articleRobots(): Promise<Metadata["robots"]> {
  try {
    const host = (await headers()).get("host")?.split(":")[0];
    const preview = process.env.SITE_ENV === "preview" || Boolean(host && host !== "www.pdcarcenter.com" && host !== "pdcarcenter.com");
    return preview ? { index: false, follow: false } : { index: true, follow: true };
  } catch {
    return process.env.SITE_ENV === "preview" ? { index: false, follow: false } : { index: true, follow: true };
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug;
  const guide = getPublishedArticle(slug);
  if (guide) {
    const canonical = `/articles/${guide.slug}`;
    return {
      title: { absolute: guide.title },
      description: guide.description,
      alternates: { canonical },
      robots: await articleRobots(),
      openGraph: {
        title: guide.title,
        description: guide.description,
        type: "article",
        url: canonical,
        publishedTime: guide.publishedAt,
        modifiedTime: guide.publishedAt,
        locale: "th_TH"
      },
      twitter: { card: "summary", title: guide.title, description: guide.description }
    };
  }
  const article = await getArticle(slug);
  if (!article?.content) return { title: "ไม่พบบทความ", robots: { index: false, follow: false } };
  return {
    title: article.content.title, description: article.content.description,
    alternates: { canonical: `/articles/${article.slug}` },
    openGraph: { title: article.content.title, description: article.content.description, type: "article",
      url: `/articles/${article.slug}`, publishedTime: article.published_at!, modifiedTime: article.updated_at },
    twitter: { card: "summary", title: article.content.title, description: article.content.description },
  };
}
export default async function ArticlePage({ params }: Props) {
  const slug = (await params).slug;
  const guide = getPublishedArticle(slug);
  if (guide) {
    const jsonLd = articleStructuredData(guide);
    return <main className="pd-articles pd-article-detail">
      <PublishedArticle article={guide} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <MobileContactBar label="ติดต่อพี.ดี.คาร์เซ็นเตอร์" />
    </main>;
  }
  const article = await getArticle(slug);
  if (!article?.content) notFound();
  const jsonLd = { "@context": "https://schema.org", "@type": "Article", headline: article.content.title,
    description: article.content.description, datePublished: article.published_at, dateModified: article.updated_at,
    inLanguage: "th-TH", mainEntityOfPage: `https://www.pdcarcenter.com/articles/${article.slug}`,
    author: { "@type": "Organization", name: "PD Car Center", url: "https://www.pdcarcenter.com" },
    publisher: { "@id": "https://www.pdcarcenter.com/#business" } };
  return <main className="pd-articles pd-article-detail"><article>
    <Link href="/articles">← บทความทั้งหมด</Link>
    <h1>{article.content.title}</h1>
    <time className="pd-article-date" dateTime={article.published_at!}>เผยแพร่ {thaiDate(article.published_at!)}</time>
    <p className="pd-article-lead">{article.content.description}</p>
    <ArticleBody content={article.content} sources={article.sources} />
    <p className="pd-article-date">จัดทำร่างด้วย AI และตรวจอนุมัติโดยผู้ดูแล PD Car Center</p>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
  </article><MobileContactBar label="ติดต่อพี.ดี.คาร์เซ็นเตอร์" /></main>;
}
