import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Clock, Sparkles } from "lucide-react";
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
    <section aria-label="Featured Dispatch" className="mb-12 sm:mb-16">
      {/* Editorial Masthead Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 mb-6 sm:mb-8 border-b border-[#e7e5e0] dark:border-[#262c36]">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-teal-700 dark:text-teal-400 font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Front Page Dispatch
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-semibold tracking-tight text-[#141413] dark:text-[#f0f6fc] mt-1">
            Engineering, AI &amp; Digital Culture
          </h2>
        </div>
        <Link
          to="/articles"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline shrink-0"
        >
          <span>Explore Archive</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Asymmetric Editorial Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        {/* Left 8 Cols: Cover Story */}
        <article className="lg:col-span-8 group rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] overflow-hidden shadow-xs flex flex-col">
          <Link to={`/article/${article.slug}`} className="block relative aspect-[16/9] overflow-hidden">
            <OptimizedImage
              src={article.heroImage}
              alt={article.heroImageAlt || article.title}
              width={1400}
              priority
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-teal-700 text-white shadow-xs">
                Cover Story
              </span>
              <CategoryBadge categorySlug={article.categorySlug} size="sm" />
            </div>
            <div className="absolute top-4 right-4">
              <BookmarkButton slug={article.slug} title={article.title} />
            </div>
          </Link>

          <div className="p-5 sm:p-8 flex-1 flex flex-col justify-between">
            <div>
              <Link to={`/article/${article.slug}`}>
                <h1 className="font-serif text-2xl sm:text-4xl font-semibold text-[#141413] dark:text-[#f0f6fc] tracking-tight leading-[1.15] group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors mb-3">
                  {article.title}
                </h1>
              </Link>
              <p className="text-sm sm:text-base text-[#57534e] dark:text-[#8b949e] leading-relaxed mb-5">
                {article.excerpt}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#e7e5e0] dark:border-[#262c36] text-xs text-[#57534e] dark:text-[#8b949e]">
              <div className="flex items-center gap-2.5">
                {author?.avatar && (
                  <img src={author.avatar} alt={author.name} loading="lazy" className="w-8 h-8 rounded-full object-cover" />
                )}
                <div>
                  <span className="font-semibold text-[#141413] dark:text-[#f0f6fc]">{author?.name || "DailySignal Editorial"}</span>
                  {author?.role && <span className="hidden sm:inline ml-1.5">&bull; {author.role}</span>}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {article.readingTime}
                </span>
                <Link
                  to={`/article/${article.slug}`}
                  className="inline-flex items-center gap-1 font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                >
                  Read Story <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </article>

        {/* Right 4 Cols: Numbered Editor's Brief */}
        <aside className="lg:col-span-4 rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#e7e5e0] dark:border-[#262c36]">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#141413] dark:text-[#f0f6fc]">
                Editor&apos;s Brief
              </h2>
              <Link to="/trending" className="text-[11px] font-semibold text-teal-700 dark:text-teal-400 hover:underline">
                Trending
              </Link>
            </div>

            <div className="divide-y divide-[#e7e5e0] dark:divide-[#262c36]">
              {secondaryArticles.slice(0, 5).map((item, idx) => (
                <article key={item.slug} className="py-3.5 first:pt-0 last:pb-0 group flex gap-3 items-start">
                  <span className="font-mono text-xs font-bold text-teal-700 dark:text-teal-400 pt-0.5 shrink-0">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <CategoryBadge categorySlug={item.categorySlug} size="sm" />
                      <span className="text-[11px] text-[#57534e] dark:text-[#8b949e]">{item.readingTime}</span>
                    </div>
                    <Link to={`/article/${item.slug}`}>
                      <h3 className="font-serif text-sm sm:text-[15px] font-semibold text-[#141413] dark:text-[#f0f6fc] group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors line-clamp-2 leading-snug">
                        {item.title}
                      </h3>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <Link
            to="/articles"
            className="mt-5 pt-4 border-t border-[#e7e5e0] dark:border-[#262c36] flex items-center justify-between text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
          >
            <span>View Full Editorial Archive</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </aside>
      </div>
    </section>
  );
}
