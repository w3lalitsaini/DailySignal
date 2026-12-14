import type { Metadata } from "next";
import React from "react";
import { Flame } from "lucide-react";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { fetchTrendingArticles } from "@/lib/api";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Trending Dispatches",
  description: "Most-read engineering deep dives, security investigations, and digital culture dispatches on DailySignal."
};

export default async function TrendingPage() {
  const articles = await fetchTrendingArticles();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-10 pb-6 border-b border-stone-200">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700 mb-2">
          <Flame className="w-4 h-4" /> Trending Dispatch
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-950">
          Most Read &amp; Featured Stories
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((art, idx) => (
          <ArticleCard key={art.slug} article={art} rankNumber={idx + 1} />
        ))}
      </div>
    </div>
  );
}
