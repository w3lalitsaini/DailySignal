import React from "react";
import { Link } from "react-router-dom";
import { Activity, ArrowUpRight, BarChart3, Bookmark, Eye, FileText, Layers, Mail, TrendingUp } from "lucide-react";
import type { ArticleItem } from "@/types/editorial";

export interface AdminAnalyticsData {
  daily: Array<{ date: string; eventType: string; count: number }>;
  topArticles: ArticleItem[];
  articlesByCategory: Array<{ _id: string; count: number; views?: number }>;
  articlesByStatus: Array<{ _id: string; count: number }>;
  subscriberBreakdown: Array<{ _id: string; count: number }>;
  contactBreakdown: Array<{ _id: string; count: number }>;
  commentBreakdown: Array<{ _id: string; count: number }>;
  totals: { totalViews: number; totalBookmarks: number; totalWords: number };
}

function HorizontalBarChart({
  title,
  subtitle,
  icon,
  items,
  colorClass = "bg-teal-600 dark:bg-teal-400"
}: {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  items: Array<{ label: string; value: number; sub?: string }>;
  colorClass?: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  const sum = items.reduce((acc, i) => acc + i.value, 0);

  return (
    <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#e7e5e0] dark:border-[#262c36]">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-[#f3f1eb] dark:bg-[#161b22] text-teal-700 dark:text-teal-400">{icon}</span>
          <div>
            <h3 className="font-serif text-base font-semibold leading-tight">{title}</h3>
            {subtitle && <p className="text-[11px] text-[#57534e] dark:text-[#8b949e]">{subtitle}</p>}
          </div>
        </div>
        <span className="text-[11px] font-mono text-[#57534e] dark:text-[#8b949e]">{sum.toLocaleString()} total</span>
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-[#57534e] dark:text-[#8b949e] py-6 text-center">No data recorded yet.</p>
      ) : (
        <div className="space-y-3.5">
          {items.map((item) => {
            const pct = Math.max(2, Math.round((item.value / max) * 100));
            const share = sum > 0 ? Math.round((item.value / sum) * 100) : 0;
            return (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-medium capitalize truncate">{item.label}</span>
                  <span className="font-mono text-[#57534e] dark:text-[#8b949e] shrink-0">
                    <strong className="text-[#141413] dark:text-[#f0f6fc]">{item.value.toLocaleString()}</strong>
                    {item.sub ? ` · ${item.sub}` : ` (${share}%)`}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#f3f1eb] dark:bg-[#161b22] overflow-hidden">
                  <div className={`h-full rounded-full ${colorClass} transition-all duration-500`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function DailyTrafficChart({ daily }: { daily: AdminAnalyticsData["daily"] }) {
  const dateMap = new Map<string, { total: number; views: number; searches: number; other: number }>();
  for (const row of daily) {
    const cur = dateMap.get(row.date) || { total: 0, views: 0, searches: 0, other: 0 };
    cur.total += row.count;
    if (row.eventType === "page_view" || row.eventType === "article_view") cur.views += row.count;
    else if (row.eventType === "search") cur.searches += row.count;
    else cur.other += row.count;
    dateMap.set(row.date, cur);
  }

  const days = Array.from(dateMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-14);
  const maxVal = Math.max(1, ...days.map(([, v]) => v.total));
  const totalPeriodEvents = days.reduce((acc, [, v]) => acc + v.total, 0);

  return (
    <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-5 sm:p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#e7e5e0] dark:border-[#262c36]">
        <div className="flex items-center gap-2.5">
          <span className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400">
            <TrendingUp className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-serif text-lg font-semibold">Website Traffic &amp; Reader Activity</h3>
            <p className="text-[11px] text-[#57534e] dark:text-[#8b949e]">
              Last 14 active days &middot; {totalPeriodEvents.toLocaleString()} recorded events
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-[11px] font-mono text-[#57534e] dark:text-[#8b949e]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-teal-600 dark:bg-teal-400" /> Views
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 dark:bg-amber-400" /> Searches &amp; Actions
          </span>
        </div>
      </div>

      {days.length === 0 ? (
        <div className="py-12 text-center text-xs text-[#57534e] dark:text-[#8b949e]">
          No daily traffic events recorded yet. Events populate automatically as readers open articles and search.
        </div>
      ) : (
        <div className="flex items-end gap-2 sm:gap-3 h-52 pt-6">
          {days.map(([date, val]) => {
            const totalHeight = Math.max(10, Math.round((val.total / maxVal) * 100));
            const viewShare = val.total > 0 ? Math.round((val.views / val.total) * 100) : 100;
            return (
              <div key={date} className="flex-1 flex flex-col items-center gap-1.5 group min-w-0">
                <div className="text-[10px] font-mono font-semibold text-teal-700 dark:text-teal-300 opacity-0 group-hover:opacity-100 transition">
                  {val.total}
                </div>
                <div className="w-full flex items-end justify-center h-36">
                  <div
                    className="w-full max-w-[32px] rounded-t-lg overflow-hidden flex flex-col-reverse bg-[#f3f1eb] dark:bg-[#161b22] transition-all group-hover:ring-2 group-hover:ring-teal-500/40"
                    style={{ height: `${totalHeight}%` }}
                    title={`${date}: ${val.total} total (${val.views} views, ${val.searches + val.other} searches/actions)`}
                  >
                    <div className="w-full bg-teal-600 dark:bg-teal-400" style={{ height: `${viewShare}%` }} />
                    <div className="w-full bg-amber-500 dark:bg-amber-400" style={{ height: `${100 - viewShare}%` }} />
                  </div>
                </div>
                <span className="text-[10px] font-mono text-[#57534e] dark:text-[#8b949e] truncate">
                  {date.slice(5)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function AnalyticsCharts({ data }: { data: AdminAnalyticsData | null }) {
  if (!data) {
    return (
      <div className="p-8 rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] text-xs text-[#57534e] dark:text-[#8b949e] flex items-center gap-3">
        <span className="w-4 h-4 rounded-full border-2 border-teal-600 border-t-transparent animate-spin" />
        <span>Loading live website &amp; content analytics...</span>
      </div>
    );
  }

  const totalArticlesCount = data.articlesByStatus.reduce((acc, s) => acc + s.count, 0);
  const avgViewsPerArticle =
    totalArticlesCount > 0 ? Math.round(data.totals.totalViews / totalArticlesCount) : 0;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-teal-200/70 dark:border-teal-900/60 bg-gradient-to-br from-teal-50/60 to-white dark:from-teal-950/30 dark:to-[#131820] flex items-center gap-4">
          <div className="p-3 rounded-xl bg-teal-700 text-white shadow-xs">
            <Eye className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#57534e] dark:text-[#8b949e]">
              Total Article Views
            </div>
            <div className="font-serif text-2xl sm:text-3xl font-bold text-[#141413] dark:text-[#f0f6fc]">
              {data.totals.totalViews.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-400">
            <Bookmark className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#57534e] dark:text-[#8b949e]">
              Total Bookmarks
            </div>
            <div className="font-serif text-2xl sm:text-3xl font-bold">
              {data.totals.totalBookmarks.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#57534e] dark:text-[#8b949e]">
              Published Words
            </div>
            <div className="font-serif text-2xl sm:text-3xl font-bold">
              {data.totals.totalWords.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#57534e] dark:text-[#8b949e]">
              Avg Views / Article
            </div>
            <div className="font-serif text-2xl sm:text-3xl font-bold">
              {avgViewsPerArticle.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Website Daily Traffic Graph */}
      <DailyTrafficChart daily={data.daily} />

      {/* Top Articles Leaderboard */}
      <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-5 sm:p-6">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#e7e5e0] dark:border-[#262c36]">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            <h3 className="font-serif text-lg font-semibold">Top Performing Dispatches</h3>
          </div>
          <span className="text-[11px] font-mono text-[#57534e] dark:text-[#8b949e]">Ranked by live views</span>
        </div>
        {data.topArticles.length === 0 ? (
          <p className="text-xs text-[#57534e] dark:text-[#8b949e] py-4">No published articles yet.</p>
        ) : (
          <div className="divide-y divide-[#e7e5e0] dark:divide-[#262c36]">
            {data.topArticles.slice(0, 8).map((art, index) => (
              <div key={art.slug} className="py-3 flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-[#f3f1eb] dark:bg-[#161b22] font-mono font-bold text-[11px] flex items-center justify-center shrink-0">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <Link
                      to={`/article/${art.slug}`}
                      target="_blank"
                      className="font-semibold text-sm hover:text-teal-700 dark:hover:text-teal-400 inline-flex items-center gap-1 truncate max-w-full"
                    >
                      <span className="truncate">{art.title}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                    </Link>
                    <p className="text-[11px] text-[#57534e] dark:text-[#8b949e] capitalize">
                      {art.categorySlug.replace(/-/g, " ")} &middot; {art.readingTime}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0 font-mono">
                  <span className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-400 font-semibold">
                    <Eye className="w-3.5 h-3.5" /> {(art.viewCount ?? 0).toLocaleString()}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#57534e] dark:text-[#8b949e]">
                    <Bookmark className="w-3.5 h-3.5" /> {art.bookmarkCount ?? 0}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Separate Breakdown Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HorizontalBarChart
          title="Articles & Views by Category"
          subtitle="Editorial distribution across verticals"
          icon={<Layers className="w-4 h-4" />}
          items={data.articlesByCategory.map((c) => ({
            label: (c._id || "uncategorized").replace(/-/g, " "),
            value: c.count,
            sub: `${(c.views ?? 0).toLocaleString()} views`
          }))}
          colorClass="bg-teal-600 dark:bg-teal-400"
        />

        <HorizontalBarChart
          title="Publication Pipeline"
          subtitle="Drafts, review queue, and published"
          icon={<BarChart3 className="w-4 h-4" />}
          items={data.articlesByStatus.map((s) => ({
            label: (s._id || "draft").replace(/_/g, " "),
            value: s.count
          }))}
          colorClass="bg-emerald-600 dark:bg-emerald-400"
        />

        <HorizontalBarChart
          title="Category Views Share"
          subtitle="Total reader views per category"
          icon={<Eye className="w-4 h-4" />}
          items={data.articlesByCategory.map((c) => ({
            label: (c._id || "uncategorized").replace(/-/g, " "),
            value: c.views ?? 0
          }))}
          colorClass="bg-indigo-600 dark:bg-indigo-400"
        />

        <HorizontalBarChart
          title="Audience, Newsletter & Inbox"
          subtitle="Subscribers, contact messages, and comments"
          icon={<Mail className="w-4 h-4" />}
          items={[
            ...data.subscriberBreakdown.map((s) => ({ label: `Newsletter: ${s._id}`, value: s.count })),
            ...data.contactBreakdown.map((c) => ({ label: `Contacts: ${c._id}`, value: c.count })),
            ...data.commentBreakdown.map((cm) => ({ label: `Comments: ${cm._id}`, value: cm.count }))
          ]}
          colorClass="bg-amber-600 dark:bg-amber-400"
        />
      </div>
    </div>
  );
}
