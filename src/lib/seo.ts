import { siteConfig } from "@/data/siteConfig";
import { SITE_URL } from "./api";

export interface SEOOptions {
  title?: string;
  description?: string;
  keywords?: string[] | string;
  canonicalUrl?: string;
  ogType?: "website" | "article";
  image?: string;
  publishedAt?: string;
  updatedAt?: string;
  authorName?: string;
  noIndex?: boolean;
  schema?: Record<string, unknown> | null;
}

export function updateSEO({
  title,
  description,
  keywords,
  canonicalUrl,
  ogType = "website",
  image,
  publishedAt,
  updatedAt,
  authorName,
  noIndex = false,
  schema = null
}: SEOOptions): void {
  if (typeof document === "undefined") return;

  const formattedTitle = title
    ? `${title} — ${siteConfig.name}`
    : `${siteConfig.name} — ${siteConfig.tagline}`;
  document.title = formattedTitle;

  const setMeta = (name: string, content: string, isProperty = false) => {
    if (!content) return;
    const attr = isProperty ? "property" : "name";
    let el = document.querySelector(`meta[${attr}="${name}"]`);
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attr, name);
      document.head.appendChild(el);
    }
    el.setAttribute("content", content);
  };

  const metaDesc = description || siteConfig.description;
  setMeta("description", metaDesc);

  const formattedKeywords = Array.isArray(keywords)
    ? keywords.join(", ")
    : keywords || siteConfig.defaultKeywords.join(", ");
  setMeta("keywords", formattedKeywords);
  setMeta("author", authorName || siteConfig.author);
  setMeta(
    "robots",
    noIndex
      ? "noindex, nofollow"
      : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
  );

  const currentCanonical =
    canonicalUrl || `${SITE_URL}${window.location.pathname}`;
  let canonicalEl = document.querySelector("link[rel='canonical']");
  if (!canonicalEl) {
    canonicalEl = document.createElement("link");
    canonicalEl.setAttribute("rel", "canonical");
    document.head.appendChild(canonicalEl);
  }
  canonicalEl.setAttribute("href", currentCanonical);

  const resolvedImage = image || siteConfig.defaultImage;

  // Open Graph
  setMeta("og:title", title || siteConfig.name, true);
  setMeta("og:description", metaDesc, true);
  setMeta("og:type", ogType, true);
  setMeta("og:url", currentCanonical, true);
  setMeta("og:site_name", siteConfig.name, true);
  setMeta("og:image", resolvedImage, true);
  setMeta("og:image:alt", title || siteConfig.name, true);
  setMeta("og:image:width", "1200", true);
  setMeta("og:image:height", "630", true);
  if (ogType === "article" && publishedAt) {
    setMeta("article:published_time", publishedAt, true);
  }
  if (ogType === "article" && updatedAt) {
    setMeta("article:modified_time", updatedAt, true);
  }

  // Twitter / X
  setMeta("twitter:card", "summary_large_image");
  setMeta("twitter:title", title || siteConfig.name);
  setMeta("twitter:description", metaDesc);
  setMeta("twitter:image", resolvedImage);
  setMeta("twitter:image:alt", title || siteConfig.name);

  // JSON-LD Structured Data
  let scriptEl = document.getElementById("structured-data-jsonld") as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement("script");
    scriptEl.id = "structured-data-jsonld";
    scriptEl.type = "application/ld+json";
    document.head.appendChild(scriptEl);
  }

  const defaultSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: SITE_URL,
    description: metaDesc,
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: SITE_URL
    }
  };

  scriptEl.textContent = JSON.stringify(schema || defaultSchema);
}
