import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { fetchPublicArticles } from "@/lib/api";
import { updateSEO } from "@/lib/seo";
import type { ArticleItem } from "@/types/editorial";

export default function TagPage() {
  const { tag = "" } = useParams();
  const decoded = decodeURIComponent(tag);
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    updateSEO({
      title: `#${decoded} — Tagged Dispatches`,
      description: `Articles and engineering analysis tagged with #${decoded} on DailySignal.`
    });
    setLoading(true);
    fetchPublicArticles({ tag: decoded, limit: 30 })
      .then((res) => setArticles(res.articles))
      .finally(() => setLoading(false));
  }, [decoded]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-10 pb-6 border-b border-[#e7e5e0] dark:border-[#262c36]">
        <span className="text-[11px] font-mono uppercase tracking-wider text-teal-700 dark:text-teal-400 font-semibold">
          Topic Tag
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold mt-1">#{decoded}</h1>
      </div>

      {loading ? (
        <p className="text-sm text-[#57534e]">Loading...</p>
      ) : articles.length === 0 ? (
        <p className="text-sm text-[#57534e]">No published dispatches found for this tag.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((art) => (
            <ArticleCard key={art.slug} article={art} />
          ))}
        </div>
      )}
    </div>
  );
}
