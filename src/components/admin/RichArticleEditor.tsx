import React, { useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Code2,
  Eye,
  Image as ImageIcon,
  ImagePlus,
  List,
  Plus,
  Quote,
  Sparkles,
  Trash2,
  Wand2
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { ArticleSection, CategoryItem } from "@/types/editorial";

interface RichArticleEditorProps {
  editingId: string | null;
  title: string;
  setTitle: (v: string) => void;
  slug: string;
  setSlug: (v: string) => void;
  excerpt: string;
  setExcerpt: (v: string) => void;
  categoryId: string;
  setCategoryId: (v: string) => void;
  authorId: string;
  setAuthorId: (v: string) => void;
  heroImage: string;
  setHeroImage: (v: string) => void;
  tags: string;
  setTags: (v: string) => void;
  lead: string;
  setLead: (v: string) => void;
  sections: ArticleSection[];
  setSections: React.Dispatch<React.SetStateAction<ArticleSection[]>>;
  featured: boolean;
  setFeatured: (v: boolean) => void;
  trending: boolean;
  setTrending: (v: boolean) => void;
  categories: CategoryItem[];
  authors: Array<{ _id: string; name: string }>;
  userRole: string;
  onSave: (status?: string) => Promise<void>;
  notify: (msg: string) => void;
}

export function RichArticleEditor(props: RichArticleEditorProps) {
  const [aiTopic, setAiTopic] = useState("");
  const [aiImagePrompt, setAiImagePrompt] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [preview, setPreview] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [uploadingInlineIdx, setUploadingInlineIdx] = useState<number | null>(null);
  const [savingStatus, setSavingStatus] = useState<string | null>(null);

  const handleGeminiArticle = async () => {
    if (!aiTopic.trim()) return;
    setAiLoading(true);
    try {
      const catName = props.categories.find((c) => c._id === props.categoryId)?.name;
      const res = await apiFetch<{
        generated: {
          title: string;
          excerpt: string;
          tags: string[];
          lead: string;
          sections: ArticleSection[];
        };
      }>("/admin/ai/generate-article", {
        method: "POST",
        body: JSON.stringify({ topic: aiTopic.trim(), categoryName: catName })
      });
      const g = res.data.generated;
      if (g.title) props.setTitle(g.title);
      if (g.excerpt) props.setExcerpt(g.excerpt);
      if (Array.isArray(g.tags)) props.setTags(g.tags.join(", "));
      if (g.lead) props.setLead(g.lead);
      if (Array.isArray(g.sections) && g.sections.length > 0) props.setSections(g.sections);
      props.notify("Article generated with Gemini AI!");
    } catch (err) {
      props.notify(err instanceof Error ? err.message : "Gemini generation failed.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleGeminiImage = async (targetSectionIdx?: number) => {
    const promptText = aiImagePrompt.trim() || aiTopic.trim() || props.title.trim();
    if (!promptText) {
      props.notify("Enter an image prompt or article title first.");
      return;
    }
    setAiLoading(true);
    try {
      const res = await apiFetch<{ url: string }>("/admin/ai/generate-image", {
        method: "POST",
        body: JSON.stringify({ prompt: promptText })
      });
      if (targetSectionIdx !== undefined) {
        updateSection(targetSectionIdx, {
          image: { url: res.data.url, alt: promptText, caption: "" }
        });
        props.notify("Inline image generated!");
      } else {
        props.setHeroImage(res.data.url);
        props.notify("Hero image generated!");
      }
    } catch (err) {
      props.notify(err instanceof Error ? err.message : "Gemini image generation failed.");
    } finally {
      setAiLoading(false);
    }
  };

  const updateSection = (idx: number, patch: Partial<ArticleSection>) => {
    props.setSections((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= props.sections.length) return;
    props.setSections((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item!);
      return copy;
    });
  };

  const handleSaveWithState = async (status: string) => {
    setSavingStatus(status);
    try {
      await props.onSave(status);
    } finally {
      setSavingStatus(null);
    }
  };

  const handleHeroImageUpload = async (file: File) => {
    setUploadingHero(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "articles");
    try {
      const res = await apiFetch<{ asset: { secureUrl: string } }>("/admin/media/upload", {
        method: "POST",
        body: fd
      });
      props.setHeroImage(res.data.asset.secureUrl);
      props.notify("Hero image uploaded from your computer.");
    } catch (err) {
      props.notify(err instanceof Error ? err.message : "Hero image upload failed.");
    } finally {
      setUploadingHero(false);
    }
  };

  const handleInlineImageUpload = async (idx: number, file: File) => {
    setUploadingInlineIdx(idx);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "articles");
    try {
      const res = await apiFetch<{ asset: { secureUrl: string } }>("/admin/media/upload", {
        method: "POST",
        body: fd
      });
      updateSection(idx, {
        image: { url: res.data.asset.secureUrl, alt: props.sections[idx]?.title || "Article figure", caption: "" }
      });
      props.notify("Inline image uploaded to Cloudinary.");
    } catch (err) {
      props.notify(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploadingInlineIdx(null);
    }
  };

  return (
    <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6 space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#e7e5e0] dark:border-[#262c36]">
        <div>
          <h1 className="font-serif text-2xl font-semibold">
            {props.editingId ? "Edit Article" : "New Editorial Dispatch"}
          </h1>
          <p className="text-xs text-[#57534e] dark:text-[#8b949e]">
            Rich block writer supporting inline images, code snippets, callouts, blockquotes &amp; Gemini AI.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPreview(!preview)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] text-xs font-semibold cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" /> {preview ? "Back to Editor" : "Preview"}
          </button>
          <button
            type="button"
            disabled={Boolean(savingStatus)}
            onClick={() => void handleSaveWithState("draft")}
            className="px-3.5 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] text-xs font-semibold cursor-pointer disabled:opacity-60"
          >
            {savingStatus === "draft" ? "Saving..." : "Save Draft"}
          </button>
          <button
            type="button"
            disabled={Boolean(savingStatus)}
            onClick={() => void handleSaveWithState("in_review")}
            className="px-3.5 py-2 rounded-lg bg-amber-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
          >
            {savingStatus === "in_review" ? "Submitting..." : "Submit for Review"}
          </button>
          {["super_admin", "admin", "editor"].includes(props.userRole) && (
            <button
              type="button"
              disabled={Boolean(savingStatus)}
              onClick={() => void handleSaveWithState("published")}
              className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {savingStatus === "published" ? "Publishing..." : "Publish Now"}
            </button>
          )}
        </div>
      </div>

      {/* Gemini AI Studio Panel */}
      <div className="rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/50 dark:bg-teal-950/30 p-4 space-y-3 text-xs">
        <div className="flex items-center gap-2 font-semibold text-teal-800 dark:text-teal-300">
          <Sparkles className="w-4 h-4" />
          <span>Gemini AI Content &amp; Image Studio</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="flex gap-2">
            <input
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              placeholder="Article topic (e.g. Zero-Trust API Auth in Node.js)..."
              className="flex-1 px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
            />
            <button
              type="button"
              disabled={aiLoading}
              onClick={handleGeminiArticle}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-semibold disabled:opacity-60 cursor-pointer shrink-0"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>{aiLoading ? "Working..." : "Generate Article"}</span>
            </button>
          </div>
          <div className="flex gap-2">
            <input
              value={aiImagePrompt}
              onChange={(e) => setAiImagePrompt(e.target.value)}
              placeholder="Image prompt for hero banner..."
              className="flex-1 px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
            />
            <button
              type="button"
              disabled={aiLoading}
              onClick={() => void handleGeminiImage()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#141413] dark:bg-slate-800 text-white font-semibold disabled:opacity-60 cursor-pointer shrink-0"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Generate Hero Image</span>
            </button>
          </div>
        </div>
      </div>

      {preview ? (
        <div className="p-6 rounded-xl border border-[#e7e5e0] dark:border-[#262c36] bg-[#fcfbf8] dark:bg-[#0d1117] space-y-5">
          {props.heroImage && (
            <img src={props.heroImage} alt={props.title} className="w-full max-h-80 object-cover rounded-xl" />
          )}
          <h2 className="font-serif text-3xl font-semibold">{props.title || "Untitled"}</h2>
          <p className="text-sm text-[#57534e] dark:text-[#8b949e]">{props.excerpt}</p>
          <p className="font-reading text-base font-medium leading-relaxed">{props.lead}</p>
          {props.sections.map((s, i) => (
            <div key={i} className="space-y-3 pt-4 border-t border-[#e7e5e0] dark:border-[#262c36]">
              <h3 className="font-serif text-xl font-semibold">{s.title}</h3>
              {s.content && <p className="font-reading text-sm leading-relaxed whitespace-pre-wrap">{s.content}</p>}
              {s.image?.url && <img src={s.image.url} alt={s.image.alt || s.title} className="rounded-lg max-h-64 object-cover" />}
              {s.code?.snippet && (
                <pre className="p-3 rounded-lg bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto">
                  <code>{s.code.snippet}</code>
                </pre>
              )}
              {s.callout?.body && (
                <div className="p-3 rounded-lg bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs">
                  <strong>{s.callout.title}:</strong> {s.callout.body}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold mb-1">Title *</label>
              <input value={props.title} onChange={(e) => props.setTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117] text-sm" />
            </div>
            <div>
              <label className="block font-semibold mb-1">Slug (optional)</label>
              <input value={props.slug} onChange={(e) => props.setSlug(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117] font-mono text-xs" />
            </div>
            <div>
              <label className="block font-semibold mb-1">Category *</label>
              <select value={props.categoryId} onChange={(e) => props.setCategoryId(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]">
                {props.categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Primary Author *</label>
              <select value={props.authorId} onChange={(e) => props.setAuthorId(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]">
                {props.authors.map((a) => (
                  <option key={a._id} value={a._id}>{a.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Hero Image URL *</label>
              <div className="flex gap-2">
                <input value={props.heroImage} onChange={(e) => props.setHeroImage(e.target.value)} className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]" />
                <label className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] hover:border-teal-600 cursor-pointer shrink-0 font-semibold ${uploadingHero ? "opacity-60 pointer-events-none" : ""}`}>
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{uploadingHero ? "Uploading..." : "Upload"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingHero}
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleHeroImageUpload(file);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>
            <div>
              <label className="block font-semibold mb-1">Tags (comma-separated)</label>
              <input value={props.tags} onChange={(e) => props.setTags(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]" />
            </div>
          </div>

          <div className="flex gap-6 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={props.featured} onChange={(e) => props.setFeatured(e.target.checked)} /> Featured Cover Story
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={props.trending} onChange={(e) => props.setTrending(e.target.checked)} /> Trending
            </label>
          </div>

          <div className="text-xs">
            <label className="block font-semibold mb-1">Excerpt *</label>
            <textarea rows={2} value={props.excerpt} onChange={(e) => props.setExcerpt(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117] text-sm" />
          </div>

          <div className="text-xs">
            <label className="block font-semibold mb-1">Opening Lead Paragraph *</label>
            <textarea rows={3} value={props.lead} onChange={(e) => props.setLead(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117] text-sm" />
          </div>

          {/* Rich Content Sections Builder */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-xs uppercase tracking-wider">Content Sections ({props.sections.length})</h2>
              <button
                type="button"
                onClick={() =>
                  props.setSections((prev) => [
                    ...prev,
                    { id: `section-${Date.now()}`, title: "New Section", level: 2, content: "" }
                  ])
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Section
              </button>
            </div>

            {props.sections.map((sec, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-[#e7e5e0] dark:border-[#262c36] bg-[#fcfbf8] dark:bg-[#0d1117] space-y-3 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={sec.level || 2}
                    onChange={(e) => updateSection(idx, { level: Number(e.target.value) as 1 | 2 | 3 })}
                    className="px-2 py-1.5 rounded border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] font-mono"
                  >
                    <option value={2}>H2</option>
                    <option value={3}>H3</option>
                  </select>
                  <input
                    value={sec.title}
                    onChange={(e) => updateSection(idx, { title: e.target.value })}
                    placeholder="Section heading"
                    className="flex-1 px-3 py-1.5 rounded border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] font-semibold"
                  />
                  <button type="button" onClick={() => moveSection(idx, -1)} className="p-1.5 rounded border border-[#e7e5e0] dark:border-[#262c36] cursor-pointer" title="Move up">
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => moveSection(idx, 1)} className="p-1.5 rounded border border-[#e7e5e0] dark:border-[#262c36] cursor-pointer" title="Move down">
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => props.setSections((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                    title="Remove section"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <textarea
                  rows={4}
                  value={sec.content || ""}
                  onChange={(e) => updateSection(idx, { content: e.target.value })}
                  placeholder="Write section paragraphs..."
                  className="w-full px-3 py-2 rounded border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]"
                />

                {/* Toolbar to attach Image / Code / Callout / Quote / List inside this section */}
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => updateSection(idx, { image: sec.image ? undefined : { url: "", alt: "", caption: "" } })}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] cursor-pointer"
                  >
                    <ImageIcon className="w-3 h-3 text-teal-600" /> {sec.image ? "Remove Image" : "+ Image"}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSection(idx, { code: sec.code ? undefined : { language: "typescript", snippet: "" } })}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] cursor-pointer"
                  >
                    <Code2 className="w-3 h-3 text-indigo-600" /> {sec.code ? "Remove Code" : "+ Code"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateSection(idx, {
                        callout: sec.callout ? undefined : { type: "info", title: "Key Takeaway", body: "" }
                      })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] cursor-pointer"
                  >
                    <AlertCircle className="w-3 h-3 text-amber-600" /> {sec.callout ? "Remove Callout" : "+ Callout"}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSection(idx, { blockquote: sec.blockquote !== undefined ? undefined : "" })}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] cursor-pointer"
                  >
                    <Quote className="w-3 h-3 text-stone-600" /> {sec.blockquote !== undefined ? "Remove Quote" : "+ Quote"}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSection(idx, { list: sec.list ? undefined : [""] })}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] cursor-pointer"
                  >
                    <List className="w-3 h-3 text-emerald-600" /> {sec.list ? "Remove List" : "+ List"}
                  </button>
                </div>

                {/* Inline Image Block */}
                {sec.image && (
                  <div className="p-3 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] space-y-2">
                    <div className="flex flex-wrap gap-2">
                      <input
                        value={sec.image.url}
                        onChange={(e) => updateSection(idx, { image: { ...sec.image!, url: e.target.value } })}
                        placeholder="Inline image URL (or upload / generate)"
                        className="flex-1 px-2.5 py-1.5 rounded border border-[#e7e5e0] dark:border-[#262c36] bg-transparent"
                      />
                      <label className={`px-2.5 py-1.5 rounded bg-teal-700 text-white cursor-pointer ${uploadingInlineIdx === idx ? "opacity-60 pointer-events-none" : ""}`}>
                        {uploadingInlineIdx === idx ? "Uploading..." : "Upload"}
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingInlineIdx === idx}
                          onChange={(e) => e.target.files?.[0] && void handleInlineImageUpload(idx, e.target.files[0])}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => void handleGeminiImage(idx)}
                        className="px-2.5 py-1.5 rounded bg-[#141413] text-white cursor-pointer"
                      >
                        AI Image
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        value={sec.image.alt || ""}
                        onChange={(e) => updateSection(idx, { image: { ...sec.image!, alt: e.target.value } })}
                        placeholder="Alt text"
                        className="px-2.5 py-1.5 rounded border border-[#e7e5e0] dark:border-[#262c36] bg-transparent"
                      />
                      <input
                        value={sec.image.caption || ""}
                        onChange={(e) => updateSection(idx, { image: { ...sec.image!, caption: e.target.value } })}
                        placeholder="Caption"
                        className="px-2.5 py-1.5 rounded border border-[#e7e5e0] dark:border-[#262c36] bg-transparent"
                      />
                    </div>
                  </div>
                )}

                {/* Inline Code Block */}
                {sec.code && (
                  <div className="p-3 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-slate-950 text-slate-100 space-y-2">
                    <input
                      value={sec.code.language}
                      onChange={(e) => updateSection(idx, { code: { ...sec.code!, language: e.target.value } })}
                      placeholder="Language (typescript, python, bash, json...)"
                      className="w-48 px-2.5 py-1 rounded bg-slate-900 border border-slate-700 font-mono text-[11px]"
                    />
                    <textarea
                      rows={4}
                      value={sec.code.snippet}
                      onChange={(e) => updateSection(idx, { code: { ...sec.code!, snippet: e.target.value } })}
                      placeholder="Paste or write code snippet..."
                      className="w-full p-2.5 rounded bg-slate-900 border border-slate-700 font-mono text-xs"
                    />
                  </div>
                )}

                {/* Inline Callout */}
                {sec.callout && (
                  <div className="p-3 rounded-lg border border-amber-300/60 bg-amber-50/40 dark:bg-amber-950/20 space-y-2">
                    <div className="flex gap-2">
                      <select
                        value={sec.callout.type}
                        onChange={(e) =>
                          updateSection(idx, {
                            callout: { ...sec.callout!, type: e.target.value as "info" | "warning" | "tip" }
                          })
                        }
                        className="px-2 py-1 rounded border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]"
                      >
                        <option value="info">Info</option>
                        <option value="warning">Warning</option>
                        <option value="tip">Tip</option>
                      </select>
                      <input
                        value={sec.callout.title}
                        onChange={(e) => updateSection(idx, { callout: { ...sec.callout!, title: e.target.value } })}
                        placeholder="Callout title"
                        className="flex-1 px-2.5 py-1 rounded border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={sec.callout.body}
                      onChange={(e) => updateSection(idx, { callout: { ...sec.callout!, body: e.target.value } })}
                      placeholder="Callout body..."
                      className="w-full px-2.5 py-1.5 rounded border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]"
                    />
                  </div>
                )}

                {/* Inline Blockquote */}
                {sec.blockquote !== undefined && (
                  <input
                    value={sec.blockquote}
                    onChange={(e) => updateSection(idx, { blockquote: e.target.value })}
                    placeholder="Pull quote..."
                    className="w-full px-3 py-2 rounded border-l-4 border-teal-600 bg-white dark:bg-[#131820] italic"
                  />
                )}

                {/* Inline Bullet List */}
                {sec.list && (
                  <textarea
                    rows={3}
                    value={sec.list.join("\n")}
                    onChange={(e) => updateSection(idx, { list: e.target.value.split("\n") })}
                    placeholder="One bullet item per line..."
                    className="w-full px-3 py-2 rounded border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]"
                  />
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
