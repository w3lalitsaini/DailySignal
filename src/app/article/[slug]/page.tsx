import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import React from "react";
import { ArticleDetailClient } from "@/components/articles/ArticleDetailClient";
import { fetchArticleBySlug, SITE_URL } from "@/lib/api";
import type { AuthorSummary } from "@/types/editorial";

export const revalidate = 60;

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await fetchArticleBySlug(slug);
  if (!data?.article) {
    return { title: "Article Not Found" };
  }

  const art = data.article;
  const title = art.seo?.metaTitle || art.title;
  const description = art.seo?.metaDescription || art.excerpt;
  const canonical = art.seo?.canonicalUrl || `${SITE_URL}/article/${art.slug}`;
  const ogImage = art.seo?.ogImage || art.heroImage;

  return {
    title,
    description,
    keywords: art.tagNames,
    alternates: { canonical },
    robots: art.seo?.noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      type: "article",
      title,
      description,
      url: canonical,
      publishedTime: art.publishedAt,
      modifiedTime: art.updatedAt || art.publishedAt,
      images: [{ url: ogImage, width: 1200, height: 630, alt: art.heroImageAlt || art.title }]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage]
    }
  };
}

export default async function ArticlePage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await fetchArticleBySlug(slug);

  if (!data) {
    notFound();
  }

  if (data.redirectTo) {
    permanentRedirect(`/article/${data.redirectTo}`);
  }

  if (!data.article) {
    notFound();
  }

  const art = data.article;
  const author =
    typeof art.primaryAuthorId === "object" && art.primaryAuthorId !== null
      ? (art.primaryAuthorId as AuthorSummary)
      : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsArticle",
        headline: art.title,
        description: art.excerpt,
        image: [art.heroImage],
        datePublished: art.publishedAt,
        dateModified: art.updatedAt || art.publishedAt,
        author: [
          {
            "@type": "Person",
            name: author?.name || "DailySignal Editorial",
            jobTitle: author?.role || "Staff Journalist"
          }
        ],
        publisher: {
          "@type": "Organization",
          name: "DailySignal",
          url: SITE_URL
        },
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": `${SITE_URL}/article/${art.slug}`
        }
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: art.categorySlug.replace(/-/g, " "),
            item: `${SITE_URL}/category/${art.categorySlug}`
          },
          {
            "@type": "ListItem",
            position: 3,
            name: art.title,
            item: `${SITE_URL}/article/${art.slug}`
          }
        ]
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ArticleDetailClient
        article={art}
        related={data.related || []}
        adjacent={data.adjacent || { prev: null, next: null }}
      />
    </>
  );
}
