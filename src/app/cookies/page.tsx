"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { useConsent } from "@/context/ConsentContext";

export default function CookiesPage() {
  const { consent, updateCustomConsent } = useConsent();
  const [analytics, setAnalytics] = useState(consent.analytics);
  const [advertising, setAdvertising] = useState(consent.advertising);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    updateCustomConsent({ analytics, advertising });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-950 mb-3">
        Cookie Preferences
      </h1>
      <p className="text-sm text-stone-600 mb-8">
        Control which optional cookies DailySignal may use in your browser.
      </p>

      <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6">
        <div className="flex items-center justify-between pb-4 border-b border-stone-100">
          <div>
            <h2 className="font-semibold text-sm text-stone-900">Essential Cookies</h2>
            <p className="text-xs text-stone-500">Required for authentication, CSRF security, and preferences.</p>
          </div>
          <span className="text-xs font-mono text-emerald-700 font-semibold">Always Active</span>
        </div>

        <label className="flex items-center justify-between pb-4 border-b border-stone-100 cursor-pointer">
          <div>
            <h2 className="font-semibold text-sm text-stone-900">Analytics Cookies</h2>
            <p className="text-xs text-stone-500">Helps us measure article readership and search quality.</p>
          </div>
          <input
            type="checkbox"
            checked={analytics}
            onChange={(e) => setAnalytics(e.target.checked)}
            className="w-4 h-4 accent-amber-700"
          />
        </label>

        <label className="flex items-center justify-between cursor-pointer">
          <div>
            <h2 className="font-semibold text-sm text-stone-900">Advertising Cookies</h2>
            <p className="text-xs text-stone-500">Allows consent-gated editorial sponsorships and AdSense slots.</p>
          </div>
          <input
            type="checkbox"
            checked={advertising}
            onChange={(e) => setAdvertising(e.target.checked)}
            className="w-4 h-4 accent-amber-700"
          />
        </label>

        <div className="pt-4 flex items-center gap-4">
          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-lg bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 cursor-pointer"
          >
            Save Preferences
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
              <CheckCircle2 className="w-4 h-4" /> Preferences saved
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
