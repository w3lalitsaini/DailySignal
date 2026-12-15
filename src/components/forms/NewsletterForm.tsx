import React, { useState } from "react";
import { AlertCircle, ArrowRight, Check, Mail, Sparkles } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { trackNewsletter } from "@/lib/analytics";

export function NewsletterForm({
  variant = "card",
  title = "The Weekly Editorial Dispatch",
  description = "Receive our curated Sunday brief on AI engineering, systems design, cybersecurity, and digital culture."
}: {
  variant?: "card" | "compact";
  title?: string;
  description?: string;
}) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const validateEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !validateEmail(email)) {
      setStatus("error");
      setMessage("Please enter a valid email address (e.g., name@domain.com).");
      trackNewsletter("error_invalid_email", variant);
      return;
    }

    setStatus("loading");
    setMessage("");
    trackNewsletter("attempted", variant);

    try {
      const res = await apiFetch<{ status: string }>("/newsletter/subscribe", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          source: `newsletter_${variant}`,
          consentGiven: true,
          website
        })
      });
      setStatus("success");
      setMessage(res.message || "Please check your inbox to confirm your subscription.");
      trackNewsletter("submitted", variant);
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Failed to subscribe. Please try again.");
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/40 p-6 text-center">
        <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300 mx-auto flex items-center justify-center mb-3">
          <Check className="w-5 h-5" />
        </div>
        <h4 className="font-serif font-bold text-[#141413] dark:text-[#f0f6fc] text-base mb-1">Check Your Inbox</h4>
        <p className="text-xs text-[#57534e] dark:text-[#8b949e] mb-3 max-w-sm mx-auto">{message}</p>
        <button
          onClick={() => {
            setEmail("");
            setStatus("idle");
          }}
          className="text-xs underline text-[#57534e] hover:text-[#141413] dark:hover:text-white cursor-pointer"
        >
          Subscribe another address
        </button>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-8 md:p-10 shadow-xs">
      <div className="max-w-2xl mx-auto text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800 mb-4">
          <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
          <span>Curated Sunday Digest</span>
        </div>

        <h3 className="text-2xl md:text-3xl font-serif font-medium text-[#141413] dark:text-[#f0f6fc] tracking-tight mb-3">
          {title}
        </h3>
        <p className="text-sm text-[#57534e] dark:text-[#8b949e] leading-relaxed mb-6 max-w-xl mx-auto">{description}</p>

        <form onSubmit={handleSubmit} className="max-w-md mx-auto space-y-3">
          <input
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === "error") setStatus("idle");
                }}
                placeholder="developer@company.com"
                aria-label="Email address"
                className="w-full pl-10 pr-4 py-3 text-sm rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117] text-[#141413] dark:text-[#f0f6fc] placeholder-stone-400"
              />
            </div>
            <button
              type="submit"
              disabled={status === "loading"}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium rounded-lg bg-teal-700 hover:bg-teal-800 text-white transition cursor-pointer shadow-sm shrink-0"
            >
              <span>{status === "loading" ? "Subscribing..." : "Subscribe Free"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          {status === "error" && (
            <p className="text-xs text-red-600 dark:text-red-400 flex items-center justify-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> {message}
            </p>
          )}
          <div className="flex items-center justify-center gap-2 pt-2 text-[11px] text-[#57534e] dark:text-[#8b949e]">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
            <span>Double opt-in confirmation. Privacy guaranteed.</span>
          </div>
        </form>
      </div>
    </div>
  );
}
