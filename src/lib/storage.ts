const BOOKMARKS_KEY = "dailysignal_bookmarks";
const CONSENT_KEY = "dailysignal_cookie_consent";

export interface StoredConsent {
  decided: boolean;
  essential: boolean;
  analytics: boolean;
  advertising: boolean;
}

export function getStoredBookmarks(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function toggleArticleBookmark(slug: string): { updated: string[]; added: boolean } {
  const current = getStoredBookmarks();
  const exists = current.includes(slug);
  const updated = exists ? current.filter((s) => s !== slug) : [slug, ...current];
  if (typeof window !== "undefined") {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(updated));
  }
  return { updated, added: !exists };
}

export function saveStoredBookmarks(slugs: string[]): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(Array.from(new Set(slugs))));
  }
}

export function clearAllStoredBookmarks(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(BOOKMARKS_KEY);
  }
}

export function getStoredConsent(): StoredConsent {
  if (typeof window === "undefined") {
    return { decided: false, essential: true, analytics: false, advertising: false };
  }
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return { decided: false, essential: true, analytics: false, advertising: false };
    return JSON.parse(raw) as StoredConsent;
  } catch {
    return { decided: false, essential: true, analytics: false, advertising: false };
  }
}

export function saveStoredConsent(consent: StoredConsent): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
  }
}
