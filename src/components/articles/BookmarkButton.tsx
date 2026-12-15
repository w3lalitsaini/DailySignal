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
        aria-pressed={saved}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
          saved
            ? "bg-teal-50 text-teal-800 border-teal-300 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-700"
            : "bg-white dark:bg-[#131820] text-[#374151] dark:text-[#c9d1d9] border-[#e7e5e0] dark:border-[#262c36] hover:bg-[#f3f1eb] dark:hover:bg-[#161b22]"
        } ${className}`}
      >
        <Bookmark className={`w-3.5 h-3.5 ${saved ? "fill-teal-600 text-teal-600 dark:fill-teal-400 dark:text-teal-400" : ""}`} />
        <span>{saved ? "Saved" : "Save"}</span>
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      aria-label={saved ? "Remove bookmark" : "Save article"}
      aria-pressed={saved}
      className={`p-1.5 rounded-full border transition-colors cursor-pointer ${
        saved
          ? "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/80 dark:text-teal-300 dark:border-teal-700"
          : "bg-white/90 dark:bg-[#131820]/90 text-stone-500 dark:text-slate-400 border-[#e7e5e0] dark:border-[#262c36] hover:text-stone-950 dark:hover:text-white"
      } ${className}`}
    >
      <Bookmark className={`w-3.5 h-3.5 ${saved ? "fill-teal-600 text-teal-600 dark:fill-teal-400 dark:text-teal-400" : ""}`} />
    </button>
  );
}
