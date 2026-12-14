import type { MetadataRoute } from "next";
import { API_BASE_URL, SITE_URL } from "@/lib/api";
import { articles as legacyArticles } from "@/data/articles";
import { categories as legacyCategories } from "@/data/categories";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "",
    "/articles",
    "/trending",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/disclaimer",
    "/cookies"
  ].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.7
  }));

  try {
    const res = await fetch(`${API_BASE_URL}/public/sitemap-data`, { next: { revalidate: 300 } });
    if (res.ok) {
      const json = (await res.json()) as {
        data: {
          articles: Array<{ slug: string; updatedAt?: string; publishedAt?: string }>;
          categories: Array<{ slug: string; updatedAt?: string }>;
        };
      };
      const articleRoutes = json.data.articles.map((a) => ({
        url: `${SITE_URL}/article/${a.slug}`,
        lastModified: new Date(a.updatedAt || a.publishedAt || Date.now()),
        changeFrequency: "weekly" as const,
        priority: 0.9
      }));
      const categoryRoutes = json.data.categories.map((c) => ({
        url: `${SITE_URL}/category/${c.slug}`,
        lastModified: new Date(c.updatedAt || Date.now()),
        changeFrequency: "weekly" as const,
        priority: 0.8
      }));
      return [...staticRoutes, ...categoryRoutes, ...articleRoutes];
    }
  } catch {
    // Fallback when API is offline during static build
  }

  const fallbackArticles = legacyArticles.map((a) => ({
    url: `${SITE_URL}/article/${a.slug}`,
    lastModified: new Date(a.updatedAt || a.publishedAt),
    changeFrequency: "weekly" as const,
    priority: 0.9
  }));
  const fallbackCategories = legacyCategories.map((c) => ({
    url: `${SITE_URL}/category/${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8
  }));

  return [...staticRoutes, ...fallbackCategories, ...fallbackArticles];
}
