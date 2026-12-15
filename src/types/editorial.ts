export interface AuthorSummary {
  _id?: string;
  id?: string;
  legacyId?: string;
  name: string;
  slug: string;
  role: string;
  bio?: string;
  avatar?: string;
  twitter?: string;
  github?: string;
  website?: string;
}

export interface CategoryItem {
  _id?: string;
  id?: string;
  name: string;
  slug: string;
  description: string;
  image?: string;
  badgeBg?: string;
  color?: string;
  keywords?: string[];
  articleCount?: number;
}

export interface ArticleSection {
  id: string;
  title: string;
  level: 1 | 2 | 3;
  content?: string;
  blockquote?: string;
  image?: {
    url: string;
    alt?: string;
    caption?: string;
  };
  callout?: {
    type: "info" | "warning" | "tip";
    title: string;
    body: string;
  };
  list?: string[];
  code?: {
    language: string;
    snippet: string;
  };
  faq?: Array<{ q: string; a: string }>;
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export interface ArticleItem {
  _id?: string;
  id?: string;
  legacyId?: string;
  slug: string;
  title: string;
  excerpt: string;
  categorySlug: string;
  categoryId?: CategoryItem | string;
  tagNames: string[];
  primaryAuthorId?: AuthorSummary | string;
  authorIds?: AuthorSummary[];
  status?: string;
  featured?: boolean;
  trending?: boolean;
  heroImage: string;
  heroImageAlt?: string;
  heroImageCaption?: string;
  readingTime: string;
  wordCount: number;
  publishedAt: string;
  updatedAt?: string;
  legacyUpdatedAt?: string;
  viewCount?: number;
  bookmarkCount?: number;
  content?: {
    lead: string;
    sections: ArticleSection[];
    rawHtml?: string;
  };
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    canonicalUrl?: string;
    ogImage?: string;
    noIndex?: boolean;
  };
}

export interface AnnouncementItem {
  _id?: string;
  badge: string;
  text: string;
  link: string;
  isActive: boolean;
}

export interface CustomAdItem {
  id: string;
  placement: "header" | "inArticle" | "sidebar" | "footer" | "popup";
  size?: "compact" | "standard" | "banner";
  label: string;
  title: string;
  description: string;
  cta: string;
  href: string;
  imageUrl?: string;
  backgroundImageUrl?: string;
  videoUrl?: string;
  closeDelaySeconds?: number;
  isActive: boolean;
}

export interface CreatorProfileSettings {
  name: string;
  role: string;
  bio: string;
  portfolioUrl: string;
  ctaLabel: string;
  badge: string;
  availableForWork: boolean;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  description: string;
  siteUrl: string;
  defaultImage: string;
  ads?: {
    enabled: boolean;
    client: string;
    slots: {
      header: string;
      inArticle: string;
      sidebar: string;
      footer: string;
    };
    customAds?: CustomAdItem[];
  };
  creatorProfile?: CreatorProfileSettings;
  analytics?: {
    gaMeasurementId: string;
  };
  commentsEnabled?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: "super_admin" | "admin" | "editor" | "author" | "reader";
  status: "active" | "suspended" | "pending_deletion";
  emailVerified: boolean;
  avatar?: string;
  bio?: string;
  preferences?: {
    theme: "light" | "dark";
    fontFamily: "reading" | "serif" | "sans" | "mono";
    fontSize: "sm" | "base" | "lg" | "xl";
    lineSpacing: "compact" | "relaxed" | "spacious";
    contentWidth: "narrow" | "normal" | "wide";
  };
}

export interface CommentItem {
  _id: string;
  articleId: string;
  authorName: string;
  body: string;
  status: string;
  createdAt: string;
}
