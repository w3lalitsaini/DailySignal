import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { fetchCategories, fetchPublicArticles } from "@/lib/api";
import { updateSEO } from "@/lib/seo";
import type { ArticleItem, CategoryItem } from "@/types/editorial";

export default function CategoryPage() {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const [category, setCategory] = useState<CategoryItem | null>(null);
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchCategories(), fetchPublicArticles({ category: slug, limit: 30 })])
      .then(([cats, res]) => {
        const found = cats.find((c) => c.slug === slug);
        if (!found) {
          navigate("/404", { replace: true });
          return;
        }
        setCategory(found);
        setArticles(res.articles);
        updateSEO({
          title: `${found.name} Dispatches`,
          description: found.description,
          keywords: found.keywords
        });
      })
      .finally(() => setLoading(false));
  }, [slug, navigate]);

  if (loading || !category) {
    return <div className="max-w-7xl mx-auto px-4 py-14 text-sm text-[#57534e]">Loading category...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-10 pb-6 border-b border-[#e7e5e0] dark:border-[#262c36]">
        <span className="text-[11px] font-mono uppercase tracking-wider text-teal-700 dark:text-teal-400 font-semibold">
          Editorial Vertical
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold mt-1 mb-2">{category.name}</h1>
        <p className="text-sm sm:text-base text-[#57534e] dark:text-[#8b949e] max-w-2xl">{category.description}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((art) => (
          <ArticleCard key={art.slug} article={art} />
        ))}
      </div>
    </div>
  );
}
