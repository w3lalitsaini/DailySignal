import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { useConsent } from "@/context/ConsentContext";
import { updateSEO } from "@/lib/seo";

export function PrivacyPage() {
  useEffect(() => {
    updateSEO({ title: "Privacy Policy", description: "How DailySignal collects, stores, and protects reader data." });
  }, []);
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold mb-6">Privacy Policy</h1>
      <div className="space-y-4 text-sm text-[#57534e] dark:text-[#8b949e] leading-relaxed">
        <p>DailySignal respects reader privacy and collects only the minimum data required to operate reader accounts, double opt-in newsletter subscriptions, and editorial contact submissions.</p>
        <p>Optional analytics and advertising scripts remain disabled until you grant explicit consent via our Cookie Preferences controls.</p>
        <p>Authenticated sessions use HTTP-only cookies and Argon2id password hashing. You may request account deletion anytime from your Account Settings.</p>
      </div>
    </div>
  );
}

export function TermsPage() {
  useEffect(() => {
    updateSEO({ title: "Terms of Service", description: "Terms governing access to DailySignal publications." });
  }, []);
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold mb-6">Terms of Service</h1>
      <div className="space-y-4 text-sm text-[#57534e] dark:text-[#8b949e] leading-relaxed">
        <p>All articles, code examples, and editorial assets published on DailySignal are protected by applicable copyright laws.</p>
        <p>Reader comments and submissions must remain respectful, accurate, and free of spam or automated abuse.</p>
      </div>
    </div>
  );
}

export function DisclaimerPage() {
  useEffect(() => {
    updateSEO({ title: "Editorial Disclaimer", description: "Technical, financial, and security information disclaimer." });
  }, []);
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold mb-6">Editorial Disclaimer</h1>
      <div className="space-y-4 text-sm text-[#57534e] dark:text-[#8b949e] leading-relaxed">
        <p>Content on DailySignal is provided for educational, informational, and journalistic purposes. Engineering benchmarks, security advisories, and market analyses reflect conditions at the time of publication.</p>
        <p>Nothing published on DailySignal constitutes personalized legal, financial, or investment advice.</p>
      </div>
    </div>
  );
}

export function CookiesPage() {
  const { consent, updateCustomConsent } = useConsent();
  const [analytics, setAnalytics] = useState(consent.analytics);
  const [advertising, setAdvertising] = useState(consent.advertising);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    updateSEO({ title: "Cookie Preferences", noIndex: true });
  }, []);

  const handleSave = () => {
    updateCustomConsent({ analytics, advertising });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold mb-3">Cookie Preferences</h1>
      <p className="text-sm text-[#57534e] dark:text-[#8b949e] mb-8">Control which optional cookies DailySignal may use in your browser.</p>

      <div className="space-y-4 rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6">
        <div className="flex items-center justify-between pb-4 border-b border-[#e7e5e0] dark:border-[#262c36]">
          <div>
            <h2 className="font-semibold text-sm">Essential Cookies</h2>
            <p className="text-xs text-[#57534e] dark:text-[#8b949e]">Required for authentication, CSRF security, and preferences.</p>
          </div>
          <span className="text-xs font-mono text-teal-700 dark:text-teal-400 font-semibold">Always Active</span>
        </div>

        <label className="flex items-center justify-between pb-4 border-b border-[#e7e5e0] dark:border-[#262c36] cursor-pointer">
          <div>
            <h2 className="font-semibold text-sm">Analytics Cookies</h2>
            <p className="text-xs text-[#57534e] dark:text-[#8b949e]">Helps us measure article readership and search quality.</p>
          </div>
          <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} className="w-4 h-4 accent-teal-700" />
        </label>

        <label className="flex items-center justify-between cursor-pointer">
          <div>
            <h2 className="font-semibold text-sm">Advertising Cookies</h2>
            <p className="text-xs text-[#57534e] dark:text-[#8b949e]">Allows consent-gated editorial sponsorships and AdSense slots.</p>
          </div>
          <input type="checkbox" checked={advertising} onChange={(e) => setAdvertising(e.target.checked)} className="w-4 h-4 accent-teal-700" />
        </label>

        <div className="pt-4 flex items-center gap-4">
          <button onClick={handleSave} className="px-5 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer">
            Save Preferences
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1 text-xs text-teal-700 dark:text-teal-400 font-medium">
              <CheckCircle2 className="w-4 h-4" /> Preferences saved
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  useEffect(() => {
    updateSEO({ title: "Page Not Found", noIndex: true });
  }, []);
  return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center">
      <p className="text-xs font-mono uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-2">404</p>
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold mb-3">Dispatch Not Found</h1>
      <p className="text-sm text-[#57534e] dark:text-[#8b949e] mb-6">The article or page you requested could not be located.</p>
      <Link to="/" className="px-5 py-2.5 rounded-lg bg-teal-700 text-white text-xs font-semibold">
        Return Home
      </Link>
    </div>
  );
}
