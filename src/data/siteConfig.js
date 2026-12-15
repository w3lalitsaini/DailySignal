export const siteConfig = {
  name: "DailySignal",
  tagline: "Independent Engineering, AI & Digital Culture Magazine",
  description: "In-depth engineering analysis, investigative reporting, digital security guides, and architectural deep-dives for developers, founders, and curious minds.",
  url: "https://dailysignal.dev",
  author: "DailySignal Editorial Board",
  locale: "en-US",
  defaultImage: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80",
  defaultKeywords: [
    "technology magazine",
    "engineering analysis",
    "software development",
    "ai agents",
    "cybersecurity",
    "web performance",
    "digital culture"
  ],
  announcement: {
    enabled: true,
    badge: "Special Report",
    text: "India's Digital Arrest Scam Surge: How organized syndicates exploit fear & UPI protocols.",
    link: "/article/recognizing-online-scams-in-india"
  },
  ads: {
    enabled: Boolean(import.meta.env.VITE_ADSENSE_CLIENT_ID),
    client: import.meta.env.VITE_ADSENSE_CLIENT_ID || "",
    slots: {
      header: import.meta.env.VITE_ADSENSE_HEADER_SLOT || "",
      inArticle: import.meta.env.VITE_ADSENSE_ARTICLE_SLOT || "",
      sidebar: import.meta.env.VITE_ADSENSE_SIDEBAR_SLOT || "",
      footer: import.meta.env.VITE_ADSENSE_FOOTER_SLOT || ""
    },
    customSponsors: [
      {
        id: "sponsor-editorial",
        placement: "inArticle",
        label: "Editorial Partner",
        title: "DailySignal Newsroom Dispatch",
        description: "Sponsor independent, zero-fluff engineering journalism and cybersecurity investigations.",
        cta: "Partner with Us",
        href: "/contact"
      }
    ]
  },
  analytics: {
    gaId: import.meta.env.VITE_GA_MEASUREMENT_ID || ""
  }
};
