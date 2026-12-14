import type { Metadata } from "next";
import Link from "next/link";
import React from "react";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { fetchCategories, fetchPublicArticles } from "@/lib/api";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "All Dispatches & Archive",
  description: "Explore the complete DailySignal archive of engineering analysis, AI research, cybersecurity, and digital culture."
};

export default async function ArticlesPage({
  searchParams
}: {
  searchParams: Promise<{ page?: string; category?: string; sort?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const category = sp.category || "all";
  const sort = sp.sort || "newest";

  const [{ articles, total, totalPages }, categories] = await Promise.all([
    fetchPublicArticles({ page, limit: 12, category, sort }),
    fetchCategories()
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8 pb-6 border-b border-stone-200">
        <span className="text-[11px] font-mono uppercase tracking-wider text-amber-700 font-semibold">
          Editorial Archive
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-950 mt-1 mb-2">
          All Dispatches ({total})
        </h1>
        <p className="text-sm text-stone-600">
          In-depth reporting, engineering guides, and investigative analysis across our publication verticals.
        </p>

        <div className="flex flex-wrap items-center justify-between gap-4 mt-6">
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/articles?sort=${sort}`}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                category === "all"
                  ? "bg-stone-900 text-white border-stone-900"
                  : "bg-white text-stone-700 border-stone-200 hover:bg-stone-50"
              }`}
            >
              All
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/articles?category=${cat.slug}&sort=${sort}`}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                  category === cat.slug
                    ? "bg-stone-900 text-white border-stone-900"
                    : "bg-white text-stone-700 border-stone-200 hover:bg-stone-50"
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-stone-500">Sort:</span>
            {[
              { id: "newest", label: "Newest" },
              { id: "oldest", label: "Oldest" },
              { id: "popular", label: "Popular" }
            ].map((s) => (
              <Link
                key={s.id}
                href={`/articles?category=${category}&sort=${s.id}`}
                className={`px-2.5 py-1 rounded border ${
                  sort === s.id ? "bg-amber-50 text-amber-800 border-amber-300 font-semibold" : "border-stone-200 text-stone-600"
                }`}
              >
                {s.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {articles.length === 0 ? (
        <div className="py-16 text-center text-sm text-stone-500">No dispatches matched this filter.</div>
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
              href={`/articles?page=${p}&category=${category}&sort=${sort}`}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${
                p === page ? "bg-stone-900 text-white border-stone-900" : "bg-white text-stone-700 border-stone-200"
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
