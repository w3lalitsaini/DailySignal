import React from "react";
import { BarChart3, Bookmark, Eye, Layers, Mail, TrendingUp } from "lucide-react";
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
  icon,
  items,
  colorClass = "bg-teal-600 dark:bg-teal-400"
}: {
  title: string;
  icon: React.ReactNode;
  items: Array<{ label: string; value: number; sub?: string }>;
  colorClass?: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));

  return (
    <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-5">
      <div className="flex items-center gap-2 pb-3 mb-4 border-b border-[#e7e5e0] dark:border-[#262c36]">
        <span className="text-teal-700 dark:text-teal-400">{icon}</span>
        <h3 className="font-serif text-base font-semibold">{title}</h3>
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-[#57534e] dark:text-[#8b949e] py-4">No data recorded yet.</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const pct = Math.round((item.value / max) * 100);
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium capitalize truncate max-w-[180px]">{item.label}</span>
                  <span className="font-mono text-[#57534e] dark:text-[#8b949e]">
                    {item.value} {item.sub ? `(${item.sub})` : ""}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#f3f1eb] dark:bg-[#161b22] overflow-hidden">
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
  // Aggregate counts by date across event types
  const dateMap = new Map<string, { total: number; views: number; searches: number }>();
  for (const row of daily) {
    const cur = dateMap.get(row.date) || { total: 0, views: 0, searches: 0 };
    cur.total += row.count;
    if (row.eventType === "page_view" || row.eventType === "article_view") cur.views += row.count;
    if (row.eventType === "search") cur.searches += row.count;
    dateMap.set(row.date, cur);
  }

  const days = Array.from(dateMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-14);
  const maxVal = Math.max(1, ...days.map(([, v]) => v.total));

  return (
    <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-5">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#e7e5e0] dark:border-[#262c36]">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-teal-700 dark:text-teal-400" />
          <h3 className="font-serif text-base font-semibold">Website Traffic (Last 14 Active Days)</h3>
        </div>
        <span className="text-[11px] font-mono text-[#57534e] dark:text-[#8b949e]">Consent-safe events</span>
      </div>

      {days.length === 0 ? (
        <div className="py-10 text-center text-xs text-[#57534e] dark:text-[#8b949e]">
          No daily traffic events recorded yet. Events populate as visitors browse articles and search.
        </div>
      ) : (
        <div className="flex items-end gap-2 h-44 pt-4">
          {days.map(([date, val]) => {
            const heightPct = Math.max(8, Math.round((val.total / maxVal) * 100));
            return (
              <div key={date} className="flex-1 flex flex-col items-center gap-1.5 group">
                <div className="text-[10px] font-mono text-[#57534e] dark:text-[#8b949e] opacity-0 group-hover:opacity-100 transition">
                  {val.total}
                </div>
                <div className="w-full flex items-end justify-center h-32">
                  <div
                    className="w-full max-w-[28px] rounded-t-md bg-teal-600 dark:bg-teal-400 hover:bg-teal-700 transition-all"
                    style={{ height: `${heightPct}%` }}
                    title={`${date}: ${val.total} events (${val.views} views, ${val.searches} searches)`}
                  />
                </div>
                <span className="text-[9px] font-mono text-[#57534e] dark:text-[#8b949e] rotate-0 truncate">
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
      <div className="p-6 rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] text-xs text-[#57534e]">
        Loading analytics graphs...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Totals Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-400">
            <Eye className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-[#57534e] dark:text-[#8b949e]">Total Article Views</div>
            <div className="font-serif text-2xl font-bold">{data.totals.totalViews}</div>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-400">
            <Bookmark className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-[#57534e] dark:text-[#8b949e]">Total Bookmarks</div>
            <div className="font-serif text-2xl font-bold">{data.totals.totalBookmarks}</div>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-[#57534e] dark:text-[#8b949e]">Published Word Count</div>
            <div className="font-serif text-2xl font-bold">{data.totals.totalWords.toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* Website Daily Traffic Graph */}
      <DailyTrafficChart daily={data.daily} />

      {/* Separate Breakdown Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HorizontalBarChart
          title="Articles by Category"
          icon={<Layers className="w-4 h-4" />}
          items={data.articlesByCategory.map((c) => ({
            label: (c._id || "uncategorized").replace(/-/g, " "),
            value: c.count,
            sub: `${c.views ?? 0} views`
          }))}
          colorClass="bg-teal-600 dark:bg-teal-400"
        />

        <HorizontalBarChart
          title="Articles by Publication Status"
          icon={<BarChart3 className="w-4 h-4" />}
          items={data.articlesByStatus.map((s) => ({
            label: (s._id || "draft").replace(/_/g, " "),
            value: s.count
          }))}
          colorClass="bg-emerald-600 dark:bg-emerald-400"
        />

        <HorizontalBarChart
          title="Top Articles by Views"
          icon={<Eye className="w-4 h-4" />}
          items={data.topArticles.slice(0, 6).map((a) => ({
            label: a.title,
            value: a.viewCount ?? 0,
            sub: `${a.bookmarkCount ?? 0} saves`
          }))}
          colorClass="bg-indigo-600 dark:bg-indigo-400"
        />

        <HorizontalBarChart
          title="Audience & Inbox Breakdown"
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
