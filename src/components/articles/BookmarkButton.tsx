"use client";

import React from "react";
import { Bookmark } from "lucide-react";
import { useBookmarks } from "@/context/BookmarkContext";

export function BookmarkButton({
  slug,
  title,
  variant = "icon",
  className = ""
}: {
  slug: string;
  title?: string;
  variant?: "icon" | "pill";
  className?: string;
}) {
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const saved = isBookmarked(slug);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleBookmark(slug, title);
  };

  if (variant === "pill") {
    return (
      <button
        onClick={handleClick}
        aria-label={saved ? "Remove bookmark" : "Save article"}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
          saved
            ? "bg-amber-50 text-amber-800 border-amber-300"
            : "bg-white text-stone-700 border-stone-200 hover:bg-stone-50"
        } ${className}`}
      >
        <Bookmark className={`w-3.5 h-3.5 ${saved ? "fill-amber-600 text-amber-600" : ""}`} />
        <span>{saved ? "Saved" : "Save"}</span>
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      aria-label={saved ? "Remove bookmark" : "Save article"}
      className={`p-1.5 rounded-full border transition-colors cursor-pointer ${
        saved
          ? "bg-amber-50 text-amber-700 border-amber-200"
          : "bg-white/90 text-stone-500 border-stone-200 hover:text-stone-900"
      } ${className}`}
    >
      <Bookmark className={`w-3.5 h-3.5 ${saved ? "fill-amber-600 text-amber-600" : ""}`} />
    </button>
  );
}
