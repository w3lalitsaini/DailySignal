import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Check,
  Copy,
  Download,
  Edit3,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  MessageSquare,
  Moon,
  Plus,
  RefreshCw,
  Settings,
  Shield,
  Sun,
  Tag as TagIcon,
  Upload,
  Users,
  X
} from "lucide-react";
import { AnalyticsCharts, type AdminAnalyticsData } from "@/components/admin/AnalyticsCharts";
import { RichArticleEditor } from "@/components/admin/RichArticleEditor";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { useTheme } from "@/context/ThemeContext";
import { apiFetch, API_BASE_URL } from "@/lib/api";
import { updateSEO } from "@/lib/seo";
import type { ArticleItem, ArticleSection, CategoryItem, CustomAdItem, SiteSettings } from "@/types/editorial";

type AdminTab =
  | "dashboard"
  | "analytics"
  | "articles"
  | "editor"
  | "ads"
  | "media"
  | "categories"
  | "tags"
  | "authors"
  | "users"
  | "newsletter"
  | "contacts"
  | "comments"
  | "settings"
  | "audit";

const DEFAULT_SETTINGS: SiteSettings = {
  siteName: "DailySignal",
  tagline: "Independent Engineering, AI & Digital Culture Magazine",
  description: "",
  siteUrl: "https://dailysignal.dev",
  defaultImage: "",
  ads: {
    enabled: false,
    client: "",
    slots: { header: "", inArticle: "", sidebar: "", footer: "" },
    customAds: []
  },
  creatorProfile: {
    name: "Lalit Saini",
    role: "Full-Stack Developer & Creator",
    bio: "I build production web platforms, AI-powered workflows, and high-craft digital products.",
    portfolioUrl: "https://github.com/w3lalitsaini",
    ctaLabel: "View Portfolio",
    badge: "Creator & Developer",
    availableForWork: true
  }
};

