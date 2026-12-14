import type { Metadata } from "next";
import React from "react";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { fetchPublicArticles } from "@/lib/api";

export const revalidate = 60;

export async function generateMetadata({
  params
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag } = await params;
  const decoded = decodeURIComponent(tag);
  return {
    title: `#${decoded} — Tagged Dispatches`,
    description: `Articles and engineering analysis tagged with #${decoded} on DailySignal.`
  };
}

export default async function TagPage({
  params
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  const decoded = decodeURIComponent(tag);
  const { articles } = await fetchPublicArticles({ tag: decoded, limit: 30 });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-10 pb-6 border-b border-stone-200">
        <span className="text-[11px] font-mono uppercase tracking-wider text-amber-700 font-semibold">
          Topic Tag
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-950 mt-1">
          #{decoded}
        </h1>
      </div>

      {articles.length === 0 ? (
        <p className="text-sm text-stone-500">No published dispatches found for this tag.</p>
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
