"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  Check,
  Copy,
  Download,
  Edit3,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Plus,
  RefreshCw,
  Settings,
  Shield,
  Tag as TagIcon,
  Trash2,
  Users
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, API_BASE_URL } from "@/lib/api";
import type { ArticleItem, ArticleSection, CategoryItem, SiteSettings } from "@/types/editorial";

type AdminTab =
  | "dashboard"
  | "articles"
  | "editor"
  | "categories"
  | "tags"
  | "authors"
  | "media"
  | "users"
  | "newsletter"
  | "contacts"
  | "comments"
  | "analytics"
  | "settings"
  | "audit";

export default function AdminDashboardPage() {
  const { user, loading, isEditorialStaff } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [toast, setToast] = useState<string | null>(null);

  // Dashboard
  const [metrics, setMetrics] = useState<Record<string, number>>({});
  const [topArticles, setTopArticles] = useState<ArticleItem[]>([]);

  // Collections
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [tags, setTags] = useState<Array<{ _id: string; name: string; slug: string; articleCount: number }>>([]);
  const [authors, setAuthors] = useState<Array<{ _id: string; name: string; slug: string; role: string }>>([]);
  const [media, setMedia] = useState<Array<{ _id: string; publicId: string; secureUrl: string; format: string; altText?: string }>>([]);
  const [usersList, setUsersList] = useState<Array<{ _id: string; name: string; email: string; role: string; status: string }>>([]);
  const [subscribers, setSubscribers] = useState<Array<{ _id: string; email: string; status: string; source: string; createdAt: string }>>([]);
  const [contacts, setContacts] = useState<Array<{ _id: string; name: string; email: string; subject: string; message: string; status: string }>>([]);
  const [comments, setComments] = useState<Array<{ _id: string; authorName: string; body: string; status: string }>>([]);
  const [auditLogs, setAuditLogs] = useState<Array<{ _id: string; actorEmail?: string; action: string; resourceType: string; createdAt: string }>>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  // Article Editor State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [edTitle, setEdTitle] = useState("");
  const [edSlug, setEdSlug] = useState("");
  const [edExcerpt, setEdExcerpt] = useState("");
  const [edCategoryId, setEdCategoryId] = useState("");
  const [edAuthorId, setEdAuthorId] = useState("");
  const [edHeroImage, setEdHeroImage] = useState("");
  const [edTags, setEdTags] = useState("");
  const [edLead, setEdLead] = useState("");
  const [edSections, setEdSections] = useState<ArticleSection[]>([
    { id: "section-1", title: "Introduction", level: 2, content: "" }
  ]);
  const [edFeatured, setEdFeatured] = useState(false);
  const [edTrending, setEdTrending] = useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    if (!loading && !isEditorialStaff) {
      router.push("/login");
    }
  }, [loading, isEditorialStaff, router]);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await apiFetch<{
        metrics: Record<string, number>;
        topArticles: ArticleItem[];
      }>("/admin/dashboard");
      setMetrics(res.data.metrics);
      setTopArticles(res.data.topArticles);
    } catch {
      // ignore
    }
  }, []);

  const loadArticles = useCallback(async () => {
    const q = statusFilter ? `?status=${statusFilter}&limit=50` : "?limit=50";
    const res = await apiFetch<{ articles: ArticleItem[] }>(`/admin/articles${q}`);
    setArticles(res.data.articles);
  }, [statusFilter]);

  useEffect(() => {
    if (!isEditorialStaff) return;
    void loadDashboard();
    apiFetch<{ categories: CategoryItem[] }>("/admin/categories").then((r) => {
      setCategories(r.data.categories);
      if (!edCategoryId && r.data.categories[0]?._id) setEdCategoryId(r.data.categories[0]._id);
    }).catch(() => {});
    apiFetch<{ authors: typeof authors }>("/admin/authors").then((r) => {
      setAuthors(r.data.authors);
      if (!edAuthorId && r.data.authors[0]?._id) setEdAuthorId(r.data.authors[0]._id);
    }).catch(() => {});
  }, [isEditorialStaff, loadDashboard, edCategoryId, edAuthorId]);

  useEffect(() => {
    if (!isEditorialStaff) return;
    if (tab === "articles") void loadArticles();
    if (tab === "tags") apiFetch<{ tags: typeof tags }>("/admin/tags").then((r) => setTags(r.data.tags)).catch(() => {});
    if (tab === "media") apiFetch<{ assets: typeof media }>("/admin/media").then((r) => setMedia(r.data.assets)).catch(() => {});
    if (tab === "users") apiFetch<{ users: typeof usersList }>("/admin/users").then((r) => setUsersList(r.data.users)).catch(() => {});
    if (tab === "newsletter") apiFetch<{ subscribers: typeof subscribers }>("/admin/newsletter").then((r) => setSubscribers(r.data.subscribers)).catch(() => {});
    if (tab === "contacts") apiFetch<{ contacts: typeof contacts }>("/admin/contacts").then((r) => setContacts(r.data.contacts)).catch(() => {});
    if (tab === "comments") apiFetch<{ comments: typeof comments }>("/admin/comments").then((r) => setComments(r.data.comments)).catch(() => {});
    if (tab === "settings") apiFetch<{ settings: SiteSettings }>("/admin/settings").then((r) => setSettings(r.data.settings)).catch(() => {});
    if (tab === "audit") apiFetch<{ logs: typeof auditLogs }>("/admin/audit-logs").then((r) => setAuditLogs(r.data.logs)).catch(() => {});
  }, [tab, isEditorialStaff, loadArticles]);

  const openEditorForArticle = async (id: string) => {
    const res = await apiFetch<{ article: ArticleItem }>(`/admin/articles/${id}`);
    const a = res.data.article;
    setEditingId(a._id || null);
    setEdTitle(a.title);
    setEdSlug(a.slug);
    setEdExcerpt(a.excerpt);
    setEdCategoryId(typeof a.categoryId === "object" ? a.categoryId?._id || "" : (a.categoryId || ""));
    setEdAuthorId(typeof a.primaryAuthorId === "object" ? a.primaryAuthorId?._id || "" : (a.primaryAuthorId || ""));
    setEdHeroImage(a.heroImage);
    setEdTags((a.tagNames || []).join(", "));
    setEdLead(a.content?.lead || "");
    setEdSections(a.content?.sections?.length ? a.content.sections : [{ id: "sec-1", title: "Overview", level: 2, content: "" }]);
    setEdFeatured(Boolean(a.featured));
    setEdTrending(Boolean(a.trending));
    setTab("editor");
  };

  const resetEditor = () => {
    setEditingId(null);
    setEdTitle("");
    setEdSlug("");
    setEdExcerpt("");
    setEdHeroImage("https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1600&q=80");
    setEdTags("");
    setEdLead("");
    setEdSections([{ id: "section-1", title: "Overview", level: 2, content: "" }]);
    setEdFeatured(false);
    setEdTrending(false);
    setTab("editor");
  };

  const handleSaveArticle = async (targetStatus?: string) => {
    const payload = {
      title: edTitle,
      ...(edSlug ? { slug: edSlug } : {}),
      excerpt: edExcerpt,
      categoryId: edCategoryId,
      primaryAuthorId: edAuthorId,
      authorIds: edAuthorId ? [edAuthorId] : [],
      heroImage: edHeroImage,
      tagNames: edTags.split(",").map((s) => s.trim()).filter(Boolean),
      featured: edFeatured,
      trending: edTrending,
      content: { lead: edLead, sections: edSections }
    };

    try {
      let savedId = editingId;
      if (editingId) {
        await apiFetch(`/admin/articles/${editingId}`, { method: "PATCH", body: JSON.stringify(payload) });
        notify("Article updated.");
      } else {
        const res = await apiFetch<{ article: ArticleItem }>("/admin/articles", {
          method: "POST",
          body: JSON.stringify({ ...payload, status: targetStatus || "draft" })
        });
        savedId = res.data.article._id || null;
        setEditingId(savedId);
        notify("Article created.");
      }
      if (targetStatus && editingId && savedId) {
        await apiFetch(`/admin/articles/${savedId}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status: targetStatus })
        });
        notify(`Article status set to ${targetStatus}.`);
      }
      void loadArticles();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save article.");
    }
  };

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "articles");
    try {
      const res = await apiFetch<{ asset: (typeof media)[number] }>("/admin/media/upload", {
        method: "POST",
        body: fd
      });
      setMedia((prev) => [res.data.asset, ...prev]);
      notify("Image uploaded to Cloudinary.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Upload failed.");
    }
  };

  if (loading || !isEditorialStaff) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-sm text-stone-500">Loading Editorial CMS...</div>;
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "articles", label: "Articles", icon: <FileText className="w-4 h-4" /> },
    { id: "editor", label: "Article Editor", icon: <Edit3 className="w-4 h-4" /> },
    { id: "categories", label: "Categories", icon: <FolderOpen className="w-4 h-4" /> },
    { id: "tags", label: "Tags", icon: <TagIcon className="w-4 h-4" /> },
    { id: "authors", label: "Authors", icon: <Users className="w-4 h-4" /> },
    { id: "media", label: "Media Library", icon: <ImageIcon className="w-4 h-4" /> },
    { id: "users", label: "Users", icon: <Shield className="w-4 h-4" /> },
    { id: "newsletter", label: "Newsletter", icon: <Mail className="w-4 h-4" /> },
    { id: "contacts", label: "Contacts", icon: <Mail className="w-4 h-4" /> },
    { id: "comments", label: "Comments", icon: <MessageSquare className="w-4 h-4" /> },
    { id: "analytics", label: "Analytics", icon: <BarChart3 className="w-4 h-4" /> },
    { id: "settings", label: "Site Settings & Ads", icon: <Settings className="w-4 h-4" /> },
    { id: "audit", label: "Audit Logs", icon: <Activity className="w-4 h-4" /> }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-lg bg-stone-900 text-white text-xs font-medium shadow-lg">
          {toast}
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="lg:w-60 shrink-0">
          <div className="rounded-2xl border border-stone-200 bg-white p-3 space-y-1">
            <div className="px-3 py-2 border-b border-stone-100 mb-2">
              <div className="text-[10px] font-mono uppercase tracking-wider text-amber-700 font-bold">
                Editorial CMS
              </div>
              <div className="text-xs font-semibold text-stone-900 truncate">{user?.name} ({user?.role})</div>
            </div>
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                  tab === item.id ? "bg-stone-900 text-white" : "text-stone-700 hover:bg-stone-100"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {tab === "dashboard" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-950">Newsroom Overview</h1>
                <button
                  onClick={resetEditor}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-stone-900 text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> New Article
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: "Published", value: metrics.publishedArticles ?? 0 },
                  { label: "Drafts", value: metrics.draftArticles ?? 0 },
                  { label: "In Review", value: metrics.inReviewArticles ?? 0 },
                  { label: "Subscribers", value: metrics.confirmedSubscribers ?? 0 },
                  { label: "Users", value: metrics.totalUsers ?? 0 },
                  { label: "New Contacts", value: metrics.unreadContacts ?? 0 },
                  { label: "Pending Comments", value: metrics.pendingComments ?? 0 },
                  { label: "Total Articles", value: metrics.totalArticles ?? 0 }
                ].map((m) => (
                  <div key={m.label} className="p-4 rounded-xl border border-stone-200 bg-white">
                    <div className="text-[11px] text-stone-500 font-medium">{m.label}</div>
                    <div className="font-serif text-2xl font-bold text-stone-950 mt-1">{m.value}</div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-6">
                <h2 className="font-serif text-lg font-semibold text-stone-900 mb-4">Top Performing Dispatches</h2>
                <div className="divide-y divide-stone-100 text-xs">
                  {topArticles.map((a) => (
                    <div key={a.slug} className="py-2.5 flex items-center justify-between">
                      <Link href={`/article/${a.slug}`} className="font-medium text-stone-900 hover:text-amber-700">
                        {a.title}
                      </Link>
                      <span className="font-mono text-stone-500">{a.viewCount ?? 0} views</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "articles" && (
            <div className="rounded-2xl border border-stone-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <h1 className="font-serif text-2xl font-semibold text-stone-950">Articles ({articles.length})</h1>
                <div className="flex items-center gap-2">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-1.5 text-xs rounded-lg border border-stone-200"
                  >
                    <option value="">All Statuses</option>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="in_review">In Review</option>
                    <option value="approved">Approved</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="archived">Archived</option>
                  </select>
                  <button onClick={resetEditor} className="px-3.5 py-1.5 rounded-lg bg-stone-900 text-white text-xs font-semibold cursor-pointer">
                    + New
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-stone-200 text-stone-500">
                    <tr>
                      <th className="py-2.5 pr-4">Title</th>
                      <th className="py-2.5 pr-4">Category</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {articles.map((a) => (
                      <tr key={a._id || a.slug}>
                        <td className="py-3 pr-4 font-medium text-stone-900 max-w-xs truncate">{a.title}</td>
                        <td className="py-3 pr-4 text-stone-500">{a.categorySlug}</td>
                        <td className="py-3 pr-4">
                          <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-700 font-mono text-[10px] uppercase">
                            {a.status}
                          </span>
                        </td>
                        <td className="py-3 text-right space-x-2 whitespace-nowrap">
                          <button onClick={() => openEditorForArticle(a._id!)} className="text-amber-700 hover:underline cursor-pointer">
                            Edit
                          </button>
                          <button
                            onClick={async () => {
                              await apiFetch(`/admin/articles/${a._id}/duplicate`, { method: "POST" });
                              notify("Article duplicated.");
                              void loadArticles();
                            }}
                            className="text-stone-600 hover:underline cursor-pointer"
                          >
                            Duplicate
                          </button>
                          {["super_admin", "admin", "editor"].includes(user!.role) && a.status !== "published" && (
                            <button
                              onClick={async () => {
                                await apiFetch(`/admin/articles/${a._id}/status`, {
                                  method: "PATCH",
                                  body: JSON.stringify({ status: "published" })
                                });
                                notify("Published!");
                                void loadArticles();
                              }}
                              className="text-emerald-700 hover:underline cursor-pointer"
                            >
                              Publish
                            </button>
                          )}
                          {["super_admin", "admin"].includes(user!.role) && (
                            <button
                              onClick={async () => {
                                if (!confirm("Delete this article permanently?")) return;
                                await apiFetch(`/admin/articles/${a._id}`, { method: "DELETE" });
                                notify("Deleted.");
                                void loadArticles();
                              }}
                              className="text-red-600 hover:underline cursor-pointer"
                            >
                              Delete
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "editor" && (
            <div className="rounded-2xl border border-stone-200 bg-white p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200">
                <h1 className="font-serif text-2xl font-semibold text-stone-950">
                  {editingId ? "Edit Article" : "New Editorial Dispatch"}
                </h1>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => handleSaveArticle("draft")} className="px-3.5 py-2 rounded-lg border border-stone-300 text-xs font-semibold cursor-pointer">
                    Save Draft
                  </button>
                  <button onClick={() => handleSaveArticle("in_review")} className="px-3.5 py-2 rounded-lg bg-amber-600 text-white text-xs font-semibold cursor-pointer">
                    Submit for Review
                  </button>
                  {["super_admin", "admin", "editor"].includes(user!.role) && (
                    <button onClick={() => handleSaveArticle("published")} className="px-4 py-2 rounded-lg bg-stone-900 text-white text-xs font-semibold cursor-pointer">
                      Publish Now
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Title</label>
                  <input value={edTitle} onChange={(e) => setEdTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm" />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Slug (optional)</label>
                  <input value={edSlug} onChange={(e) => setEdSlug(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-stone-200 font-mono text-xs" />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Category</label>
                  <select value={edCategoryId} onChange={(e) => setEdCategoryId(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-stone-200">
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Primary Author</label>
                  <select value={edAuthorId} onChange={(e) => setEdAuthorId(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-stone-200">
                    {authors.map((a) => (
                      <option key={a._id} value={a._id}>{a.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Hero Image URL</label>
                  <input value={edHeroImage} onChange={(e) => setEdHeroImage(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-stone-200" />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Tags (comma-separated)</label>
                  <input value={edTags} onChange={(e) => setEdTags(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-stone-200" />
                </div>
              </div>

              <div className="flex gap-6 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={edFeatured} onChange={(e) => setEdFeatured(e.target.checked)} /> Featured Cover Story
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={edTrending} onChange={(e) => setEdTrending(e.target.checked)} /> Trending
                </label>
              </div>

              <div className="text-xs">
                <label className="block font-semibold text-stone-700 mb-1">Excerpt</label>
                <textarea rows={2} value={edExcerpt} onChange={(e) => setEdExcerpt(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm" />
              </div>

              <div className="text-xs">
                <label className="block font-semibold text-stone-700 mb-1">Opening Lead Paragraph</label>
                <textarea rows={3} value={edLead} onChange={(e) => setEdLead(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm" />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-xs uppercase tracking-wider text-stone-700">Structured Sections</h2>
                  <button
                    onClick={() =>
                      setEdSections((prev) => [
                        ...prev,
                        { id: `section-${prev.length + 1}`, title: "New Section", level: 2, content: "" }
                      ])
                    }
                    className="px-3 py-1 rounded border border-stone-300 text-xs font-medium cursor-pointer"
                  >
                    + Add Section
                  </button>
                </div>
                {edSections.map((sec, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-stone-200 bg-stone-50/50 space-y-3 text-xs">
                    <div className="flex gap-2">
                      <input
                        value={sec.title}
                        onChange={(e) => {
                          const next = [...edSections];
                          next[idx] = { ...sec, title: e.target.value };
                          setEdSections(next);
                        }}
                        placeholder="Section heading"
                        className="flex-1 px-3 py-1.5 rounded border border-stone-200 bg-white font-semibold"
                      />
                      <button
                        onClick={() => setEdSections((prev) => prev.filter((_, i) => i !== idx))}
                        className="px-2.5 py-1 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={4}
                      value={sec.content || ""}
                      onChange={(e) => {
                        const next = [...edSections];
                        next[idx] = { ...sec, content: e.target.value };
                        setEdSections(next);
                      }}
                      placeholder="Section body..."
                      className="w-full px-3 py-2 rounded border border-stone-200 bg-white"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "media" && (
            <div className="rounded-2xl border border-stone-200 bg-white p-6">
              <div className="flex items-center justify-between mb-6">
                <h1 className="font-serif text-2xl font-semibold text-stone-950">Media Library (Cloudinary)</h1>
                <label className="px-4 py-2 rounded-lg bg-stone-900 text-white text-xs font-semibold cursor-pointer">
                  Upload Image
                  <input type="file" accept="image/*" onChange={handleMediaUpload} className="hidden" />
                </label>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {media.map((m) => (
                  <div key={m._id} className="rounded-xl border border-stone-200 overflow-hidden bg-stone-50">
                    <img src={m.secureUrl} alt={m.altText || m.publicId} className="w-full h-32 object-cover" />
                    <div className="p-2 flex items-center justify-between text-[11px]">
                      <button
                        onClick={() => {
                          navigator.clipboard?.writeText(m.secureUrl);
                          notify("URL copied.");
                        }}
                        className="inline-flex items-center gap-1 text-stone-700 hover:text-stone-950 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" /> Copy
                      </button>
                      <button
                        onClick={async () => {
                          try {
                            await apiFetch(`/admin/media/${m._id}`, { method: "DELETE" });
                            setMedia((prev) => prev.filter((x) => x._id !== m._id));
                            notify("Asset deleted.");
                          } catch (err) {
                            notify(err instanceof Error ? err.message : "Delete failed.");
                          }
                        }}
                        className="text-red-600 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "newsletter" && (
            <div className="rounded-2xl border border-stone-200 bg-white p-6">
              <div className="flex items-center justify-between mb-5">
                <h1 className="font-serif text-2xl font-semibold text-stone-950">Newsletter Subscribers</h1>
                <a
                  href={`${API_BASE_URL}/admin/newsletter/export`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" /> Export CSV
                </a>
              </div>
              <div className="divide-y divide-stone-100 text-xs">
                {subscribers.map((s) => (
                  <div key={s._id} className="py-2.5 flex items-center justify-between">
                    <span className="font-medium text-stone-900">{s.email}</span>
                    <span className="px-2 py-0.5 rounded bg-stone-100 font-mono text-[10px] uppercase">{s.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "contacts" && (
            <div className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4">
              <h1 className="font-serif text-2xl font-semibold text-stone-950">Newsroom Contact Inbox</h1>
              {contacts.map((c) => (
                <div key={c._id} className="p-4 rounded-xl border border-stone-200 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <strong>{c.name} ({c.email})</strong>
                    <select
                      value={c.status}
                      onChange={async (e) => {
                        await apiFetch(`/admin/contacts/${c._id}`, {
                          method: "PATCH",
                          body: JSON.stringify({ status: e.target.value })
                        });
                        setContacts((prev) => prev.map((x) => (x._id === c._id ? { ...x, status: e.target.value } : x)));
                      }}
                      className="px-2 py-1 rounded border border-stone-200"
                    >
                      <option value="new">New</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                  <div className="font-semibold text-amber-800">{c.subject}</div>
                  <p className="text-stone-600">{c.message}</p>
                </div>
              ))}
            </div>
          )}

          {tab === "comments" && (
            <div className="rounded-2xl border border-stone-200 bg-white p-6 space-y-3">
              <h1 className="font-serif text-2xl font-semibold text-stone-950 mb-4">Comment Moderation</h1>
              {comments.map((c) => (
                <div key={c._id} className="p-4 rounded-xl border border-stone-200 text-xs flex items-start justify-between gap-4">
                  <div>
                    <div className="font-semibold text-stone-900">{c.authorName} &bull; <span className="font-mono uppercase">{c.status}</span></div>
                    <p className="text-stone-600 mt-1">{c.body}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={async () => {
                        await apiFetch(`/admin/comments/${c._id}`, { method: "PATCH", body: JSON.stringify({ status: "approved" }) });
                        setComments((prev) => prev.map((x) => (x._id === c._id ? { ...x, status: "approved" } : x)));
                      }}
                      className="px-2.5 py-1 rounded bg-emerald-600 text-white cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      onClick={async () => {
                        await apiFetch(`/admin/comments/${c._id}`, { method: "PATCH", body: JSON.stringify({ status: "rejected" }) });
                        setComments((prev) => prev.map((x) => (x._id === c._id ? { ...x, status: "rejected" } : x)));
                      }}
                      className="px-2.5 py-1 rounded bg-red-600 text-white cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "users" && (
            <div className="rounded-2xl border border-stone-200 bg-white p-6">
              <h1 className="font-serif text-2xl font-semibold text-stone-950 mb-4">Users &amp; Roles</h1>
              <div className="divide-y divide-stone-100 text-xs">
                {usersList.map((u) => (
                  <div key={u._id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-stone-900">{u.name}</div>
                      <div className="text-stone-500">{u.email}</div>
                    </div>
                    <select
                      value={u.role}
                      onChange={async (e) => {
                        try {
                          await apiFetch(`/admin/users/${u._id}`, {
                            method: "PATCH",
                            body: JSON.stringify({ role: e.target.value })
                          });
                          setUsersList((prev) => prev.map((x) => (x._id === u._id ? { ...x, role: e.target.value } : x)));
                          notify("Role updated.");
                        } catch (err) {
                          notify(err instanceof Error ? err.message : "Role update failed.");
                        }
                      }}
                      className="px-2.5 py-1 rounded border border-stone-200"
                    >
                      <option value="reader">reader</option>
                      <option value="author">author</option>
                      <option value="editor">editor</option>
                      <option value="admin">admin</option>
                      <option value="super_admin">super_admin</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "settings" && settings && (
            <div className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4 text-xs">
              <h1 className="font-serif text-2xl font-semibold text-stone-950">Site Settings, SEO &amp; Ads</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold mb-1">Site Name</label>
                  <input
                    value={settings.siteName}
                    onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Tagline</label>
                  <input
                    value={settings.tagline}
                    onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settings.ads?.enabled)}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      ads: { ...settings.ads!, enabled: e.target.checked }
                    })
                  }
                />
                Enable AdSense Placements
              </label>
              <button
                onClick={async () => {
                  await apiFetch("/admin/settings", { method: "PUT", body: JSON.stringify(settings) });
                  notify("Settings saved.");
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-stone-900 text-white font-semibold cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" /> Save Settings
              </button>
            </div>
          )}

          {(tab === "categories" || tab === "tags" || tab === "authors" || tab === "analytics" || tab === "audit") && (
            <div className="rounded-2xl border border-stone-200 bg-white p-6 text-xs space-y-3">
              <div className="flex items-center justify-between mb-3">
                <h1 className="font-serif text-2xl font-semibold text-stone-950 capitalize">{tab}</h1>
                <button onClick={() => void loadDashboard()} className="p-1.5 rounded border border-stone-200 cursor-pointer">
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
              {tab === "categories" && categories.map((c) => (
                <div key={c.slug} className="py-2 border-b border-stone-100 flex justify-between">
                  <span className="font-semibold">{c.name}</span>
                  <span className="font-mono text-stone-500">{c.slug}</span>
                </div>
              ))}
              {tab === "tags" && tags.map((t) => (
                <div key={t._id} className="py-2 border-b border-stone-100 flex justify-between">
                  <span>#{t.name}</span>
                  <span className="font-mono text-stone-500">{t.articleCount} articles</span>
                </div>
              ))}
              {tab === "authors" && authors.map((a) => (
                <div key={a._id} className="py-2 border-b border-stone-100 flex justify-between">
                  <span className="font-semibold">{a.name}</span>
                  <span className="text-stone-500">{a.role}</span>
                </div>
              ))}
              {tab === "audit" && auditLogs.map((l) => (
                <div key={l._id} className="py-2 border-b border-stone-100 flex justify-between">
                  <span><strong>{l.action}</strong> ({l.resourceType}) by {l.actorEmail || "system"}</span>
                  <span className="text-stone-400">{new Date(l.createdAt).toLocaleString()}</span>
                </div>
              ))}
              {tab === "analytics" && (
                <p className="text-stone-600">
                  Total published views are tracked in real time on each article and aggregated daily in <code>AnalyticsDaily</code>.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
