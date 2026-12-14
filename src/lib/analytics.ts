import { API_BASE_URL } from "./api";
import { getStoredConsent } from "./storage";

let isInitialized = false;
let lastTrackedPath: string | null = null;
const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function initAnalytics(): void {
  if (typeof window === "undefined" || isInitialized) return;
  if (!GA_ID || GA_ID === "G-XXXXXXXXXX") return;

  const consent = getStoredConsent();
  if (!consent.analytics) return;

  if (document.getElementById("ga4-script")) {
    isInitialized = true;
    return;
  }

  const script = document.createElement("script");
  script.id = "ga4-script";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  const gtag = (...args: unknown[]) => {
    window.dataLayer?.push(args);
  };
  window.gtag = gtag;
  gtag("js", new Date());
  gtag("config", GA_ID, { send_page_view: false, anonymize_ip: true });
  isInitialized = true;
}

function sendBackendBeacon(eventType: string, extra?: { articleId?: string; categorySlug?: string }) {
  if (typeof window === "undefined") return;
  const consent = getStoredConsent();
  if (!consent.analytics) return;

  fetch(`${API_BASE_URL}/public/analytics/event`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ eventType, ...extra }),
    keepalive: true
  }).catch(() => {});
}

export function trackPageView(path: string, title?: string): void {
  if (typeof window === "undefined" || lastTrackedPath === path) return;
  lastTrackedPath = path;

  if (isInitialized && window.gtag && GA_ID) {
    window.gtag("event", "page_view", {
      page_path: path,
      page_title: title || document.title
    });
  }
  sendBackendBeacon("page_view");
}

export function trackArticleView(articleId?: string, categorySlug?: string): void {
  if (isInitialized && window.gtag) {
    window.gtag("event", "view_article", { article_id: articleId, category_slug: categorySlug });
  }
  sendBackendBeacon("article_view", { articleId, categorySlug });
}

export function trackSearch(query: string, resultCount: number): void {
  if (!query.trim()) return;
  if (isInitialized && window.gtag) {
    window.gtag("event", "search", { search_term: query, result_count: resultCount });
  }
  sendBackendBeacon("search");
}

export function trackBookmark(slug: string, added: boolean): void {
  if (isInitialized && window.gtag) {
    window.gtag("event", "bookmark_interaction", { article_slug: slug, action: added ? "add" : "remove" });
  }
  sendBackendBeacon("bookmark");
}

export function trackNewsletter(status: string, source = "footer"): void {
  if (isInitialized && window.gtag) {
    window.gtag("event", "newsletter_engagement", { status, source });
  }
  if (status === "submitted") {
    sendBackendBeacon("newsletter_subscribe");
  }
}

export function trackOutboundClick(url: string, label?: string): void {
  if (isInitialized && window.gtag) {
    window.gtag("event", "click_outbound", { outbound_url: url, link_label: label });
  }
  sendBackendBeacon("outbound_click");
}
