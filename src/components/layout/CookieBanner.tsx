import React from "react";
import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useConsent } from "@/context/ConsentContext";

export function CookieBanner() {
  const { showBanner, acceptAll, rejectNonEssential } = useConsent();

  if (!showBanner) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-50 rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-5 shadow-xl"
    >
      <div className="flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
        <div className="flex-1 text-xs text-[#57534e] dark:text-[#8b949e] leading-relaxed">
          <h4 className="font-semibold text-[#141413] dark:text-[#f0f6fc] text-sm mb-1">Privacy &amp; Cookie Preferences</h4>
          <p className="mb-3">
            DailySignal uses essential cookies for authentication and security, plus optional analytics and advertising cookies.{" "}
            <Link to="/cookies" className="underline text-teal-700 dark:text-teal-400">
              Manage settings
            </Link>
            .
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={acceptAll}
              className="px-3.5 py-1.5 rounded-lg bg-teal-700 text-white font-semibold hover:bg-teal-800 transition cursor-pointer"
            >
              Accept All
            </button>
            <button
              onClick={rejectNonEssential}
              className="px-3.5 py-1.5 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] text-[#374151] dark:text-[#c9d1d9] font-medium hover:bg-[#f3f1eb] dark:hover:bg-[#161b22] transition cursor-pointer"
            >
              Essential Only
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
