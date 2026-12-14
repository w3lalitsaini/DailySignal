"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import { apiFetch } from "@/lib/api";
import { trackBookmark } from "@/lib/analytics";
import {
  clearAllStoredBookmarks,
  getStoredBookmarks,
  saveStoredBookmarks,
  toggleArticleBookmark
} from "@/lib/storage";
import type { ArticleItem } from "@/types/editorial";

interface BookmarkContextValue {
  bookmarks: string[];
  bookmarkCount: number;
  toggleBookmark: (slug: string, title?: string) => void;
  isBookmarked: (slug: string) => boolean;
  clearBookmarks: () => void;
  toastMessage: { text: string; id: number } | null;
  clearToast: () => void;
}

const BookmarkContext = createContext<BookmarkContextValue | undefined>(undefined);

export function BookmarkProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<{ text: string; id: number } | null>(null);

  useEffect(() => {
    const localSlugs = getStoredBookmarks();
    setBookmarks(localSlugs);

    if (isAuthenticated) {
      apiFetch<{ bookmarks: ArticleItem[] }>("/account/bookmarks/sync", {
        method: "POST",
        body: JSON.stringify({ slugs: localSlugs })
      })
        .then((res) => {
          const syncedSlugs = res.data.bookmarks.map((b) => b.slug);
          setBookmarks(syncedSlugs);
          saveStoredBookmarks(syncedSlugs);
        })
        .catch(() => {});
    }
  }, [isAuthenticated]);

  const toggleBookmark = (slug: string, title = "") => {
    const { updated, added } = toggleArticleBookmark(slug);
    setBookmarks(updated);
    trackBookmark(slug, added);

    if (isAuthenticated) {
      apiFetch(`/account/bookmarks/${encodeURIComponent(slug)}`, { method: "POST" }).catch(() => {});
    }

    const message = added
      ? `Saved "${title || slug}" to your bookmarks`
      : `Removed "${title || slug}" from bookmarks`;
    setToastMessage({ text: message, id: Date.now() });
  };

  const isBookmarked = (slug: string) => bookmarks.includes(slug);

  const clearBookmarks = () => {
    clearAllStoredBookmarks();
    setBookmarks([]);
    setToastMessage({ text: "All bookmarks cleared", id: Date.now() });
  };

  return (
    <BookmarkContext.Provider
      value={{
        bookmarks,
        bookmarkCount: bookmarks.length,
        toggleBookmark,
        isBookmarked,
        clearBookmarks,
        toastMessage,
        clearToast: () => setToastMessage(null)
      }}
    >
      {children}
    </BookmarkContext.Provider>
  );
}

export function useBookmarks() {
  const ctx = useContext(BookmarkContext);
  if (!ctx) throw new Error("useBookmarks must be used within BookmarkProvider");
  return ctx;
}
