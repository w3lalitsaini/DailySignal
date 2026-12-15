import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
import { AdSlot } from "@/components/ads/AdSlot";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { BookmarkButton } from "@/components/articles/BookmarkButton";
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
      <div className="fixed top-0 left-0 right-0 h-0.5 bg-transparent z-50 pointer-events-none">
        <div
          className="h-full bg-teal-600 dark:bg-teal-400 transition-all duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <div className={`${focusMode ? getContentWidthClass() : "max-w-6xl"} mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12`}>
        <div className={focusMode ? "" : "lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-10 items-start"}>
      <article className={`${focusMode ? "w-full" : getContentWidthClass()} min-w-0`}>
        {!focusMode && (
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#57534e] dark:text-[#8b949e] mb-6">
            <Link to="/" className="hover:text-[#141413] dark:hover:text-white">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to={`/category/${article.categorySlug}`} className="capitalize hover:text-[#141413] dark:hover:text-white">
              {article.categorySlug.replace(/-/g, " ")}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="truncate max-w-[200px] sm:max-w-xs text-[#141413] dark:text-[#c9d1d9]">{article.title}</span>
          </nav>
        )}

        <header className="mb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <CategoryBadge categorySlug={article.categorySlug} size="md" />
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsReaderModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] hover:bg-[#f3f1eb] dark:hover:bg-[#161b22] cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5" /> Typography
              </button>
              <button
                onClick={toggleFocusMode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] hover:bg-[#f3f1eb] dark:hover:bg-[#161b22] cursor-pointer"
              >
                {focusMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{focusMode ? "Exit Focus" : "Focus"}</span>
              </button>
              <BookmarkButton slug={article.slug} title={article.title} variant="pill" />
            </div>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#141413] dark:text-[#f0f6fc] tracking-tight leading-[1.15] mb-4">
            {article.title}
          </h1>
          <p className="text-base sm:text-xl text-[#57534e] dark:text-[#8b949e] leading-relaxed mb-6">{article.excerpt}</p>

          <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-[#e7e5e0] dark:border-[#262c36] text-xs text-[#57534e] dark:text-[#8b949e]">
            <div className="flex items-center gap-3">
              {author?.avatar && (
                <img src={author.avatar} alt={author.name} loading="lazy" className="w-10 h-10 rounded-full object-cover" />
              )}
              <div>
                <div className="font-semibold text-[#141413] dark:text-[#f0f6fc]">{author?.name || "DailySignal Editorial"}</div>
                <div className="text-[11px]">{author?.role || "Editorial Staff"}</div>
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
                className="inline-flex items-center gap-1 text-[#141413] dark:text-[#c9d1d9] hover:text-teal-700 dark:hover:text-teal-400"
              >
                <Share2 className="w-3.5 h-3.5" /> Share
              </a>
            </div>
          </div>
        </header>

        <figure className="mb-10">
          <div className="rounded-2xl overflow-hidden border border-[#e7e5e0] dark:border-[#262c36] aspect-[16/9]">
            <OptimizedImage
              src={article.heroImage}
              alt={article.heroImageAlt || article.title}
              width={1400}
              priority
              className="w-full h-full object-cover"
            />
          </div>
          {article.heroImageCaption && (
            <figcaption className="mt-2.5 text-xs text-[#57534e] dark:text-[#8b949e] italic text-center">
              {article.heroImageCaption}
            </figcaption>
          )}
        </figure>

        {!focusMode && sections.length > 2 && (
          <aside className="mb-10 p-5 rounded-xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]">
            <h2 className="text-xs font-bold uppercase tracking-wider mb-3">In This Dispatch</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
              {sections.map((sec) => (
                <li key={sec.id}>
                  <a href={`#${sec.id}`} className="text-[#57534e] dark:text-[#8b949e] hover:text-teal-700 dark:hover:text-teal-400 transition-colors">
                    &rarr; {sec.title}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        )}

        <div className={`article-prose ${getProseClasses()}`}>
          {article.content?.lead && (
            <p className="text-lg sm:text-xl font-medium text-[#141413] dark:text-[#f0f6fc] leading-relaxed mb-8">
              {article.content.lead}
            </p>
          )}

          {sections.map((sec, sIdx) => (
            <React.Fragment key={sec.id}>
              <section id={sec.id} className="mb-10 scroll-mt-24">
                {sec.level === 3 ? (
                  <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#f0f6fc] mb-4">{sec.title}</h3>
                ) : (
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#141413] dark:text-[#f0f6fc] mb-4">{sec.title}</h2>
                )}

                {sec.content && <p>{sec.content}</p>}

                {sec.blockquote && (
                  <blockquote className="my-6 pl-5 border-l-4 border-teal-600 dark:border-teal-400 italic text-[#141413] dark:text-[#f0f6fc] bg-teal-50/40 dark:bg-teal-950/30 py-3 pr-4 rounded-r-lg">
                    {sec.blockquote}
                  </blockquote>
                )}

                {sec.image?.url && (
                  <figure className="my-6">
                    <OptimizedImage
                      src={sec.image.url}
                      alt={sec.image.alt || sec.title}
                      className="w-full rounded-xl border border-[#e7e5e0] dark:border-[#262c36]"
                    />
                    {sec.image.caption && (
                      <figcaption className="mt-2 text-xs text-[#57534e] dark:text-[#8b949e] text-center">{sec.image.caption}</figcaption>
                    )}
                  </figure>
                )}

                {sec.callout && (
                  <div
                    className={`my-6 p-5 rounded-xl border font-sans text-sm ${
                      sec.callout.type === "warning"
                        ? "bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-950 dark:text-rose-100"
                        : "bg-teal-50/60 dark:bg-teal-950/30 border-teal-200 dark:border-teal-800 text-[#141413] dark:text-[#f0f6fc]"
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold mb-1.5">
                      {sec.callout.type === "warning" ? (
                        <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                      ) : (
                        <Info className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                      )}
                      <span>{sec.callout.title}</span>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed !mb-0">{sec.callout.body}</p>
                  </div>
                )}

                {sec.list && sec.list.length > 0 && (
                  <ul className="my-5 space-y-2 list-disc pl-6">
                    {sec.list.map((item, idx) => (
                      <li key={idx} className="leading-relaxed">{item}</li>
                    ))}
                  </ul>
                )}

                {sec.code && (
                  <div className="my-6 rounded-xl overflow-hidden border border-slate-800 bg-[#0d1117] text-slate-100 font-mono text-xs sm:text-sm">
                    <div className="flex items-center justify-between px-4 py-2 bg-[#161b22] border-b border-slate-800 text-[11px] text-slate-400">
                      <span>{sec.code.language}</span>
                      <button
                        onClick={() => handleCopyCode(sec.id, sec.code!.snippet)}
                        className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                      >
                        {copiedId === sec.id ? <Check className="w-3.5 h-3.5 text-teal-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedId === sec.id ? "Copied" : "Copy"}</span>
                      </button>
                    </div>
                    <pre className="p-4 overflow-x-auto leading-relaxed">
                      <code>{sec.code.snippet}</code>
                    </pre>
                  </div>
                )}

                {sec.table && sec.table.headers.length > 0 && (
                  <div className="my-6 overflow-x-auto rounded-xl border border-[#e7e5e0] dark:border-[#262c36] font-sans text-xs sm:text-sm">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-[#f3f1eb] dark:bg-[#161b22]">
                        <tr>
                          {sec.table.headers.map((h, i) => (
                            <th key={i} className="p-3 border-b border-[#e7e5e0] dark:border-[#262c36] font-semibold">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sec.table.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="border-b border-[#e7e5e0] dark:border-[#262c36] last:border-0">
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="p-3">{cell}</td>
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
                      <div key={idx} className="p-4 rounded-xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]">
                        <h4 className="font-semibold text-sm flex items-center gap-2 mb-1.5">
                          <HelpCircle className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                          <span>{item.q}</span>
                        </h4>
                        <p className="text-xs sm:text-sm text-[#57534e] dark:text-[#8b949e] leading-relaxed !mb-0">{item.a}</p>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {sIdx === 1 && !focusMode && <AdSlot placement="inArticle" slotIndex={0} />}
              {sections.length > 3 && sIdx === Math.max(2, Math.floor(sections.length / 2)) && !focusMode && (
                <AdSlot placement="inArticle" slotIndex={1} />
              )}
            </React.Fragment>
          ))}
          {sections.length <= 3 && !focusMode && <AdSlot placement="inArticle" slotIndex={1} />}
        </div>

        {article.tagNames && article.tagNames.length > 0 && (
          <div className="flex flex-wrap gap-2 py-6 border-t border-[#e7e5e0] dark:border-[#262c36] mt-10">
            {article.tagNames.map((t) => (
              <TagBadge key={t} tag={t} />
            ))}
          </div>
        )}

        {(adjacent.prev || adjacent.next) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-t border-[#e7e5e0] dark:border-[#262c36]">
            {adjacent.prev ? (
              <Link to={`/article/${adjacent.prev.slug}`} className="p-4 rounded-xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] hover:border-teal-600/40 transition">
                <span className="text-[11px] uppercase tracking-wider text-[#57534e] dark:text-[#8b949e] flex items-center gap-1 mb-1">
                  <ArrowLeft className="w-3 h-3" /> Previous
                </span>
                <span className="font-serif font-semibold text-sm line-clamp-1">{adjacent.prev.title}</span>
              </Link>
            ) : <div />}

            {adjacent.next && (
              <Link to={`/article/${adjacent.next.slug}`} className="p-4 rounded-xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] hover:border-teal-600/40 transition text-right">
                <span className="text-[11px] uppercase tracking-wider text-[#57534e] dark:text-[#8b949e] flex items-center justify-end gap-1 mb-1">
                  Next <ArrowRight className="w-3 h-3" />
                </span>
                <span className="font-serif font-semibold text-sm line-clamp-1">{adjacent.next.title}</span>
              </Link>
            )}
          </div>
        )}

        {article._id && (
          <section className="mt-10 pt-8 border-t border-[#e7e5e0] dark:border-[#262c36]">
            <h3 className="font-serif text-xl font-semibold flex items-center gap-2 mb-4">
              <MessageSquare className="w-5 h-5 text-teal-700 dark:text-teal-400" /> Reader Discussion ({comments.length})
            </h3>
            {isAuthenticated ? (
              <form onSubmit={handleCommentSubmit} className="mb-6 space-y-3">
                <textarea
                  rows={3}
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  placeholder="Share a thoughtful engineering perspective..."
                  className="w-full p-3 text-sm rounded-xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]"
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#57534e] dark:text-[#8b949e]">{commentStatus || ""}</span>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    Post Comment
                  </button>
                </div>
              </form>
            ) : (
              <p className="text-xs text-[#57534e] dark:text-[#8b949e] mb-6">
                <Link to="/login" className="underline text-teal-700 dark:text-teal-400 font-semibold">Sign in</Link> to join the discussion.
              </p>
            )}

            <div className="space-y-3">
              {comments.map((c) => (
                <div key={c._id} className="p-4 rounded-xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] text-xs">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-semibold">{c.authorName}</span>
                    <span className="text-[#57534e] dark:text-[#8b949e]">{new Date(c.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-[#374151] dark:text-[#c9d1d9] leading-relaxed">{c.body}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="my-12 lg:hidden">
          <AdSlot placement="sidebar" />
          <NewsletterForm variant="card" />
        </div>

        {related.length > 0 && (
          <section className="mt-12 pt-8 border-t border-[#e7e5e0] dark:border-[#262c36]">
            <h3 className="font-serif text-2xl font-semibold mb-6">Related Dispatches</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((item) => (
                <ArticleCard key={item.slug} article={item} />
              ))}
            </div>
          </section>
        )}
      </article>

      {!focusMode && (
        <aside aria-label="Article Sidebar" className="hidden lg:block sticky top-24 space-y-6">
          <AdSlot placement="sidebar" className="!my-0" />
          <NewsletterForm variant="card" />
        </aside>
      )}
        </div>
      </div>
    </>
  );
}
