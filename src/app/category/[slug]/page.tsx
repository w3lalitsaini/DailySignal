import type { Metadata } from "next";
import { notFound } from "next/navigation";
import React from "react";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { fetchCategories, fetchPublicArticles } from "@/lib/api";

export const revalidate = 60;

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const categories = await fetchCategories();
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) return { title: "Category" };
  return {
    title: `${cat.name} Dispatches`,
    description: cat.description,
    keywords: cat.keywords
  };
}

export default async function CategoryPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [categories, { articles }] = await Promise.all([
    fetchCategories(),
    fetchPublicArticles({ category: slug, limit: 30 })
  ]);

  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-10 pb-6 border-b border-stone-200">
        <span className="text-[11px] font-mono uppercase tracking-wider text-amber-700 font-semibold">
          Editorial Vertical
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-950 mt-1 mb-2">
          {category.name}
        </h1>
        <p className="text-sm sm:text-base text-stone-600 max-w-2xl">{category.description}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((art) => (
          <ArticleCard key={art.slug} article={art} />
        ))}
      </div>
    </div>
  );
}
