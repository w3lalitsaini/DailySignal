import React, { useEffect, useState } from "react";
import { Flame } from "lucide-react";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { fetchTrendingArticles } from "@/lib/api";
import { updateSEO } from "@/lib/seo";
import type { ArticleItem } from "@/types/editorial";

export default function TrendingPage() {
  const [articles, setArticles] = useState<ArticleItem[]>([]);

  useEffect(() => {
    updateSEO({
      title: "Trending Dispatches",
      description: "Most-read engineering deep dives, security investigations, and digital culture dispatches on DailySignal."
    });
    fetchTrendingArticles().then(setArticles).catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-10 pb-6 border-b border-[#e7e5e0] dark:border-[#262c36]">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-2">
          <Flame className="w-4 h-4" /> Trending Dispatch
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold">Most Read &amp; Featured Stories</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((art, idx) => (
          <ArticleCard key={art.slug} article={art} rankNumber={idx + 1} />
        ))}
      </div>
    </div>
  );
}
