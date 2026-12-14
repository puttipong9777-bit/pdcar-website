import type { MetadataRoute } from "next";
import { articleSitemapRows } from "@/lib/article-approval/public";
import { publishedArticles } from "@/lib/published-articles";

// Separate from the existing vehicle sitemap/cache. Removed articles disappear on the next request.
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let database: { slug: string; updated_at: string }[] = [];
  try {
    database = await articleSitemapRows();
  } catch {
    database = [];
  }
  const publishedSlugs = new Set(publishedArticles.map((article) => article.slug));
  return [
    ...database.filter((article) => !publishedSlugs.has(article.slug)).map((article) => ({
      url: `https://www.pdcarcenter.com/articles/${article.slug}`,
      lastModified: new Date(article.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...publishedArticles.map((article) => ({
      url: `https://www.pdcarcenter.com/articles/${article.slug}`,
      lastModified: new Date(article.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
