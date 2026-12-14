import { markdown as sellCarUnderFinance } from "@/content/articles/sell-car-under-finance";
import { markdown as usedCarInspection } from "@/content/articles/used-car-7-point-inspection";
import { parseArticleMarkdown, readArticleSlug, type PublishedGuide } from "@/lib/article-markdown";

// Add a future article by copying content/articles/<slug>.ts and appending it here.
// Each file is Markdown with title, slug, meta_description, category and date_published.
const sources = [sellCarUnderFinance, usedCarInspection];
export const publishedArticleSlugs = sources.map((source) => readArticleSlug(source));

export const publishedArticles: PublishedGuide[] = sources.map((source) => parseArticleMarkdown(source, publishedArticleSlugs));

export function getPublishedArticle(slug: string) {
  return publishedArticles.find((article) => article.slug === slug) ?? null;
}
