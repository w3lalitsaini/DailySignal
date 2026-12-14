"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { CategoryBadge } from "@/components/ui/Badge";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { BookmarkButton } from "./BookmarkButton";
import type { ArticleItem, AuthorSummary } from "@/types/editorial";

export function ArticleHero({
  article,
  secondaryArticles = []
}: {
  article: ArticleItem | null;
  secondaryArticles?: ArticleItem[];
}) {
  if (!article) return null;

  const author =
    typeof article.primaryAuthorId === "object" && article.primaryAuthorId !== null
      ? (article.primaryAuthorId as AuthorSummary)
      : null;

  return (
    <section aria-label="Featured Dispatch" className="mb-14 sm:mb-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        <div className="lg:col-span-8 group rounded-2xl border border-stone-200 bg-white overflow-hidden shadow-xs">
          <Link href={`/article/${article.slug}`} className="block relative aspect-[16/9] bg-stone-100 overflow-hidden">
            <OptimizedImage
              src={article.heroImage}
              alt={article.heroImageAlt || article.title}
              width={1400}
              priority
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
            />
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider bg-stone-950/90 text-amber-400">
                Cover Story
              </span>
              <CategoryBadge categorySlug={article.categorySlug} size="sm" />
            </div>
            <div className="absolute top-4 right-4">
              <BookmarkButton slug={article.slug} title={article.title} />
            </div>
          </Link>

          <div className="p-6 sm:p-8">
            <Link href={`/article/${article.slug}`}>
              <h1 className="font-serif text-2xl sm:text-4xl font-semibold text-stone-950 tracking-tight leading-tight group-hover:text-amber-800 transition-colors mb-3">
                {article.title}
              </h1>
            </Link>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed mb-5">
              {article.excerpt}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-stone-100 text-xs text-stone-500">
              <div className="flex items-center gap-2.5">
                {author?.avatar && (
                  <img src={author.avatar} alt={author.name} className="w-7 h-7 rounded-full object-cover" />
                )}
                <div>
                  <span className="font-semibold text-stone-900">{author?.name || "DailySignal Editorial"}</span>
                  {author?.role && <span className="text-stone-400 ml-1.5">&bull; {author.role}</span>}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {article.readingTime}
                </span>
                <Link
                  href={`/article/${article.slug}`}
                  className="inline-flex items-center gap-1 font-semibold text-amber-700 hover:underline"
                >
                  Read Dispatch <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
          <div>
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-stone-200">
              <h2 className="text-xs font-bold uppercase tracking-wider text-stone-900">
                Editor&apos;s Brief
              </h2>
              <Link href="/articles" className="text-[11px] font-semibold text-amber-700 hover:underline">
                Archive
              </Link>
            </div>
            <div className="divide-y divide-stone-100">
              {secondaryArticles.slice(0, 5).map((item) => (
                <article key={item.slug} className="py-3.5 first:pt-0 last:pb-0 group">
                  <div className="flex items-center gap-2 mb-1">
                    <CategoryBadge categorySlug={item.categorySlug} size="sm" />
                    <span className="text-[11px] text-stone-400">{item.readingTime}</span>
                  </div>
                  <Link href={`/article/${item.slug}`}>
                    <h3 className="font-serif text-sm sm:text-base font-semibold text-stone-900 group-hover:text-amber-800 transition-colors line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
