import { articles as legacyArticles } from "@/data/articles";
import { authors as legacyAuthors } from "@/data/authors";
import { categories as legacyCategories } from "@/data/categories";
import { siteConfig } from "@/data/siteConfig";
import type { AnnouncementItem, ArticleItem, AuthorSummary, CategoryItem, SiteSettings } from "@/types/editorial";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

function resolveSiteUrl(): string {
  const raw = (import.meta.env.VITE_SITE_URL || "").trim();
  if (!raw) return typeof window !== "undefined" ? window.location.origin : "https://dailysignal.dev";
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    return new URL(withProtocol).origin;
  } catch {
    return "https://dailysignal.dev";
  }
}

export const SITE_URL = resolveSiteUrl();

function getCsrfTokenFromCookie(): string {
  if (typeof document === "undefined") return "";
  const match = document.cookie.match(/(?:^|;\s*)ds_csrf_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : "";
}

const TOKEN_STORAGE_KEY = "ds_access_token";
const REFRESH_STORAGE_KEY = "ds_refresh_token";
let inMemoryAccessToken: string | null = null;
let inMemoryRefreshToken: string | null = null;
let inMemoryCsrfToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function getAccessToken(): string | null {
  if (inMemoryAccessToken) return inMemoryAccessToken;
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (stored) {
      inMemoryAccessToken = stored;
      return stored;
    }
  }
  return null;
}

export function getRefreshToken(): string | null {
  if (inMemoryRefreshToken) return inMemoryRefreshToken;
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem(REFRESH_STORAGE_KEY);
    if (stored) {
      inMemoryRefreshToken = stored;
      return stored;
    }
  }
  return null;
}

export function setAccessToken(token: string | null, refreshToken?: string | null): void {
  inMemoryAccessToken = token;
  if (refreshToken !== undefined) inMemoryRefreshToken = refreshToken;
  if (typeof window !== "undefined") {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
    if (refreshToken !== undefined) {
      if (refreshToken) {
        localStorage.setItem(REFRESH_STORAGE_KEY, refreshToken);
      } else {
        localStorage.removeItem(REFRESH_STORAGE_KEY);
      }
    }
  }
}

export function setCsrfToken(token: string | null): void {
  inMemoryCsrfToken = token;
}

export async function tryRefreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const rt = getRefreshToken();
      const csrf = inMemoryCsrfToken || getCsrfTokenFromCookie();
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(csrf ? { "X-CSRF-Token": csrf } : {})
        },
        body: JSON.stringify(rt ? { refreshToken: rt } : {})
      });
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          setAccessToken(null, null);
        }
        return null;
      }
      const json = (await res.json()) as {
        success?: boolean;
        data?: { accessToken?: string; refreshToken?: string };
      };
      if (json.success && json.data?.accessToken) {
        setAccessToken(json.data.accessToken, json.data.refreshToken);
        return json.data.accessToken;
      }
      return null;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { _retried?: boolean } = {}
): Promise<{ success: boolean; data: T; message?: string; meta?: { page: number; limit: number; total: number; totalPages: number } }> {
  const { headers, _retried, ...rest } = options;
  const method = (rest.method || "GET").toUpperCase();
  const isMutation = !["GET", "HEAD", "OPTIONS"].includes(method);
  const csrfToken = isMutation ? inMemoryCsrfToken || getCsrfTokenFromCookie() : "";
  const accessToken = getAccessToken();
  const isFormData = typeof FormData !== "undefined" && rest.body instanceof FormData;

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    credentials: "include",
    headers: {
      ...(!isFormData ? { "Content-Type": "application/json" } : {}),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
      ...headers
    }
  });

  if (res.status === 401 && !_retried && !path.startsWith("/auth/")) {
    const newToken = await tryRefreshAccessToken();
    if (newToken) {
      return apiFetch<T>(path, { ...options, _retried: true });
    }
  }

  const json = await res.json().catch(() => ({
    success: false,
    error: { message: `Request failed with status ${res.status}` }
  }));

  if (!res.ok || !json.success) {
    const details = json?.error?.details as Record<string, string[] | undefined> | undefined;
    const firstDetail = details
      ? Object.values(details).flat().filter(Boolean).join(" ")
      : "";
    const errMsg = firstDetail || json?.error?.message || json?.message || `HTTP ${res.status}`;
    const err = new Error(errMsg) as Error & { code?: string; status?: number; details?: unknown };
    err.code = json?.error?.code;
    err.status = res.status;
    err.details = details;
    throw err;
  }

  return json;
}

function mapLegacyArticle(a: (typeof legacyArticles)[number]): ArticleItem {
  const authorObj = (legacyAuthors as unknown as Record<string, Omit<AuthorSummary, "slug">>)[a.authorId];
  return {
    id: a.id,
    legacyId: a.id,
    slug: a.slug,
    title: a.title,
    excerpt: a.excerpt,
    categorySlug: a.category,
    tagNames: a.tags,
    primaryAuthorId: authorObj
      ? { ...authorObj, slug: a.authorId }
      : { name: "DailySignal Editorial", slug: "editorial", role: "Editorial Desk" },
    featured: a.featured,
    trending: a.trending,
    heroImage: a.heroImage,
    heroImageAlt: a.heroImageAlt,
    heroImageCaption: a.heroImageCaption,
    readingTime: a.readingTime,
    wordCount: a.wordCount,
    publishedAt: a.publishedAt,
    updatedAt: a.updatedAt,
    content: a.content as ArticleItem["content"]
  };
}

