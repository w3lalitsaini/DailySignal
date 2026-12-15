import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArticleDetailClient } from "@/components/articles/ArticleDetailClient";
import { fetchArticleBySlug, SITE_URL } from "@/lib/api";
import { updateSEO } from "@/lib/seo";
import type { ArticleItem, AuthorSummary } from "@/types/editorial";

export default function ArticleDetailPage() {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState<ArticleItem | null>(null);
  const [related, setRelated] = useState<ArticleItem[]>([]);
  const [adjacent, setAdjacent] = useState<{ prev: ArticleItem | null; next: ArticleItem | null }>({
    prev: null,
    next: null
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    fetchArticleBySlug(slug)
      .then((data) => {
        if (!data) {
          navigate("/404", { replace: true });
          return;
        }
        if (data.redirectTo) {
          navigate(`/article/${data.redirectTo}`, { replace: true });
          return;
        }
        if (!data.article) {
          navigate("/404", { replace: true });
          return;
        }
        const art = data.article;
        setArticle(art);
        setRelated(data.related || []);
        setAdjacent(data.adjacent || { prev: null, next: null });

        const author =
          typeof art.primaryAuthorId === "object" && art.primaryAuthorId !== null
            ? (art.primaryAuthorId as AuthorSummary)
            : null;

        updateSEO({
          title: art.seo?.metaTitle || art.title,
          description: art.seo?.metaDescription || art.excerpt,
          keywords: art.tagNames,
          canonicalUrl: art.seo?.canonicalUrl || `${SITE_URL}/article/${art.slug}`,
          ogType: "article",
          image: art.seo?.ogImage || art.heroImage,
          publishedAt: art.publishedAt,
          updatedAt: art.updatedAt || art.publishedAt,
          authorName: author?.name,
          noIndex: art.seo?.noIndex,
          schema: {
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "NewsArticle",
                headline: art.title,
                description: art.excerpt,
                image: [art.heroImage],
                datePublished: art.publishedAt,
                dateModified: art.updatedAt || art.publishedAt,
                author: [{ "@type": "Person", name: author?.name || "DailySignal Editorial" }],
                publisher: { "@type": "Organization", name: "DailySignal", url: SITE_URL },
                mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}/article/${art.slug}` }
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
                  {
                    "@type": "ListItem",
                    position: 2,
                    name: art.categorySlug.replace(/-/g, " "),
                    item: `${SITE_URL}/category/${art.categorySlug}`
                  },
                  { "@type": "ListItem", position: 3, name: art.title, item: `${SITE_URL}/article/${art.slug}` }
                ]
              }
            ]
          }
        });
      })
      .finally(() => setLoading(false));
  }, [slug, navigate]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-14 space-y-6 animate-pulse">
        <div className="h-10 w-3/4 rounded bg-stone-200/70 dark:bg-slate-800/60" />
        <div className="h-80 rounded-2xl bg-stone-200/70 dark:bg-slate-800/60" />
      </div>
    );
  }

  if (!article) return null;

  return <ArticleDetailClient article={article} related={related} adjacent={adjacent} />;
}
