import React from "react";
import { Link } from "react-router-dom";
import { categories } from "@/data/categories";

export function CategoryBadge({
  categorySlug,
  size = "md",
  clickable = true
}: {
  categorySlug: string;
  size?: "sm" | "md" | "lg";
  clickable?: boolean;
}) {
  const category = categories.find((c) => c.slug === categorySlug);
  const name = category ? category.name : categorySlug.replace(/-/g, " ");

  const sizeClasses = {
    sm: "text-[10px] px-2 py-0.5 tracking-wider",
    md: "text-[11px] px-2.5 py-1 tracking-wide font-semibold",
    lg: "text-xs px-3.5 py-1.5 font-semibold"
  }[size];

  const content = (
    <span
      className={`inline-flex items-center uppercase tracking-wider rounded-md border font-sans ${sizeClasses} bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800/70 transition-colors`}
    >
      {name}
    </span>
  );

  if (clickable) {
    return (
      <Link
        to={`/category/${categorySlug}`}
        onClick={(e) => e.stopPropagation()}
        className="inline-block hover:opacity-85 transition-opacity"
      >
        {content}
      </Link>
    );
  }

  return content;
}

export function TagBadge({ tag, clickable = true }: { tag: string; clickable?: boolean }) {
  const content = (
    <span className="inline-flex items-center text-xs px-2.5 py-1 rounded-md bg-[#f3f1eb] dark:bg-[#161b22] text-[#57534e] dark:text-[#8b949e] hover:text-[#141413] dark:hover:text-white border border-[#e7e5e0] dark:border-[#262c36] transition-colors">
      #{tag}
    </span>
  );

  if (clickable) {
    return (
      <Link
        to={`/tag/${encodeURIComponent(tag.toLowerCase())}`}
        onClick={(e) => e.stopPropagation()}
        className="inline-block"
      >
        {content}
      </Link>
    );
  }

  return content;
}
