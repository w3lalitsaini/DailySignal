import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Megaphone } from "lucide-react";
import { useConsent } from "@/context/ConsentContext";
import { useSettings } from "@/context/SettingsContext";
import { siteConfig } from "@/data/siteConfig";
import type { CustomAdItem } from "@/types/editorial";

export function AdSlot({
  slotId,
  clientId,
  format = "auto",
  placement = "inArticle",
  slotIndex = 0,
  customAd,
  className = ""
}: {
  slotId?: string;
  clientId?: string;
  format?: string;
  placement?: "header" | "inArticle" | "sidebar" | "footer";
  slotIndex?: number;
  customAd?: CustomAdItem | null;
  className?: string;
}) {
  const { consent } = useConsent();
  const { settings } = useSettings();

  const adsEnabled = settings?.ads ? settings.ads.enabled : siteConfig.ads.enabled;
  const resolvedClient =
    clientId || settings?.ads?.client || import.meta.env.VITE_ADSENSE_CLIENT_ID || siteConfig.ads.client;
  const resolvedSlot =
    slotId || settings?.ads?.slots?.[placement] || siteConfig.ads.slots[placement];

  const showAdSense = Boolean(adsEnabled && consent.advertising && resolvedClient && resolvedSlot);

  useEffect(() => {
    if (!showAdSense) return;
    try {
      const adsbygoogle = (window as unknown as { adsbygoogle?: unknown[] }).adsbygoogle || [];
      adsbygoogle.push({});
    } catch {
      // Ignore AdSense push errors when blocked
    }
  }, [showAdSense, resolvedClient, resolvedSlot]);

  if (showAdSense) {
    return (
      <div
        className={`my-6 min-h-[100px] overflow-hidden rounded-xl border border-[#e7e5e0] dark:border-[#262c36] bg-white/60 dark:bg-[#131820]/60 p-2 ${className}`}
        aria-label="Google Advertisement"
      >
        <div className="text-[10px] font-mono uppercase tracking-wider text-stone-400 text-center mb-1">
          Advertisement
        </div>
        <ins
          className="adsbygoogle block"
          data-ad-client={resolvedClient}
          data-ad-slot={resolvedSlot}
          data-ad-format={format}
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  // Backend-managed active Custom Sponsor Ad for this placement (or static fallback)
  const matchingDb = (settings?.ads?.customAds || []).filter(
    (a) => a.isActive && a.placement === placement
  );
  const dbCustom = matchingDb[slotIndex] || matchingDb[0];
  const staticFallback = siteConfig.ads.customSponsors?.find((s) => s.placement === placement);
  const sponsor = customAd || dbCustom || staticFallback || null;

  if (!sponsor) return null;

  const isExternal = sponsor.href.startsWith("http");
  const typedSponsor = sponsor as CustomAdItem;
  const sponsorImageUrl = typedSponsor.imageUrl;
  const sponsorBgUrl = typedSponsor.backgroundImageUrl;
  const size = typedSponsor.size || (placement === "sidebar" ? "compact" : placement === "header" || placement === "footer" ? "banner" : "standard");

  const sizeClasses =
    size === "compact"
      ? "my-4 p-4 rounded-xl"
      : size === "banner"
      ? "my-6 p-5 sm:px-7 sm:py-5 rounded-2xl"
      : "my-8 p-5 sm:p-6 rounded-2xl";

  const layoutClasses =
    placement === "sidebar" || size === "compact"
      ? "flex flex-col items-start gap-3"
      : "flex flex-col sm:flex-row sm:items-center justify-between gap-4";

  const hasBg = Boolean(sponsorBgUrl);

  const cardInner = (
    <div
      className={`relative overflow-hidden border transition-all duration-200 ${sizeClasses} ${
        hasBg
          ? "border-stone-800/40 dark:border-stone-700/60 text-white shadow-sm hover:shadow-md"
          : "border-[#e7e5e0] dark:border-[#262c36] bg-[#f3f1eb]/75 dark:bg-[#161b22] hover:border-teal-600/50 dark:hover:border-teal-500/50 hover:shadow-sm"
      }`}
    >
      {hasBg && (
        <>
          <img
            src={sponsorBgUrl}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0d1117]/90 via-[#0d1117]/75 to-[#0d1117]/55"
          />
        </>
      )}

      <div className={`relative z-10 ${layoutClasses}`}>
        <div className="flex items-start gap-3.5 min-w-0">
          {sponsorImageUrl && (
            <img
              src={sponsorImageUrl}
              alt={sponsor.title}
              loading="lazy"
              className={`${
                size === "compact" ? "w-12 h-12" : "w-14 h-14 sm:w-16 sm:h-16"
              } rounded-xl object-cover border ${
                hasBg ? "border-white/20" : "border-[#e7e5e0] dark:border-[#262c36]"
              } shrink-0`}
            />
          )}
          <div className="space-y-1 min-w-0">
            <div
              className={`inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider font-semibold ${
                hasBg ? "text-teal-300" : "text-teal-700 dark:text-teal-400"
              }`}
            >
              <Megaphone className="w-3 h-3" />
              <span>{sponsor.label || "Sponsored"}</span>
            </div>
            <h4
              className={`font-serif font-semibold leading-snug ${
                size === "compact" ? "text-base" : "text-base sm:text-lg"
              } ${hasBg ? "text-white" : "text-[#141413] dark:text-[#f0f6fc]"}`}
            >
              {sponsor.title}
            </h4>
            {sponsor.description && (
              <p
                className={`text-xs leading-relaxed max-w-xl ${
                  size === "compact" ? "line-clamp-3" : ""
                } ${hasBg ? "text-stone-200" : "text-[#57534e] dark:text-[#8b949e]"}`}
              >
                {sponsor.description}
              </p>
            )}
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition shrink-0 ${
            hasBg
              ? "bg-white text-[#141413] group-hover:bg-teal-50"
              : "bg-teal-700 group-hover:bg-teal-800 text-white"
          }`}
        >
          <span>{sponsor.cta || "Learn More"}</span>
          <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </div>
  );

  return (
    <aside aria-label="Sponsored message" className={className}>
      {isExternal ? (
        <a
          href={sponsor.href}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="block group focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-2xl"
        >
          {cardInner}
        </a>
      ) : (
        <Link
          to={sponsor.href}
          className="block group focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-2xl"
        >
          {cardInner}
        </Link>
      )}
    </aside>
  );
}
