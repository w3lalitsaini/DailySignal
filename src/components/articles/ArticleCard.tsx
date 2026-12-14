"use client";

import React from "react";
import Link from "next/link";
import { Clock } from "lucide-react";
import { CategoryBadge } from "@/components/ui/Badge";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { BookmarkButton } from "./BookmarkButton";
import type { ArticleItem, AuthorSummary } from "@/types/editorial";

export function ArticleCard({
  article,
  layout = "vertical",
  rankNumber
}: {
  article: ArticleItem;
  layout?: "vertical" | "horizontal";
  rankNumber?: number;
}) {
  const author =
    typeof article.primaryAuthorId === "object" && article.primaryAuthorId !== null
      ? (article.primaryAuthorId as AuthorSummary)
      : null;

  const formattedDate = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      })
    : "";

  if (layout === "horizontal") {
    return (
      <article className="group flex flex-col sm:flex-row gap-4 sm:gap-6 p-4 rounded-xl border border-stone-200 bg-white hover:border-stone-300 hover:shadow-sm transition-all">
        <Link href={`/article/${article.slug}`} className="sm:w-56 shrink-0 aspect-[16/10] rounded-lg overflow-hidden bg-stone-100">
          <OptimizedImage
            src={article.heroImage}
            alt={article.heroImageAlt || article.title}
            width={600}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <CategoryBadge categorySlug={article.categorySlug} size="sm" />
              <BookmarkButton slug={article.slug} title={article.title} />
            </div>
            <Link href={`/article/${article.slug}`}>
              <h3 className="font-serif text-lg sm:text-xl font-semibold text-stone-900 group-hover:text-amber-800 transition-colors line-clamp-2 mb-2">
                {article.title}
              </h3>
            </Link>
            <p className="text-xs sm:text-sm text-stone-600 line-clamp-2 leading-relaxed mb-3">
              {article.excerpt}
            </p>
          </div>
          <div className="flex items-center justify-between text-[11px] text-stone-500 pt-2 border-t border-stone-100">
            <span className="font-medium text-stone-700">{author?.name || "DailySignal Editorial"}</span>
            <div className="flex items-center gap-2">
              <span>{formattedDate}</span>
              <span>&bull;</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" /> {article.readingTime}
              </span>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col rounded-xl border border-stone-200 bg-white overflow-hidden hover:border-stone-300 hover:shadow-sm transition-all">
      <Link href={`/article/${article.slug}`} className="relative aspect-[16/10] bg-stone-100 overflow-hidden">
        <OptimizedImage
          src={article.heroImage}
          alt={article.heroImageAlt || article.title}
          width={700}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {rankNumber !== undefined && (
          <span className="absolute top-2.5 left-2.5 w-7 h-7 rounded-full bg-stone-950/85 text-white font-mono text-xs font-bold flex items-center justify-center">
            {String(rankNumber).padStart(2, "0")}
          </span>
        )}
        <div className="absolute top-2.5 right-2.5">
          <BookmarkButton slug={article.slug} title={article.title} />
        </div>
      </Link>

      <div className="flex-1 p-4 flex flex-col justify-between">
        <div>
          <div className="mb-2">
            <CategoryBadge categorySlug={article.categorySlug} size="sm" />
          </div>
          <Link href={`/article/${article.slug}`}>
            <h3 className="font-serif text-base sm:text-lg font-semibold text-stone-900 group-hover:text-amber-800 transition-colors line-clamp-2 mb-2 leading-snug">
              {article.title}
            </h3>
          </Link>
          <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed mb-3 hidden sm:block">
            {article.excerpt}
          </p>
        </div>

        <div className="flex items-center justify-between text-[11px] text-stone-500 pt-2.5 border-t border-stone-100">
          <span className="font-medium text-stone-700 truncate max-w-[110px]">
            {author?.name || "Editorial"}
          </span>
          <span className="inline-flex items-center gap-1 shrink-0">
            <Clock className="w-3 h-3" /> {article.readingTime}
          </span>
        </div>
      </div>
    </article>
  );
}
