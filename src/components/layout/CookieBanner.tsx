"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { useConsent } from "@/context/ConsentContext";

export function CookieBanner() {
  const { showBanner, acceptAll, rejectNonEssential } = useConsent();

  if (!showBanner) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-50 rounded-2xl border border-stone-200 bg-white p-5 shadow-xl"
    >
      <div className="flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="flex-1 text-xs text-stone-600 leading-relaxed">
          <h4 className="font-semibold text-stone-900 text-sm mb-1">Privacy &amp; Cookie Preferences</h4>
          <p className="mb-3">
            DailySignal uses essential cookies for authentication and security, plus optional analytics and advertising cookies.{" "}
            <Link href="/cookies" className="underline text-amber-700">
              Manage settings
            </Link>
            .
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={acceptAll}
              className="px-3.5 py-1.5 rounded-lg bg-stone-900 text-white font-semibold hover:bg-stone-800 transition cursor-pointer"
            >
              Accept All
            </button>
            <button
              onClick={rejectNonEssential}
              className="px-3.5 py-1.5 rounded-lg border border-stone-300 text-stone-700 font-medium hover:bg-stone-50 transition cursor-pointer"
            >
              Essential Only
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
