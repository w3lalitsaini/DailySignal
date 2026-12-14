import React from "react";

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
  return (
    <img
      src={optimizeImageUrl(src, width)}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      className={className}
    />
  );
}
