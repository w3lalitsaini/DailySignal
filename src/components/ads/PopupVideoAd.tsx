import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Clock, Megaphone, X } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

export function PopupVideoAd() {
  const { settings } = useSettings();
  const popupAd = settings?.ads?.customAds?.find((a) => a.isActive && a.placement === "popup") || null;

  const [visible, setVisible] = useState(false);
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (!popupAd) {
      setVisible(false);
      return;
    }
    const dismissedKey = `ds_popup_dismissed_${popupAd.id}`;
    if (typeof window !== "undefined" && sessionStorage.getItem(dismissedKey) === "1") {
      return;
    }

    const delay = Math.max(0, Math.min(60, Number(popupAd.closeDelaySeconds ?? 5)));
    const showTimer = window.setTimeout(() => {
      setRemaining(delay);
      setVisible(true);
    }, 900);

    return () => window.clearTimeout(showTimer);
  }, [popupAd?.id, popupAd?.closeDelaySeconds]);

  useEffect(() => {
    if (!visible || remaining <= 0) return;
    const tick = window.setInterval(() => {
      setRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(tick);
  }, [visible, remaining]);

  if (!popupAd || !visible) return null;

  const handleClose = () => {
    if (remaining > 0) return;
    if (typeof window !== "undefined") {
      sessionStorage.setItem(`ds_popup_dismissed_${popupAd.id}`, "1");
    }
    setVisible(false);
  };

  const isExternal = popupAd.href.startsWith("http");
  const mediaImg = popupAd.backgroundImageUrl || popupAd.imageUrl;

  const bodyContent = (
    <div className="p-5 sm:p-6 space-y-3">
      <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-teal-700 dark:text-teal-400 font-semibold">
        <Megaphone className="w-3.5 h-3.5" />
        <span>{popupAd.label || "Sponsored"}</span>
      </div>
      <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#f0f6fc] leading-snug">
        {popupAd.title}
      </h3>
      {popupAd.description && (
        <p className="text-xs sm:text-sm text-[#57534e] dark:text-[#8b949e] leading-relaxed">
          {popupAd.description}
        </p>
      )}
      <div className="pt-2">
        <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-teal-700 group-hover:bg-teal-800 text-white text-xs font-semibold transition">
          <span>{popupAd.cta || "Learn More"}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={popupAd.title}
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fadeIn"
    >
      <div className="relative w-full max-w-lg rounded-2xl overflow-hidden border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] shadow-2xl">
        {/* Close / Countdown Button */}
        <div className="absolute top-3 right-3 z-20">
          <button
            type="button"
            disabled={remaining > 0}
            onClick={handleClose}
            aria-label={remaining > 0 ? `Close available in ${remaining} seconds` : "Close ad"}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold shadow-md transition ${
              remaining > 0
                ? "bg-black/75 text-white/90 cursor-not-allowed"
                : "bg-white/95 dark:bg-[#1c2128] text-[#141413] dark:text-white hover:bg-teal-700 hover:text-white cursor-pointer"
            }`}
          >
            {remaining > 0 ? (
              <>
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-mono">Close in {remaining}s</span>
              </>
            ) : (
              <>
                <X className="w-4 h-4" />
                <span>Close</span>
              </>
            )}
          </button>
        </div>

        {/* Video or Image */}
        {popupAd.videoUrl ? (
          <video
            src={popupAd.videoUrl}
            autoPlay
            muted
            loop
            playsInline
            controls
            className="w-full max-h-72 object-cover bg-black"
          />
        ) : mediaImg ? (
          <img
            src={mediaImg}
            alt={popupAd.title}
            className="w-full max-h-64 object-cover"
          />
        ) : null}

        {isExternal ? (
          <a
            href={popupAd.href}
            target="_blank"
            rel="noopener noreferrer sponsored"
            onClick={() => {
              if (typeof window !== "undefined") {
                sessionStorage.setItem(`ds_popup_dismissed_${popupAd.id}`, "1");
              }
              setVisible(false);
            }}
            className="block group"
          >
            {bodyContent}
          </a>
        ) : (
          <Link
            to={popupAd.href}
            onClick={() => {
              if (typeof window !== "undefined") {
                sessionStorage.setItem(`ds_popup_dismissed_${popupAd.id}`, "1");
              }
              setVisible(false);
            }}
            className="block group"
          >
            {bodyContent}
          </Link>
        )}
      </div>
    </div>
  );
}
