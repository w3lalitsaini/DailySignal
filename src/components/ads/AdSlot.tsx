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
  customAd,
  className = ""
}: {
  slotId?: string;
  clientId?: string;
  format?: string;
  placement?: "header" | "inArticle" | "sidebar" | "footer";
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
  const dbCustom = settings?.ads?.customAds?.find((a) => a.isActive && a.placement === placement);
  const staticFallback = siteConfig.ads.customSponsors?.find((s) => s.placement === placement);
  const sponsor = customAd || dbCustom || staticFallback || null;

  if (!sponsor) return null;

  const isExternal = sponsor.href.startsWith("http");
  const sponsorImageUrl = (sponsor as CustomAdItem).imageUrl;

  return (
    <aside
      aria-label="Sponsored message"
      className={`my-8 rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-[#f3f1eb]/70 dark:bg-[#161b22] p-5 sm:p-6 ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          {sponsorImageUrl && (
            <img
              src={sponsorImageUrl}
              alt={sponsor.title}
              loading="lazy"
              className="w-16 h-16 rounded-xl object-cover border border-[#e7e5e0] dark:border-[#262c36] shrink-0 hidden sm:block"
            />
          )}
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-teal-700 dark:text-teal-400 font-semibold">
              <Megaphone className="w-3 h-3" />
              <span>{sponsor.label || "Sponsored"}</span>
            </div>
            <h4 className="font-serif text-base sm:text-lg font-semibold text-[#141413] dark:text-[#f0f6fc]">
              {sponsor.title}
            </h4>
            <p className="text-xs text-[#57534e] dark:text-[#8b949e] leading-relaxed max-w-xl">
              {sponsor.description}
            </p>
          </div>
        </div>

        {isExternal ? (
          <a
            href={sponsor.href}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition shrink-0"
          >
            <span>{sponsor.cta}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        ) : (
          <Link
            to={sponsor.href}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition shrink-0"
          >
            <span>{sponsor.cta}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>
    </aside>
  );
}
