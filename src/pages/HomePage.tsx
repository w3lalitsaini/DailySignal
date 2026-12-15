import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Flame, Layers, Megaphone } from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { ArticleHero } from "@/components/articles/ArticleHero";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { fetchHomeData, SITE_URL } from "@/lib/api";
import { updateSEO } from "@/lib/seo";
import type { AnnouncementItem, ArticleItem, CategoryItem } from "@/types/editorial";

export default function HomePage() {
  const [featured, setFeatured] = useState<ArticleItem | null>(null);
  const [trending, setTrending] = useState<ArticleItem[]>([]);
  const [latest, setLatest] = useState<ArticleItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [announcement, setAnnouncement] = useState<AnnouncementItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHomeData()
      .then((data) => {
        setFeatured(data.featured);
        setTrending(data.trending);
        setLatest(data.latest);
        setCategories(data.categories);
        setAnnouncement(data.announcement);
        updateSEO({
          title: "DailySignal — Independent Engineering, AI & Digital Culture Magazine",
          description:
            "In-depth engineering analysis, investigative cybersecurity reporting, AI systems architecture, and digital culture dispatches.",
          image: `${SITE_URL}/og-home.png`,
          ogType: "website",
          schema: {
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
              { "@type": "Organization", name: "DailySignal", url: SITE_URL }
            ]
          }
        });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-pulse">
        <div className="h-96 rounded-2xl bg-stone-200/70 dark:bg-slate-800/60" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-64 rounded-xl bg-stone-200/70 dark:bg-slate-800/60" />
          ))}
        </div>
      </div>
    );
  }

  const secondary = latest.slice(0, 5);
  const latestGrid = latest.filter((a) => a.slug !== featured?.slug).slice(0, 9);

  return (
    <>
      {announcement && announcement.isActive !== false && (
        <div className="bg-[#141413] dark:bg-[#161b22] text-stone-100 text-xs py-2 px-4 border-b border-stone-800">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center">
            <Megaphone className="w-3.5 h-3.5 text-teal-400 shrink-0" />
            <span className="px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-300 font-semibold text-[10px] uppercase tracking-wider">
              {announcement.badge}
            </span>
            <Link to={announcement.link} className="hover:underline truncate">
              {announcement.text}
            </Link>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <ArticleHero article={featured} secondaryArticles={secondary} />

        <AdSlot placement="header" />

        <section aria-label="Trending Dispatches" className="mb-14 sm:mb-16">
          <div className="flex items-center justify-between pb-3 mb-5 border-b border-[#e7e5e0] dark:border-[#262c36]">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded bg-teal-500/10 text-teal-700 dark:text-teal-400">
                <Flame className="w-4 h-4" />
              </span>
              <h2 className="text-xs font-bold uppercase tracking-wider font-sans">
                Trending Dispatches &amp; Vlogs
              </h2>
            </div>
            <Link to="/trending" className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline flex items-center gap-1">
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

        <section aria-label="Explore Categories" className="mb-14 sm:mb-16">
          <div className="flex items-center justify-between pb-3 mb-5 border-b border-[#e7e5e0] dark:border-[#262c36]">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded bg-teal-500/10 text-teal-700 dark:text-teal-400">
                <Layers className="w-4 h-4" />
              </span>
              <h2 className="text-xs font-bold uppercase tracking-wider font-sans">
                Curated Fields of Inquiry
              </h2>
            </div>
            <span className="text-[11px] text-[#57534e] dark:text-[#8b949e] font-mono hidden sm:inline">
              {categories.length} Specialized Verticals
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/category/${cat.slug}`}
                className="group relative rounded-xl border border-[#e7e5e0] dark:border-[#262c36] overflow-hidden bg-[#141413] h-32 sm:h-36 flex flex-col justify-end p-3 hover:shadow-md transition-all"
              >
                {cat.image && (
                  <div className="absolute inset-0 opacity-45 group-hover:opacity-60 transition-opacity">
                    <OptimizedImage
                      src={cat.image}
                      alt={cat.name}
                      width={500}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent" />
                <div className="relative z-10">
                  <span className="text-[9px] uppercase font-mono font-bold text-teal-300 tracking-wider">
                    {cat.articleCount ?? 0} Dispatches
                  </span>
                  <h3 className="font-serif text-sm font-semibold text-white">{cat.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <AdSlot placement="sidebar" />

        <section aria-label="Latest Dispatches">
          <div className="flex items-center justify-between pb-3 mb-5 border-b border-[#e7e5e0] dark:border-[#262c36]">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded bg-[#f3f1eb] dark:bg-[#161b22]">
                <BookOpen className="w-4 h-4" />
              </span>
              <h2 className="text-xs font-bold uppercase tracking-wider font-sans">
                Latest Engineering &amp; Culture Dispatches
              </h2>
            </div>
            <Link to="/articles" className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline flex items-center gap-1">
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

        <AdSlot placement="footer" />
      </div>
    </>
  );
}
