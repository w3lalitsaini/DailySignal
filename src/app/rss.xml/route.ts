import { NextResponse } from "next/server";
import { API_BASE_URL, SITE_URL } from "@/lib/api";
import { articles as legacyArticles } from "@/data/articles";

export const revalidate = 300;

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  let items: Array<{ slug: string; title: string; excerpt: string; publishedAt: string; categorySlug?: string }> = [];

  try {
    const res = await fetch(`${API_BASE_URL}/public/rss-data`, { next: { revalidate: 300 } });
    if (res.ok) {
      const json = (await res.json()) as { data: { articles: typeof items } };
      items = json.data.articles;
    }
  } catch {
    items = legacyArticles.map((a) => ({
      slug: a.slug,
      title: a.title,
      excerpt: a.excerpt,
      publishedAt: a.publishedAt,
      categorySlug: a.category
    }));
  }

  const xmlItems = items
    .map(
      (item) => `
    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${SITE_URL}/article/${escapeXml(item.slug)}</link>
      <guid isPermaLink="true">${SITE_URL}/article/${escapeXml(item.slug)}</guid>
      <description>${escapeXml(item.excerpt)}</description>
      <pubDate>${new Date(item.publishedAt).toUTCString()}</pubDate>
      ${item.categorySlug ? `<category>${escapeXml(item.categorySlug)}</category>` : ""}
    </item>`
    )
    .join("");

  const rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>DailySignal</title>
    <link>${SITE_URL}</link>
    <description>Independent Digital Publication for Technology, Engineering &amp; Digital Culture</description>
    <language>en-us</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    ${xmlItems}
  </channel>
</rss>`;

  return new NextResponse(rss, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "s-maxage=300, stale-while-revalidate"
    }
  });
}