export default function AdminPage() {
  const { user, loading, isEditorialStaff, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { refreshSettings } = useSettings();
  const navigate = useNavigate();
  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [toast, setToast] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [metrics, setMetrics] = useState<Record<string, number>>({});
  const [analyticsData, setAnalyticsData] = useState<AdminAnalyticsData | null>(null);
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [articleSearch, setArticleSearch] = useState("");
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [tags, setTags] = useState<Array<{ _id: string; name: string; slug: string; articleCount: number }>>([]);
  const [authors, setAuthors] = useState<Array<{ _id: string; name: string; slug: string; role: string }>>([]);
  const [media, setMedia] = useState<Array<{ _id: string; publicId: string; secureUrl: string; format: string; altText?: string }>>([]);
  const [usersList, setUsersList] = useState<Array<{ _id: string; name: string; email: string; role: string; status: string }>>([]);
  const [subscribers, setSubscribers] = useState<Array<{ _id: string; email: string; status: string; source: string; createdAt: string }>>([]);
  const [contacts, setContacts] = useState<Array<{ _id: string; name: string; email: string; subject: string; message: string; status: string }>>([]);
  const [comments, setComments] = useState<Array<{ _id: string; authorName: string; body: string; status: string }>>([]);
  const [auditLogs, setAuditLogs] = useState<Array<{ _id: string; actorEmail?: string; action: string; resourceType: string; createdAt: string }>>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  const [newAd, setNewAd] = useState<CustomAdItem>({
    id: "",
    placement: "inArticle",
    size: "standard",
    label: "Sponsored",
    title: "",
    description: "",
    cta: "Learn More",
    href: "",
    imageUrl: "",
    backgroundImageUrl: "",
    videoUrl: "",
    closeDelaySeconds: 5,
    isActive: true
  });
  const [editingAdId, setEditingAdId] = useState<string | null>(null);
  const [uploadingAdField, setUploadingAdField] = useState<"imageUrl" | "backgroundImageUrl" | "videoUrl" | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Editor state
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
    updateSEO({ title: "Editorial CMS", noIndex: true });
    if (!loading && !isEditorialStaff) {
      navigate("/login");
    }
  }, [loading, isEditorialStaff, navigate]);

  const loadArticles = useCallback(async () => {
    try {
      const sp = new URLSearchParams({ limit: "100" });
      if (statusFilter) sp.set("status", statusFilter);
      if (articleSearch.trim()) sp.set("q", articleSearch.trim());
      const res = await apiFetch<{ articles: ArticleItem[] }>(`/admin/articles?${sp.toString()}`);
      setArticles(res.data.articles);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load articles.");
    }
  }, [statusFilter, articleSearch]);

  const loadCoreAdminData = useCallback(async () => {
    try {
      const [dashRes, analyticsRes, catRes, authRes] = await Promise.all([
        apiFetch<{ metrics: Record<string, number> }>("/admin/dashboard"),
        apiFetch<AdminAnalyticsData>("/admin/analytics").catch(() => null),
        apiFetch<{ categories: CategoryItem[] }>("/admin/categories"),
        apiFetch<{ authors: typeof authors }>("/admin/authors")
      ]);
      setMetrics(dashRes.data.metrics);
      if (analyticsRes) setAnalyticsData(analyticsRes.data);
      setCategories(catRes.data.categories);
      if (!edCategoryId && catRes.data.categories[0]?._id) setEdCategoryId(catRes.data.categories[0]._id);
      setAuthors(authRes.data.authors);
      if (!edAuthorId && authRes.data.authors[0]?._id) setEdAuthorId(authRes.data.authors[0]._id);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Could not load admin dashboard data.");
    }
  }, [edCategoryId, edAuthorId]);

  useEffect(() => {
    if (!isEditorialStaff) return;
    void loadCoreAdminData();
    void loadArticles();
    apiFetch<{ settings: SiteSettings }>("/admin/settings")
      .then((r) => r.data.settings && setSettings({ ...DEFAULT_SETTINGS, ...r.data.settings }))
      .catch(() => {});
  }, [isEditorialStaff, loadCoreAdminData, loadArticles]);

  useEffect(() => {
    if (!isEditorialStaff) return;
    if (tab === "articles") void loadArticles();
    if (tab === "analytics" || tab === "dashboard") {
      apiFetch<AdminAnalyticsData>("/admin/analytics").then((r) => setAnalyticsData(r.data)).catch(() => {});
    }
    if (tab === "tags") apiFetch<{ tags: typeof tags }>("/admin/tags").then((r) => setTags(r.data.tags)).catch(() => {});
    if (tab === "media") apiFetch<{ assets: typeof media }>("/admin/media").then((r) => setMedia(r.data.assets)).catch(() => {});
    if (tab === "users") apiFetch<{ users: typeof usersList }>("/admin/users").then((r) => setUsersList(r.data.users)).catch(() => {});
    if (tab === "newsletter") apiFetch<{ subscribers: typeof subscribers }>("/admin/newsletter").then((r) => setSubscribers(r.data.subscribers)).catch(() => {});
    if (tab === "contacts") apiFetch<{ contacts: typeof contacts }>("/admin/contacts").then((r) => setContacts(r.data.contacts)).catch(() => {});
    if (tab === "comments") apiFetch<{ comments: typeof comments }>("/admin/comments").then((r) => setComments(r.data.comments)).catch(() => {});
    if (tab === "audit") apiFetch<{ logs: typeof auditLogs }>("/admin/audit-logs").then((r) => setAuditLogs(r.data.logs)).catch(() => {});
  }, [tab, isEditorialStaff, loadArticles]);

  const saveSettings = async (nextSettings: SiteSettings, msg = "Settings saved.") => {
    setSavingSettings(true);
    try {
      const res = await apiFetch<{ settings: SiteSettings }>("/admin/settings", {
        method: "PUT",
        body: JSON.stringify(nextSettings)
      });
      setSettings({ ...DEFAULT_SETTINGS, ...res.data.settings });
      await refreshSettings();
      notify(msg);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  const resetAdForm = () => {
    setEditingAdId(null);
    setNewAd({
      id: "",
      placement: "inArticle",
      size: "standard",
      label: "Sponsored",
      title: "",
      description: "",
      cta: "Learn More",
      href: "",
      imageUrl: "",
      backgroundImageUrl: "",
      videoUrl: "",
      closeDelaySeconds: 5,
      isActive: true
    });
  };

  const handleAdImageUpload = async (field: "imageUrl" | "backgroundImageUrl" | "videoUrl", file: File) => {
    setUploadingAdField(field);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "branding");
    try {
      const res = await apiFetch<{ asset: { secureUrl: string } }>("/admin/media/upload", {
        method: "POST",
        body: fd
      });
      setNewAd((prev) => ({ ...prev, [field]: res.data.asset.secureUrl }));
      setToast(field === "videoUrl" ? "Video uploaded from your computer!" : "Image uploaded from your computer!");
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadingAdField(null);
    }
  };

  const handleAddCustomAd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAd.title.trim() || !newAd.href.trim()) return;
    const existingAds = settings.ads?.customAds || [];
    const nextCustomAds = editingAdId
      ? existingAds.map((ad) => (ad.id === editingAdId ? { ...newAd, id: editingAdId } : ad))
      : [{ ...newAd, id: `ad_${Date.now()}` }, ...existingAds];
    const nextSettings: SiteSettings = {
      ...settings,
      ads: {
        enabled: settings.ads?.enabled ?? false,
        client: settings.ads?.client ?? "",
        slots: settings.ads?.slots ?? { header: "", inArticle: "", sidebar: "", footer: "" },
        customAds: nextCustomAds
      }
    };
    await saveSettings(nextSettings, editingAdId ? "Custom ad updated!" : "Custom ad added!");
    resetAdForm();
  };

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
      void loadCoreAdminData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save article.");
    }
  };

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMedia(true);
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
    } finally {
      setUploadingMedia(false);
      e.target.value = "";
    }
  };

  if (loading || !isEditorialStaff) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-[#57534e]">Loading Editorial CMS...</div>;
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "analytics", label: "Analytics & Graphs", icon: <BarChart3 className="w-4 h-4" /> },
    { id: "articles", label: "Articles", icon: <FileText className="w-4 h-4" />, badge: metrics.totalArticles },
    { id: "editor", label: "Blog Writer", icon: <Edit3 className="w-4 h-4" /> },
    { id: "ads", label: "Ads & Sponsors", icon: <Megaphone className="w-4 h-4" /> },
    { id: "media", label: "Media Library", icon: <ImageIcon className="w-4 h-4" /> },
    { id: "categories", label: "Categories", icon: <FolderOpen className="w-4 h-4" /> },
    { id: "tags", label: "Tags", icon: <TagIcon className="w-4 h-4" /> },
    { id: "authors", label: "Authors", icon: <Users className="w-4 h-4" /> },
    { id: "users", label: "Users & Roles", icon: <Shield className="w-4 h-4" /> },
    { id: "newsletter", label: "Newsletter", icon: <Mail className="w-4 h-4" /> },
    { id: "contacts", label: "Inbox", icon: <Mail className="w-4 h-4" />, badge: metrics.unreadContacts },
    { id: "comments", label: "Comments", icon: <MessageSquare className="w-4 h-4" />, badge: metrics.pendingComments },
    { id: "settings", label: "Site & Portfolio", icon: <Settings className="w-4 h-4" /> },
    { id: "audit", label: "Audit Logs", icon: <Activity className="w-4 h-4" /> }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#fcfbf8] dark:bg-[#0d1117] text-[#141413] dark:text-[#f0f6fc]">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-teal-700 text-white text-xs font-semibold shadow-xl">
          {toast}
        </div>
      )}

      {/* Top Bar */}
      <header className="sticky top-0 z-40 h-14 border-b border-[#e7e5e0] dark:border-[#262c36] bg-white/95 dark:bg-[#131820]/95 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link to="/" className="inline-flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-teal-700 text-white flex items-center justify-center font-serif font-bold text-sm">
              D
            </span>
            <span className="font-serif text-lg font-bold">DailySignal</span>
          </Link>
          <span className="hidden sm:inline-block text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 font-semibold">
            Studio CMS
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] text-xs font-medium hover:bg-[#f3f1eb] dark:hover:bg-[#161b22]"
          >
            <span>Live Site</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={async () => {
              await logout();
              navigate("/login");
            }}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141413] dark:bg-[#161b22] text-white text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            aria-label={mobileNavOpen ? "Close CMS menu" : "Open CMS menu"}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] text-xs font-semibold cursor-pointer"
          >
            {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span>Menu</span>
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over CMS Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/50 backdrop-blur-xs flex justify-end"
          onClick={() => setMobileNavOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[85vw] h-full bg-white dark:bg-[#131820] border-l border-[#e7e5e0] dark:border-[#262c36] p-4 overflow-y-auto shadow-2xl flex flex-col justify-between"
          >
            <div className="space-y-1">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#e7e5e0] dark:border-[#262c36]">
                <div>
                  <div className="text-xs font-semibold truncate">{user?.name}</div>
                  <div className="text-[10px] font-mono uppercase text-teal-700 dark:text-teal-400">{user?.role}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close CMS menu"
                  className="p-1.5 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                    tab === item.id
                      ? "bg-teal-700 text-white shadow-xs"
                      : "text-[#374151] dark:text-[#c9d1d9] hover:bg-[#f3f1eb] dark:hover:bg-[#161b22]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                        tab === item.id ? "bg-white/20 text-white" : "bg-[#f3f1eb] dark:bg-[#161b22]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div className="pt-4 mt-4 border-t border-[#e7e5e0] dark:border-[#262c36] flex flex-col gap-2">
              <Link
                to="/"
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] text-xs font-semibold"
              >
                <span>Live Site</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <button
                onClick={async () => {
                  await logout();
                  navigate("/login");
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#141413] dark:bg-[#161b22] text-white text-xs font-semibold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row gap-6">
        {/* Desktop Scrollable Sidebar */}
        <aside className="hidden lg:block lg:w-64 shrink-0">
          <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-3 space-y-1 lg:sticky lg:top-18 lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto">
            <div className="px-3 py-2 border-b border-[#e7e5e0] dark:border-[#262c36] mb-2">
              <div className="text-xs font-semibold truncate">{user?.name}</div>
              <div className="text-[10px] font-mono uppercase text-teal-700 dark:text-teal-400">{user?.role}</div>
            </div>
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                  tab === item.id
                    ? "bg-teal-700 text-white shadow-xs"
                    : "text-[#374151] dark:text-[#c9d1d9] hover:bg-[#f3f1eb] dark:hover:bg-[#161b22]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                      tab === item.id ? "bg-white/20 text-white" : "bg-[#f3f1eb] dark:bg-[#161b22]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 space-y-6">
          {loadError && (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-800 dark:text-red-300 flex items-center justify-between">
              <span>{loadError}</span>
              <button onClick={() => void loadCoreAdminData()} className="underline font-semibold cursor-pointer">
                Retry
              </button>
            </div>
          )}

          {tab === "dashboard" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-serif text-2xl sm:text-3xl font-semibold">Newsroom Overview</h1>
                  <p className="text-xs text-[#57534e] dark:text-[#8b949e]">Live publication metrics &amp; visual breakdowns.</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setTab("ads")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] text-xs font-semibold cursor-pointer"
                  >
                    <Megaphone className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" /> Manage Ads
                  </button>
                  <button
                    onClick={resetEditor}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> New Article
                  </button>
                </div>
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
                  <div key={m.label} className="p-4 rounded-xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]">
                    <div className="text-[11px] text-[#57534e] dark:text-[#8b949e] font-medium">{m.label}</div>
                    <div className="font-serif text-2xl font-bold mt-1">{m.value}</div>
                  </div>
                ))}
              </div>

              <AnalyticsCharts data={analyticsData} />
            </div>
          )}

          {tab === "analytics" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="font-serif text-2xl sm:text-3xl font-semibold">Website &amp; Content Analytics</h1>
                  <p className="text-xs text-[#57534e] dark:text-[#8b949e]">Traffic, readership, category distribution, and audience engagement.</p>
                </div>
                <button
                  onClick={() => apiFetch<AdminAnalyticsData>("/admin/analytics").then((r) => setAnalyticsData(r.data))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] text-xs font-medium cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Refresh
                </button>
              </div>
              <AnalyticsCharts data={analyticsData} />
            </div>
          )}

          {tab === "articles" && (
            <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <h1 className="font-serif text-2xl font-semibold">All Articles ({articles.length})</h1>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    value={articleSearch}
                    onChange={(e) => setArticleSearch(e.target.value)}
                    placeholder="Filter by title or slug..."
                    className="px-3 py-1.5 text-xs rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
                  />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-1.5 text-xs rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
                  >
                    <option value="">All Statuses</option>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="in_review">In Review</option>
                    <option value="approved">Approved</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="archived">Archived</option>
                  </select>
                  <button onClick={() => void loadArticles()} className="p-1.5 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] cursor-pointer">
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={resetEditor} className="px-3.5 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold cursor-pointer">
                    + New
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#e7e5e0] dark:border-[#262c36] text-[#57534e] dark:text-[#8b949e]">
                    <tr>
                      <th className="py-2.5 pr-4">Title</th>
                      <th className="py-2.5 pr-4">Category</th>
                      <th className="py-2.5 pr-4">Views</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e7e5e0] dark:divide-[#262c36]">
                    {articles.map((a) => (
                      <tr key={a._id || a.slug}>
                        <td className="py-3 pr-4 font-medium max-w-xs truncate">{a.title}</td>
                        <td className="py-3 pr-4 text-[#57534e] dark:text-[#8b949e]">{a.categorySlug}</td>
                        <td className="py-3 pr-4 font-mono text-[#57534e] dark:text-[#8b949e]">{a.viewCount ?? 0}</td>
                        <td className="py-3 pr-4">
                          <span className="px-2 py-0.5 rounded bg-[#f3f1eb] dark:bg-[#161b22] font-mono text-[10px] uppercase">
                            {a.status}
                          </span>
                        </td>
                        <td className="py-3 text-right space-x-2 whitespace-nowrap">
                          <button onClick={() => openEditorForArticle(a._id!)} className="text-teal-700 dark:text-teal-400 hover:underline cursor-pointer">
                            Edit
                          </button>
                          <button
                            onClick={async () => {
                              await apiFetch(`/admin/articles/${a._id}/duplicate`, { method: "POST" });
                              notify("Article duplicated.");
                              void loadArticles();
                            }}
                            className="text-[#57534e] dark:text-[#8b949e] hover:underline cursor-pointer"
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
                              className="text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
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
            <RichArticleEditor
              editingId={editingId}
              title={edTitle}
              setTitle={setEdTitle}
              slug={edSlug}
              setSlug={setEdSlug}
              excerpt={edExcerpt}
              setExcerpt={setEdExcerpt}
              categoryId={edCategoryId}
              setCategoryId={setEdCategoryId}
              authorId={edAuthorId}
              setAuthorId={setEdAuthorId}
              heroImage={edHeroImage}
              setHeroImage={setEdHeroImage}
              tags={edTags}
              setTags={setEdTags}
              lead={edLead}
              setLead={setEdLead}
              sections={edSections}
              setSections={setEdSections}
              featured={edFeatured}
              setFeatured={setEdFeatured}
              trending={edTrending}
              setTrending={setEdTrending}
              categories={categories}
              authors={authors}
              userRole={user!.role}
              onSave={handleSaveArticle}
              notify={notify}
            />
          )}

          {tab === "ads" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6 space-y-4 text-xs">
                <div className="flex items-center justify-between pb-3 border-b border-[#e7e5e0] dark:border-[#262c36]">
                  <div>
                    <h1 className="font-serif text-2xl font-semibold">Google AdSense Configuration</h1>
                    <p className="text-[#57534e] dark:text-[#8b949e]">Consent-gated Google AdSense placements across the publication.</p>
                  </div>
                  <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(settings.ads?.enabled)}
                      onChange={(e) =>
                        setSettings({ ...settings, ads: { ...settings.ads!, enabled: e.target.checked } })
                      }
                      className="w-4 h-4 accent-teal-700"
                    />
                    <span>Enable Google Ads</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold mb-1">AdSense Client ID</label>
                    <input
                      value={settings.ads?.client || ""}
                      onChange={(e) => setSettings({ ...settings, ads: { ...settings.ads!, client: e.target.value } })}
                      placeholder="ca-pub-xxxxxxxxxxxxxxxx"
                      className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Header Slot ID</label>
                    <input
                      value={settings.ads?.slots?.header || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          ads: { ...settings.ads!, slots: { ...settings.ads!.slots, header: e.target.value } }
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">In-Article Slot ID</label>
                    <input
                      value={settings.ads?.slots?.inArticle || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          ads: { ...settings.ads!, slots: { ...settings.ads!.slots, inArticle: e.target.value } }
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Sidebar / Footer Slot ID</label>
                    <input
                      value={settings.ads?.slots?.footer || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          ads: { ...settings.ads!, slots: { ...settings.ads!.slots, footer: e.target.value } }
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117] font-mono"
                    />
                  </div>
                </div>

                <button
                  onClick={() => void saveSettings(settings, "Google AdSense settings updated.")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-semibold cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" /> Save AdSense Settings
                </button>
              </div>

              <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6 space-y-5 text-xs">
                <div>
                  <h2 className="font-serif text-xl font-semibold">Custom Sponsor Ads</h2>
                  <p className="text-[#57534e] dark:text-[#8b949e]">
                    Create and manage custom sponsor cards shown across homepage and article placements.
                  </p>
                </div>

                <form onSubmit={handleAddCustomAd} className="p-4 rounded-xl border border-[#e7e5e0] dark:border-[#262c36] bg-[#fcfbf8] dark:bg-[#0d1117] space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block font-semibold mb-1">Placement</label>
                      <select
                        value={newAd.placement}
                        onChange={(e) => setNewAd({ ...newAd, placement: e.target.value as CustomAdItem["placement"] })}
                        className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]"
                      >
                        <option value="header">Header (Homepage)</option>
                        <option value="inArticle">In-Article</option>
                        <option value="sidebar">Sidebar</option>
                        <option value="footer">Footer</option>
                        <option value="popup">Popup / Video Overlay</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Ad Size</label>
                      <select
                        value={newAd.size || "standard"}
                        onChange={(e) => setNewAd({ ...newAd, size: e.target.value as CustomAdItem["size"] })}
                        className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]"
                      >
                        <option value="compact">Compact (Sidebar / Small)</option>
                        <option value="standard">Standard Card</option>
                        <option value="banner">Wide Banner</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Badge Label</label>
                      <input
                        value={newAd.label}
                        onChange={(e) => setNewAd({ ...newAd, label: e.target.value })}
                        placeholder="Sponsored / Partner"
                        className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">CTA Button Text</label>
                      <input
                        value={newAd.cta}
                        onChange={(e) => setNewAd({ ...newAd, cta: e.target.value })}
                        placeholder="Learn More"
                        className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold mb-1">Sponsor Title *</label>
                      <input
                        required
                        value={newAd.title}
                        onChange={(e) => setNewAd({ ...newAd, title: e.target.value })}
                        placeholder="e.g. Build with Lalit Saini"
                        className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Target URL *</label>
                      <input
                        required
                        value={newAd.href}
                        onChange={(e) => setNewAd({ ...newAd, href: e.target.value })}
                        placeholder="https://... or /contact"
                        className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Description</label>
                    <input
                      value={newAd.description}
                      onChange={(e) => setNewAd({ ...newAd, description: e.target.value })}
                      placeholder="Short sponsor message..."
                      className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold mb-1">Thumbnail / Logo Image (optional)</label>
                      <div className="flex gap-2">
                        <input
                          value={newAd.imageUrl || ""}
                          onChange={(e) => setNewAd({ ...newAd, imageUrl: e.target.value })}
                          placeholder="https://... or upload from device"
                          className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] hover:border-teal-600 cursor-pointer shrink-0 font-semibold">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingAdField === "imageUrl" ? "..." : "Upload"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) void handleAdImageUpload("imageUrl", file);
                              e.target.value = "";
                            }}
                          />
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Background Image (optional)</label>
                      <div className="flex gap-2">
                        <input
                          value={newAd.backgroundImageUrl || ""}
                          onChange={(e) => setNewAd({ ...newAd, backgroundImageUrl: e.target.value })}
                          placeholder="https://... or upload from device"
                          className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] hover:border-teal-600 cursor-pointer shrink-0 font-semibold">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingAdField === "backgroundImageUrl" ? "..." : "Upload"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) void handleAdImageUpload("backgroundImageUrl", file);
                              e.target.value = "";
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold mb-1">Video Ad URL (optional, for Popup / Video Ads)</label>
                      <div className="flex gap-2">
                        <input
                          value={newAd.videoUrl || ""}
                          onChange={(e) => setNewAd({ ...newAd, videoUrl: e.target.value })}
                          placeholder="https://... (.mp4/.webm) or upload video"
                          className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]"
                        />
                        <label className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] hover:border-teal-600 cursor-pointer shrink-0 font-semibold ${uploadingAdField === "videoUrl" ? "opacity-60 pointer-events-none" : ""}`}>
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingAdField === "videoUrl" ? "Uploading..." : "Upload Video"}</span>
                          <input
                            type="file"
                            accept="video/mp4,video/webm,video/quicktime"
                            disabled={uploadingAdField === "videoUrl"}
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) void handleAdImageUpload("videoUrl", file);
                              e.target.value = "";
                            }}
                          />
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Close Button Lock Timer (seconds, Popup Ads)</label>
                      <input
                        type="number"
                        min={0}
                        max={60}
                        value={newAd.closeDelaySeconds ?? 5}
                        onChange={(e) => setNewAd({ ...newAd, closeDelaySeconds: Math.max(0, Math.min(60, Number(e.target.value) || 0)) })}
                        className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      disabled={savingSettings || uploadingAdField !== null}
                      className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-semibold cursor-pointer disabled:opacity-60"
                    >
                      {savingSettings ? "Saving..." : editingAdId ? "Save Changes" : "+ Add Custom Ad"}
                    </button>
                    {editingAdId && (
                      <button
                        type="button"
                        onClick={resetAdForm}
                        className="px-4 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] font-semibold cursor-pointer"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </form>

                <div className="divide-y divide-[#e7e5e0] dark:divide-[#262c36]">
                  {(settings.ads?.customAds || []).length === 0 ? (
                    <p className="py-4 text-[#57534e] dark:text-[#8b949e]">No custom ads added yet.</p>
                  ) : (
                    (settings.ads?.customAds || []).map((ad) => (
                      <div key={ad.id} className="py-3 flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 font-mono text-[10px] uppercase">
                              {ad.placement}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-stone-100 dark:bg-[#161b22] text-stone-600 dark:text-stone-300 font-mono text-[10px] uppercase">
                              {ad.size || "standard"}
                            </span>
                            <strong className="text-sm">{ad.title}</strong>
                          </div>
                          <p className="text-[#57534e] dark:text-[#8b949e] mt-0.5">{ad.description} &rarr; {ad.href}</p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingAdId(ad.id);
                              setNewAd({
                                id: ad.id,
                                placement: ad.placement,
                                size: ad.size || "standard",
                                label: ad.label || "Sponsored",
                                title: ad.title,
                                description: ad.description || "",
                                cta: ad.cta || "Learn More",
                                href: ad.href,
                                imageUrl: ad.imageUrl || "",
                                backgroundImageUrl: ad.backgroundImageUrl || "",
                                videoUrl: ad.videoUrl || "",
                                closeDelaySeconds: ad.closeDelaySeconds ?? 5,
                                isActive: ad.isActive
                              });
                            }}
                            className="text-teal-700 dark:text-teal-400 font-semibold hover:underline cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const nextAds = (settings.ads?.customAds || []).map((x) =>
                                x.id === ad.id ? { ...x, isActive: !x.isActive } : x
                              );
                              void saveSettings({ ...settings, ads: { ...settings.ads!, customAds: nextAds } }, "Ad status updated.");
                            }}
                            className={`px-2.5 py-1 rounded font-semibold cursor-pointer ${
                              ad.isActive ? "bg-emerald-100 text-emerald-800" : "bg-stone-200 text-stone-700"
                            }`}
                          >
                            {ad.isActive ? "Active" : "Paused"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const nextAds = (settings.ads?.customAds || []).filter((x) => x.id !== ad.id);
                              void saveSettings({ ...settings, ads: { ...settings.ads!, customAds: nextAds } }, "Custom ad removed.");
                            }}
                            className="text-red-600 hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === "media" && (
            <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6">
              <div className="flex items-center justify-between mb-6">
                <h1 className="font-serif text-2xl font-semibold">Media Library (Cloudinary)</h1>
                <label className={`px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold cursor-pointer ${uploadingMedia ? "opacity-60 pointer-events-none" : ""}`}>
                  {uploadingMedia ? "Uploading..." : "Upload Image"}
                  <input type="file" accept="image/*" disabled={uploadingMedia} onChange={handleMediaUpload} className="hidden" />
                </label>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {media.map((m) => (
                  <div key={m._id} className="rounded-xl border border-[#e7e5e0] dark:border-[#262c36] overflow-hidden">
                    <img src={m.secureUrl} alt={m.altText || m.publicId} loading="lazy" className="w-full h-32 object-cover" />
                    <div className="p-2 flex items-center justify-between text-[11px]">
                      <button
                        onClick={() => {
                          navigator.clipboard?.writeText(m.secureUrl);
                          notify("URL copied.");
                        }}
                        className="inline-flex items-center gap-1 cursor-pointer"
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
            <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6">
              <div className="flex items-center justify-between mb-5">
                <h1 className="font-serif text-2xl font-semibold">Newsletter Subscribers</h1>
                <a
                  href={`${API_BASE_URL}/admin/newsletter/export`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" /> Export CSV
                </a>
              </div>
              <div className="divide-y divide-[#e7e5e0] dark:divide-[#262c36] text-xs">
                {subscribers.map((s) => (
                  <div key={s._id} className="py-2.5 flex items-center justify-between">
                    <span className="font-medium">{s.email}</span>
                    <span className="px-2 py-0.5 rounded bg-[#f3f1eb] dark:bg-[#161b22] font-mono text-[10px] uppercase">{s.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "contacts" && (
            <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6 space-y-4">
              <h1 className="font-serif text-2xl font-semibold">Newsroom Contact Inbox</h1>
              {contacts.map((c) => (
                <div key={c._id} className="p-4 rounded-xl border border-[#e7e5e0] dark:border-[#262c36] text-xs space-y-2">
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
                      className="px-2 py-1 rounded border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
                    >
                      <option value="new">New</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                  <div className="font-semibold text-teal-700 dark:text-teal-400">{c.subject}</div>
                  <p className="text-[#57534e] dark:text-[#8b949e]">{c.message}</p>
                </div>
              ))}
            </div>
          )}

          {tab === "comments" && (
            <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6 space-y-3">
              <h1 className="font-serif text-2xl font-semibold mb-4">Comment Moderation</h1>
              {comments.map((c) => (
                <div key={c._id} className="p-4 rounded-xl border border-[#e7e5e0] dark:border-[#262c36] text-xs flex items-start justify-between gap-4">
                  <div>
                    <div className="font-semibold">{c.authorName} &bull; <span className="font-mono uppercase">{c.status}</span></div>
                    <p className="text-[#57534e] dark:text-[#8b949e] mt-1">{c.body}</p>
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
            <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6">
              <h1 className="font-serif text-2xl font-semibold mb-4">Users &amp; Roles</h1>
              <div className="divide-y divide-[#e7e5e0] dark:divide-[#262c36] text-xs">
                {usersList.map((u) => (
                  <div key={u._id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold">{u.name}</div>
                      <div className="text-[#57534e] dark:text-[#8b949e]">{u.email}</div>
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
                      className="px-2.5 py-1 rounded border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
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

          {tab === "settings" && (
            <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6 space-y-5 text-xs">
              <h1 className="font-serif text-2xl font-semibold">Site Settings &amp; Creator Portfolio</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold mb-1">Site Name</label>
                  <input
                    value={settings.siteName}
                    onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Tagline</label>
                  <input
                    value={settings.tagline}
                    onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#e7e5e0] dark:border-[#262c36] space-y-3">
                <h2 className="font-serif text-lg font-semibold">Developer / Creator Portfolio Card (Footer)</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold mb-1">Your Name</label>
                    <input
                      value={settings.creatorProfile?.name || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          creatorProfile: { ...settings.creatorProfile!, name: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Role / Headline</label>
                    <input
                      value={settings.creatorProfile?.role || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          creatorProfile: { ...settings.creatorProfile!, role: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Portfolio URL</label>
                    <input
                      value={settings.creatorProfile?.portfolioUrl || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          creatorProfile: { ...settings.creatorProfile!, portfolioUrl: e.target.value }
                        })
                      }
                      placeholder="https://your-portfolio.com"
                      className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Button Label</label>
                    <input
                      value={settings.creatorProfile?.ctaLabel || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          creatorProfile: { ...settings.creatorProfile!, ctaLabel: e.target.value }
                        })
                      }
                      placeholder="View Portfolio"
                      className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Short Bio for Clients</label>
                  <textarea
                    rows={2}
                    value={settings.creatorProfile?.bio || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        creatorProfile: { ...settings.creatorProfile!, bio: e.target.value }
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
                  />
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(settings.creatorProfile?.availableForWork)}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        creatorProfile: { ...settings.creatorProfile!, availableForWork: e.target.checked }
                      })
                    }
                  />
                  Show &ldquo;Available for Clients&rdquo; badge
                </label>
              </div>

              <button
                onClick={() => void saveSettings(settings, "Site & portfolio settings saved.")}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-semibold cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" /> Save Settings
              </button>
            </div>
          )}

          {(tab === "categories" || tab === "tags" || tab === "authors" || tab === "audit") && (
            <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6 text-xs space-y-3">
              <div className="flex items-center justify-between mb-3">
                <h1 className="font-serif text-2xl font-semibold capitalize">{tab}</h1>
                <button onClick={() => void loadCoreAdminData()} className="p-1.5 rounded border border-[#e7e5e0] dark:border-[#262c36] cursor-pointer">
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
              {tab === "categories" && categories.map((c) => (
                <div key={c.slug} className="py-2 border-b border-[#e7e5e0] dark:border-[#262c36] flex justify-between">
                  <span className="font-semibold">{c.name}</span>
                  <span className="font-mono text-[#57534e]">{c.slug}</span>
                </div>
              ))}
              {tab === "tags" && tags.map((t) => (
                <div key={t._id} className="py-2 border-b border-[#e7e5e0] dark:border-[#262c36] flex justify-between">
                  <span>#{t.name}</span>
                  <span className="font-mono text-[#57534e]">{t.articleCount} articles</span>
                </div>
              ))}
              {tab === "authors" && authors.map((a) => (
                <div key={a._id} className="py-2 border-b border-[#e7e5e0] dark:border-[#262c36] flex justify-between">
                  <span className="font-semibold">{a.name}</span>
                  <span className="text-[#57534e]">{a.role}</span>
                </div>
              ))}
              {tab === "audit" && auditLogs.map((l) => (
                <div key={l._id} className="py-2 border-b border-[#e7e5e0] dark:border-[#262c36] flex justify-between">
                  <span><strong>{l.action}</strong> ({l.resourceType}) by {l.actorEmail || "system"}</span>
                  <span className="text-[#57534e]">{new Date(l.createdAt).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