export async function fetchHomeData(): Promise<{
  featured: ArticleItem | null;
  trending: ArticleItem[];
  latest: ArticleItem[];
  categories: CategoryItem[];
  announcement: AnnouncementItem | null;
  settings: SiteSettings | null;
}> {
  try {
    const res = await apiFetch<{
      featured: ArticleItem | null;
      trending: ArticleItem[];
      latest: ArticleItem[];
      categories: CategoryItem[];
      announcement: AnnouncementItem | null;
      settings: SiteSettings | null;
    }>("/public/home");
    return res.data;
  } catch {
    const mapped = legacyArticles.map(mapLegacyArticle);
    const featured = mapped.find((a) => a.featured) || mapped[0] || null;
    const trending = mapped.filter((a) => a.trending).slice(0, 4);
    const latest = mapped.filter((a) => a.slug !== featured?.slug).slice(0, 9);
    return {
      featured,
      trending,
      latest,
      categories: legacyCategories as CategoryItem[],
      announcement: siteConfig.announcement as unknown as AnnouncementItem,
      settings: null
    };
  }
}

export async function fetchPublicArticles(params: {
  page?: number;
  limit?: number;
  category?: string;
  tag?: string;
  sort?: string;
  q?: string;
}): Promise<{ articles: ArticleItem[]; total: number; totalPages: number; page: number }> {
  const sp = new URLSearchParams();
  if (params.page) sp.set("page", String(params.page));
  if (params.limit) sp.set("limit", String(params.limit));
  if (params.category && params.category !== "all") sp.set("category", params.category);
  if (params.tag) sp.set("tag", params.tag);
  if (params.sort) sp.set("sort", params.sort);
  if (params.q) sp.set("q", params.q);

  try {
    const res = await apiFetch<{ articles: ArticleItem[] }>(`/public/articles?${sp.toString()}`);
    return {
      articles: res.data.articles,
      total: res.meta?.total ?? res.data.articles.length,
      totalPages: res.meta?.totalPages ?? 1,
      page: res.meta?.page ?? 1
    };
  } catch {
    let list = legacyArticles.map(mapLegacyArticle);
    if (params.category && params.category !== "all") {
      list = list.filter((a) => a.categorySlug === params.category);
    }
    if (params.tag) {
      const t = params.tag.toLowerCase();
      list = list.filter((a) => a.tagNames.some((tag) => tag.toLowerCase() === t));
    }
    if (params.q) {
      const q = params.q.toLowerCase();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q) ||
          a.tagNames.some((tag) => tag.toLowerCase().includes(q))
      );
    }
    if (params.sort === "oldest") {
      list.sort((a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime());
    } else {
      list.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    }
    const page = params.page || 1;
    const limit = params.limit || 12;
    const sliced = list.slice((page - 1) * limit, page * limit);
    return {
      articles: sliced,
      total: list.length,
      totalPages: Math.max(1, Math.ceil(list.length / limit)),
      page
    };
  }
}

export async function fetchArticleBySlug(slug: string): Promise<{
  article?: ArticleItem;
  related?: ArticleItem[];
  adjacent?: { prev: ArticleItem | null; next: ArticleItem | null };
  redirectTo?: string;
} | null> {
  try {
    const res = await apiFetch<{
      article?: ArticleItem;
      related?: ArticleItem[];
      adjacent?: { prev: ArticleItem | null; next: ArticleItem | null };
      redirectTo?: string;
    }>(`/public/articles/${encodeURIComponent(slug)}`);
    return res.data;
  } catch {
    const idx = legacyArticles.findIndex((a) => a.slug === slug);
    if (idx === -1) return null;
    const mapped = legacyArticles.map(mapLegacyArticle);
    const article = mapped[idx]!;
    const related = mapped
      .filter((a) => a.slug !== slug && a.categorySlug === article.categorySlug)
      .slice(0, 3);
    return {
      article,
      related,
      adjacent: {
        prev: idx > 0 ? mapped[idx - 1]! : null,
        next: idx < mapped.length - 1 ? mapped[idx + 1]! : null
      }
    };
  }
}

export async function fetchCategories(): Promise<CategoryItem[]> {
  try {
    const res = await apiFetch<{ categories: CategoryItem[] }>("/public/categories");
    return res.data.categories;
  } catch {
    return legacyCategories as CategoryItem[];
  }
}

export async function fetchTrendingArticles(): Promise<ArticleItem[]> {
  try {
    const res = await apiFetch<{ articles: ArticleItem[] }>("/public/trending");
    return res.data.articles;
  } catch {
    return legacyArticles.filter((a) => a.trending).map(mapLegacyArticle);
  }
}
