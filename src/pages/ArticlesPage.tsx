import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { fetchCategories, fetchPublicArticles } from "@/lib/api";
import { updateSEO } from "@/lib/seo";
import type { ArticleItem, CategoryItem } from "@/types/editorial";

export default function ArticlesPage() {
  const [searchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const category = searchParams.get("category") || "all";
  const sort = searchParams.get("sort") || "newest";

  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    updateSEO({
      title: "All Dispatches & Archive",
      description: "Explore the complete DailySignal archive of engineering analysis, AI research, cybersecurity, and digital culture."
    });
    setLoading(true);
    Promise.all([fetchPublicArticles({ page, limit: 12, category, sort }), fetchCategories()])
      .then(([res, cats]) => {
        setArticles(res.articles);
        setTotal(res.total);
        setTotalPages(res.totalPages);
        setCategories(cats);
      })
      .finally(() => setLoading(false));
  }, [page, category, sort]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8 pb-6 border-b border-[#e7e5e0] dark:border-[#262c36]">
        <span className="text-[11px] font-mono uppercase tracking-wider text-teal-700 dark:text-teal-400 font-semibold">
          Editorial Archive
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold mt-1 mb-2">
          All Dispatches ({total})
        </h1>
        <p className="text-sm text-[#57534e] dark:text-[#8b949e]">
          In-depth reporting, engineering guides, and investigative analysis across our publication verticals.
        </p>

        <div className="flex flex-wrap items-center justify-between gap-4 mt-6">
          <div className="flex flex-wrap gap-2">
            <Link
              to={`/articles?sort=${sort}`}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                category === "all"
                  ? "bg-teal-700 text-white border-teal-700"
                  : "bg-white dark:bg-[#131820] border-[#e7e5e0] dark:border-[#262c36]"
              }`}
            >
              All
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/articles?category=${cat.slug}&sort=${sort}`}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                  category === cat.slug
                    ? "bg-teal-700 text-white border-teal-700"
                    : "bg-white dark:bg-[#131820] border-[#e7e5e0] dark:border-[#262c36]"
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#57534e] dark:text-[#8b949e]">Sort:</span>
            {[
              { id: "newest", label: "Newest" },
              { id: "oldest", label: "Oldest" },
              { id: "popular", label: "Popular" }
            ].map((s) => (
              <Link
                key={s.id}
                to={`/articles?category=${category}&sort=${s.id}`}
                className={`px-2.5 py-1 rounded border ${
                  sort === s.id
                    ? "bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border-teal-300 dark:border-teal-700 font-semibold"
                    : "border-[#e7e5e0] dark:border-[#262c36]"
                }`}
              >
                {s.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-72 rounded-xl bg-stone-200/70 dark:bg-slate-800/60" />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className="py-16 text-center text-sm text-[#57534e] dark:text-[#8b949e]">No dispatches matched this filter.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((art) => (
            <ArticleCard key={art.slug} article={art} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              to={`/articles?page=${p}&category=${category}&sort=${sort}`}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${
                p === page
                  ? "bg-teal-700 text-white border-teal-700"
                  : "bg-white dark:bg-[#131820] border-[#e7e5e0] dark:border-[#262c36]"
              }`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
