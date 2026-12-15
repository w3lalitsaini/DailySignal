import React, { useState } from "react";

function optimizeImageUrl(src: string, width = 1200): string {
  if (!src) return "";
  if (src.includes("res.cloudinary.com") && src.includes("/upload/")) {
    return src.replace("/upload/", `/upload/f_auto,q_auto,w_${width}/`);
  }
  return src;
}

export function OptimizedImage({
  src,
  alt,
  className = "",
  priority = false,
  width = 1200
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  width?: number;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const fallbackSrc =
    "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80";

  return (
    <div className="relative w-full h-full overflow-hidden bg-stone-200/70 dark:bg-slate-800/70">
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-gradient-to-r from-stone-200/80 via-stone-100/80 to-stone-200/80 dark:from-slate-800 dark:via-slate-700 dark:to-slate-800"
        />
      )}
      <img
        src={failed ? fallbackSrc : optimizeImageUrl(src, width)}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        fetchPriority={priority ? "high" : "auto"}
        onLoad={() => setLoaded(true)}
        onError={() => {
          setFailed(true);
          setLoaded(true);
        }}
        className={`${className} transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}
