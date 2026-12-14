import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Flame, Layers, Megaphone } from "lucide-react";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { ArticleHero } from "@/components/articles/ArticleHero";
import { fetchHomeData, SITE_URL } from "@/lib/api";

export const revalidate = 60;

export default async function HomePage() {
  const { featured, trending, latest, categories, announcement } = await fetchHomeData();
  const secondary = latest.slice(0, 5);
  const latestGrid = latest.filter((a) => a.slug !== featured?.slug).slice(0, 9);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "DailySignal",
        url: SITE_URL,
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/search?q={search_term_string}`,
          "query-input": "required name=search_term_string"
        }
      },
      {
        "@type": "Organization",
        name: "DailySignal",
        url: SITE_URL
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {announcement && announcement.isActive !== false && (
        <div className="bg-stone-900 text-stone-100 text-xs py-2 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center">
            <Megaphone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold text-[10px] uppercase tracking-wider">
              {announcement.badge}
            </span>
            <Link href={announcement.link} className="hover:underline truncate">
              {announcement.text}
            </Link>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12">
        <ArticleHero article={featured} secondaryArticles={secondary} />

        {/* Trending Dispatches */}
        <section aria-label="Trending Dispatches" className="mb-14 sm:mb-16">
          <div className="flex items-center justify-between pb-3 mb-5 border-b border-stone-200">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded bg-amber-500/10 text-amber-600">
                <Flame className="w-4 h-4" />
              </span>
              <h2 className="text-xs font-bold uppercase tracking-wider font-sans text-stone-900">
                Trending Dispatches &amp; Vlogs
              </h2>
            </div>
            <Link href="/trending" className="text-xs font-semibold text-amber-700 hover:underline flex items-center gap-1">
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {trending.map((art, index) => (
              <ArticleCard key={art.slug} article={art} layout="vertical" rankNumber={index + 1} />
            ))}
          </div>
        </section>

        {/* Curated Fields of Inquiry */}
        <section aria-label="Explore Categories" className="mb-14 sm:mb-16">
          <div className="flex items-center justify-between pb-3 mb-5 border-b border-stone-200">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded bg-blue-500/10 text-blue-600">
                <Layers className="w-4 h-4" />
              </span>
              <h2 className="text-xs font-bold uppercase tracking-wider font-sans text-stone-900">
                Curated Fields of Inquiry
              </h2>
            </div>
            <span className="text-[11px] text-stone-400 font-mono hidden sm:inline">
              {categories.length} Specialized Verticals
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/category/${cat.slug}`}
                className="group relative rounded-xl border border-stone-200 overflow-hidden bg-stone-900 h-32 sm:h-36 flex flex-col justify-end p-3 hover:shadow-md transition-all"
              >
                {cat.image && (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover opacity-45 group-hover:opacity-60 group-hover:scale-105 transition-all duration-300"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/60 to-transparent" />
                <div className="relative z-10">
                  <span className="text-[9px] uppercase font-mono font-bold text-amber-400 tracking-wider">
                    {cat.articleCount ?? 0} Dispatches
                  </span>
                  <h3 className="font-serif text-sm font-semibold text-white">{cat.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Latest Dispatches */}
        <section aria-label="Latest Dispatches">
          <div className="flex items-center justify-between pb-3 mb-5 border-b border-stone-200">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded bg-stone-200 text-stone-800">
                <BookOpen className="w-4 h-4" />
              </span>
              <h2 className="text-xs font-bold uppercase tracking-wider font-sans text-stone-900">
                Latest Engineering &amp; Culture Dispatches
              </h2>
            </div>
            <Link href="/articles" className="text-xs font-semibold text-amber-700 hover:underline flex items-center gap-1">
              <span>Explore Archive</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestGrid.map((art) => (
              <ArticleCard key={art.slug} article={art} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
