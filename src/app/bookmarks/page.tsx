"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Trash2 } from "lucide-react";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { useAuth } from "@/context/AuthContext";
import { useBookmarks } from "@/context/BookmarkContext";
import { apiFetch } from "@/lib/api";
import { articles as legacyArticles } from "@/data/articles";
import type { ArticleItem } from "@/types/editorial";

export default function BookmarksPage() {
  const { bookmarks, clearBookmarks } = useBookmarks();
  const { isAuthenticated } = useAuth();
  const [savedArticles, setSavedArticles] = useState<ArticleItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      apiFetch<{ bookmarks: ArticleItem[] }>("/account/bookmarks")
        .then((res) => setSavedArticles(res.data.bookmarks))
        .catch(() => setSavedArticles([]))
        .finally(() => setLoading(false));
      return;
    }

    if (bookmarks.length === 0) {
      setSavedArticles([]);
      setLoading(false);
      return;
    }

    // Fetch from public API or fallback to legacy dataset for guest slugs
    Promise.all(
      bookmarks.map((slug) =>
        apiFetch<{ article?: ArticleItem }>(`/public/articles/${encodeURIComponent(slug)}`)
          .then((r) => r.data.article || null)
          .catch(() => {
            const leg = legacyArticles.find((a) => a.slug === slug);
            if (!leg) return null;
            return {
              slug: leg.slug,
              title: leg.title,
              excerpt: leg.excerpt,
              categorySlug: leg.category,
              tagNames: leg.tags,
              heroImage: leg.heroImage,
              heroImageAlt: leg.heroImageAlt,
              readingTime: leg.readingTime,
              wordCount: leg.wordCount,
              publishedAt: leg.publishedAt
            } as ArticleItem;
          })
      )
    )
      .then((items) => setSavedArticles(items.filter(Boolean) as ArticleItem[]))
      .finally(() => setLoading(false));
  }, [bookmarks, isAuthenticated]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-stone-200">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700 mb-1">
            <Bookmark className="w-4 h-4" /> Reading List
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-950">
            Saved Bookmarks ({savedArticles.length})
          </h1>
          {!isAuthenticated && bookmarks.length > 0 && (
            <p className="text-xs text-stone-500 mt-1">
              <Link href="/login" className="underline text-amber-700 font-semibold">Sign in</Link> to synchronize these bookmarks across devices.
            </p>
          )}
        </div>

        {savedArticles.length > 0 && !isAuthenticated && (
          <button
            onClick={clearBookmarks}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear All
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-sm text-stone-500">Loading saved dispatches...</p>
      ) : savedArticles.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-stone-200 bg-white p-8">
          <Bookmark className="w-8 h-8 text-stone-300 mx-auto mb-3" />
          <h2 className="font-serif text-xl font-semibold text-stone-900 mb-2">No saved bookmarks yet</h2>
          <p className="text-xs text-stone-500 mb-4">Click the bookmark icon on any article to save it for later reading.</p>
          <Link href="/articles" className="inline-block px-5 py-2.5 rounded-lg bg-stone-900 text-white text-xs font-semibold">
            Browse Archive
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedArticles.map((art) => (
            <ArticleCard key={art.slug} article={art} />
          ))}
        </div>
      )}
    </div>
  );
}
