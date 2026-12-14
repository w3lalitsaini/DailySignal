"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { apiFetch } from "@/lib/api";
import { trackSearch } from "@/lib/analytics";
import type { ArticleItem } from "@/types/editorial";

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQ = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQ);
  const [results, setResults] = useState<ArticleItem[]>([]);
  const [suggestions, setSuggestions] = useState<Array<{ slug: string; title: string }>>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setQuery(initialQ);
    if (!initialQ.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    apiFetch<{ articles: ArticleItem[] }>(`/public/search?q=${encodeURIComponent(initialQ)}`)
      .then((res) => {
        setResults(res.data.articles);
        trackSearch(initialQ, res.data.articles.length);
      })
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, [initialQ]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      apiFetch<{ suggestions: Array<{ slug: string; title: string }> }>(
        `/public/search/suggestions?q=${encodeURIComponent(query.trim())}`
      )
        .then((res) => setSuggestions(res.data.suggestions))
        .catch(() => setSuggestions([]));
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="max-w-2xl mb-10">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-950 mb-4">
          Search Archive
        </h1>
        <form onSubmit={handleSubmit} className="relative flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles, topics, technologies..."
              className="w-full pl-10 pr-4 py-3 text-sm rounded-xl border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-stone-400"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800 cursor-pointer"
          >
            Search
          </button>
        </form>

        {suggestions.length > 0 && query.trim() !== initialQ && (
          <div className="mt-2 rounded-xl border border-stone-200 bg-white p-2 shadow-sm">
            {suggestions.map((s) => (
              <button
                key={s.slug}
                onClick={() => router.push(`/article/${s.slug}`)}
                className="block w-full text-left px-3 py-2 text-xs text-stone-700 hover:bg-stone-50 rounded-lg cursor-pointer"
              >
                {s.title}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <p className="text-sm text-stone-500">Searching...</p>
      ) : initialQ ? (
        <>
          <p className="text-xs text-stone-500 mb-6">
            Found <strong>{results.length}</strong> result(s) for &ldquo;{initialQ}&rdquo;
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((art) => (
              <ArticleCard key={art.slug} article={art} />
            ))}
          </div>
        </>
      ) : (
        <p className="text-sm text-stone-500">Enter a keyword above to search the DailySignal archive.</p>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-12 text-sm text-stone-500">Loading search...</div>}>
      <SearchContent />
    </Suspense>
  );
}
