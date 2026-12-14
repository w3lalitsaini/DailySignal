"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Copy,
  Eye,
  EyeOff,
  HelpCircle,
  Info,
  MessageSquare,
  Share2,
  Sliders
} from "lucide-react";
import { BookmarkButton } from "@/components/articles/BookmarkButton";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { CategoryBadge, TagBadge } from "@/components/ui/Badge";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { useAuth } from "@/context/AuthContext";
import { useReaderPreferences } from "@/context/ReaderPreferencesContext";
import { apiFetch, SITE_URL } from "@/lib/api";
import { trackArticleView } from "@/lib/analytics";
import { getShareUrls } from "@/lib/sharing";
import type { ArticleItem, AuthorSummary, CommentItem } from "@/types/editorial";

export function ArticleDetailClient({
  article,
  related = [],
  adjacent = { prev: null, next: null }
}: {
  article: ArticleItem;
  related: ArticleItem[];
  adjacent: { prev: ArticleItem | null; next: ArticleItem | null };
}) {
  const { getProseClasses, getContentWidthClass, focusMode, toggleFocusMode, setIsReaderModalOpen } =
    useReaderPreferences();
  const { isAuthenticated } = useAuth();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [commentBody, setCommentBody] = useState("");
  const [commentStatus, setCommentStatus] = useState<string | null>(null);

  const author =
    typeof article.primaryAuthorId === "object" && article.primaryAuthorId !== null
      ? (article.primaryAuthorId as AuthorSummary)
      : null;

  useEffect(() => {
    trackArticleView(article._id || article.id, article.categorySlug);

    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total > 0) {
        const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / total) * 100)));
        setScrollProgress(pct);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [article._id, article.id, article.categorySlug]);

  useEffect(() => {
    if (!article._id) return;
    apiFetch<{ comments: CommentItem[] }>(`/comments/article/${article._id}`)
      .then((res) => setComments(res.data.comments))
      .catch(() => {});
  }, [article._id]);

  const handleCopyCode = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!article._id || !commentBody.trim()) return;
    try {
      const res = await apiFetch<{ comment: CommentItem }>(`/comments/article/${article._id}`, {
        method: "POST",
        body: JSON.stringify({ body: commentBody.trim() })
      });
      setCommentBody("");
      setCommentStatus(res.message || "Comment submitted.");
      if (res.data.comment.status === "approved") {
        setComments((prev) => [res.data.comment, ...prev]);
      }
    } catch (err) {
      setCommentStatus(err instanceof Error ? err.message : "Failed to submit comment.");
    }
  };

  const sections = article.content?.sections || [];
  const formattedDate = new Date(article.publishedAt).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  });
  const shareUrls = getShareUrls(`${SITE_URL}/article/${article.slug}`, article.title);

  return (
    <>
      {/* Reading Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-0.5 bg-transparent z-50 pointer-events-none">
        <div
          className="h-full bg-amber-600 transition-all duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <article className={`${getContentWidthClass()} mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12`}>
        {/* Breadcrumb */}
        {!focusMode && (
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-stone-500 mb-6">
            <Link href="/" className="hover:text-stone-900">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href={`/category/${article.categorySlug}`} className="capitalize hover:text-stone-900">
              {article.categorySlug.replace(/-/g, " ")}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="truncate max-w-[200px] sm:max-w-xs text-stone-700">{article.title}</span>
          </nav>
        )}

        {/* Header */}
        <header className="mb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <CategoryBadge categorySlug={article.categorySlug} size="md" />
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsReaderModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5" /> Typography
              </button>
              <button
                onClick={toggleFocusMode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                {focusMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{focusMode ? "Exit Focus" : "Focus"}</span>
              </button>
              <BookmarkButton slug={article.slug} title={article.title} variant="pill" />
            </div>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-stone-950 tracking-tight leading-[1.15] mb-4">
            {article.title}
          </h1>
          <p className="text-base sm:text-xl text-stone-600 leading-relaxed mb-6">{article.excerpt}</p>

          <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-stone-200 text-xs text-stone-500">
            <div className="flex items-center gap-3">
              {author?.avatar && (
                <img src={author.avatar} alt={author.name} className="w-10 h-10 rounded-full object-cover" />
              )}
              <div>
                <div className="font-semibold text-stone-900">{author?.name || "DailySignal Editorial"}</div>
                <div className="text-[11px] text-stone-500">{author?.role || "Editorial Staff"}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> {formattedDate}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {article.readingTime}
              </span>
              <a
                href={shareUrls.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-stone-700 hover:text-amber-700"
              >
                <Share2 className="w-3.5 h-3.5" /> Share
              </a>
            </div>
          </div>
        </header>

        {/* Hero Image */}
        <figure className="mb-10">
          <div className="rounded-2xl overflow-hidden border border-stone-200 bg-stone-100 aspect-[16/9]">
            <OptimizedImage
              src={article.heroImage}
              alt={article.heroImageAlt || article.title}
              width={1400}
              priority
              className="w-full h-full object-cover"
            />
          </div>
          {article.heroImageCaption && (
            <figcaption className="mt-2.5 text-xs text-stone-500 italic text-center">
              {article.heroImageCaption}
            </figcaption>
          )}
        </figure>

        {/* Table of Contents */}
        {!focusMode && sections.length > 2 && (
          <aside className="mb-10 p-5 rounded-xl border border-stone-200 bg-white">
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-900 mb-3">
              In This Dispatch
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
              {sections.map((sec) => (
                <li key={sec.id}>
                  <a href={`#${sec.id}`} className="text-stone-600 hover:text-amber-700 transition-colors">
                    &rarr; {sec.title}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        )}

        {/* Lead & Structured Sections */}
        <div className={`article-prose ${getProseClasses()}`}>
          {article.content?.lead && (
            <p className="text-lg sm:text-xl font-medium text-stone-900 leading-relaxed mb-8">
              {article.content.lead}
            </p>
          )}

          {sections.map((sec) => (
            <section key={sec.id} id={sec.id} className="mb-10 scroll-mt-24">
              {sec.level === 3 ? (
                <h3 className="font-serif text-xl sm:text-2xl font-semibold text-stone-900 mb-4">{sec.title}</h3>
              ) : (
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-950 mb-4">{sec.title}</h2>
              )}

              {sec.content && <p>{sec.content}</p>}

              {sec.blockquote && (
                <blockquote className="my-6 pl-5 border-l-4 border-amber-600 italic text-stone-800 bg-amber-50/40 py-3 pr-4 rounded-r-lg">
                  {sec.blockquote}
                </blockquote>
              )}

              {sec.image?.url && (
                <figure className="my-6">
                  <OptimizedImage
                    src={sec.image.url}
                    alt={sec.image.alt || sec.title}
                    className="w-full rounded-xl border border-stone-200"
                  />
                  {sec.image.caption && (
                    <figcaption className="mt-2 text-xs text-stone-500 text-center">{sec.image.caption}</figcaption>
                  )}
                </figure>
              )}

              {sec.callout && (
                <div
                  className={`my-6 p-5 rounded-xl border font-sans text-sm ${
                    sec.callout.type === "warning"
                      ? "bg-rose-50/70 border-rose-200 text-rose-950"
                      : "bg-amber-50/60 border-amber-200 text-stone-900"
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold mb-1.5">
                    {sec.callout.type === "warning" ? (
                      <AlertCircle className="w-4 h-4 text-rose-600" />
                    ) : (
                      <Info className="w-4 h-4 text-amber-700" />
                    )}
                    <span>{sec.callout.title}</span>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed !mb-0">{sec.callout.body}</p>
                </div>
              )}

              {sec.list && sec.list.length > 0 && (
                <ul className="my-5 space-y-2 list-disc pl-6">
                  {sec.list.map((item, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {item}
                    </li>
                  ))}
                </ul>
              )}

              {sec.code && (
                <div className="my-6 rounded-xl overflow-hidden border border-stone-800 bg-stone-950 text-stone-100 font-mono text-xs sm:text-sm">
                  <div className="flex items-center justify-between px-4 py-2 bg-stone-900 border-b border-stone-800 text-[11px] text-stone-400">
                    <span>{sec.code.language}</span>
                    <button
                      onClick={() => handleCopyCode(sec.id, sec.code!.snippet)}
                      className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                    >
                      {copiedId === sec.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === sec.id ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                  <pre className="p-4 overflow-x-auto leading-relaxed">
                    <code>{sec.code.snippet}</code>
                  </pre>
                </div>
              )}

              {sec.table && sec.table.headers.length > 0 && (
                <div className="my-6 overflow-x-auto rounded-xl border border-stone-200 font-sans text-xs sm:text-sm">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-stone-100 text-stone-900">
                      <tr>
                        {sec.table.headers.map((h, i) => (
                          <th key={i} className="p-3 border-b border-stone-200 font-semibold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sec.table.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="border-b border-stone-100 last:border-0">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="p-3 text-stone-700">{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {sec.faq && sec.faq.length > 0 && (
                <div className="my-6 space-y-4 font-sans">
                  {sec.faq.map((item, idx) => (
                    <div key={idx} className="p-4 rounded-xl border border-stone-200 bg-white">
                      <h4 className="font-semibold text-sm text-stone-900 flex items-center gap-2 mb-1.5">
                        <HelpCircle className="w-4 h-4 text-amber-700 shrink-0" />
                        <span>{item.q}</span>
                      </h4>
                      <p className="text-xs sm:text-sm text-stone-600 leading-relaxed !mb-0">{item.a}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>

        {/* Tags */}
        {article.tagNames && article.tagNames.length > 0 && (
          <div className="flex flex-wrap gap-2 py-6 border-t border-stone-200 mt-10">
            {article.tagNames.map((t) => (
              <TagBadge key={t} tag={t} />
            ))}
          </div>
        )}

        {/* Adjacent Navigation */}
        {(adjacent.prev || adjacent.next) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-t border-stone-200">
            {adjacent.prev ? (
              <Link href={`/article/${adjacent.prev.slug}`} className="p-4 rounded-xl border border-stone-200 bg-white hover:border-stone-300 transition">
                <span className="text-[11px] uppercase tracking-wider text-stone-400 flex items-center gap-1 mb-1">
                  <ArrowLeft className="w-3 h-3" /> Previous
                </span>
                <span className="font-serif font-semibold text-sm text-stone-900 line-clamp-1">
                  {adjacent.prev.title}
                </span>
              </Link>
            ) : <div />}

            {adjacent.next && (
              <Link href={`/article/${adjacent.next.slug}`} className="p-4 rounded-xl border border-stone-200 bg-white hover:border-stone-300 transition text-right">
                <span className="text-[11px] uppercase tracking-wider text-stone-400 flex items-center justify-end gap-1 mb-1">
                  Next <ArrowRight className="w-3 h-3" />
                </span>
                <span className="font-serif font-semibold text-sm text-stone-900 line-clamp-1">
                  {adjacent.next.title}
                </span>
              </Link>
            )}
          </div>
        )}

        {/* Reader Comments */}
        {article._id && (
          <section className="mt-10 pt-8 border-t border-stone-200">
            <h3 className="font-serif text-xl font-semibold text-stone-900 flex items-center gap-2 mb-4">
              <MessageSquare className="w-5 h-5 text-amber-700" /> Reader Discussion ({comments.length})
            </h3>
            {isAuthenticated ? (
              <form onSubmit={handleCommentSubmit} className="mb-6 space-y-3">
                <textarea
                  rows={3}
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  placeholder="Share a thoughtful engineering perspective..."
                  className="w-full p-3 text-sm rounded-xl border border-stone-200 bg-white focus:outline-none focus:ring-2 focus:ring-stone-400"
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-stone-500">{commentStatus || ""}</span>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 cursor-pointer"
                  >
                    Post Comment
                  </button>
                </div>
              </form>
            ) : (
              <p className="text-xs text-stone-500 mb-6">
                <Link href="/login" className="underline text-amber-700 font-semibold">Sign in</Link> to join the discussion.
              </p>
            )}

            <div className="space-y-3">
              {comments.map((c) => (
                <div key={c._id} className="p-4 rounded-xl border border-stone-200 bg-white text-xs">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-semibold text-stone-900">{c.authorName}</span>
                    <span className="text-stone-400">{new Date(c.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-stone-700 leading-relaxed">{c.body}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Inline Newsletter */}
        <div className="my-12">
          <NewsletterForm variant="card" />
        </div>

        {/* Related Articles */}
        {related.length > 0 && (
          <section className="mt-12 pt-8 border-t border-stone-200">
            <h3 className="font-serif text-2xl font-semibold text-stone-900 mb-6">Related Dispatches</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((item) => (
                <ArticleCard key={item.slug} article={item} />
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
