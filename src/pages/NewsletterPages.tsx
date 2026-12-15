import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { updateSEO } from "@/lib/seo";

export function NewsletterConfirmPage() {
  const [sp] = useSearchParams();
  const token = sp.get("token") || "";
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Confirming your subscription...");

  useEffect(() => {
    updateSEO({ title: "Confirm Newsletter", noIndex: true });
    if (!token) {
      setStatus("error");
      setMessage("Missing confirmation token.");
      return;
    }
    apiFetch(`/newsletter/confirm?token=${encodeURIComponent(token)}`)
      .then((res) => {
        setStatus("success");
        setMessage(res.message || "Your subscription is confirmed!");
      })
      .catch((err) => {
        setStatus("error");
        setMessage(err instanceof Error ? err.message : "Invalid or expired confirmation token.");
      });
  }, [token]);

  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      {status === "loading" && <p className="text-sm text-[#57534e]">{message}</p>}
      {status === "success" && (
        <div className="p-8 rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
          <h1 className="font-serif text-2xl font-semibold mb-2">Subscription Confirmed</h1>
          <p className="text-sm text-[#57534e] dark:text-[#8b949e] mb-5">{message}</p>
          <Link to="/articles" className="px-5 py-2.5 rounded-lg bg-teal-700 text-white text-xs font-semibold">
            Explore Dispatches
          </Link>
        </div>
      )}
      {status === "error" && (
        <div className="p-8 rounded-2xl border border-red-200 dark:border-red-800 bg-red-50/60 dark:bg-red-950/30">
          <AlertCircle className="w-10 h-10 text-red-600 mx-auto mb-3" />
          <h1 className="font-serif text-2xl font-semibold mb-2">Confirmation Failed</h1>
          <p className="text-sm text-[#57534e] dark:text-[#8b949e] mb-5">{message}</p>
          <Link to="/" className="px-5 py-2.5 rounded-lg bg-teal-700 text-white text-xs font-semibold">
            Return Home
          </Link>
        </div>
      )}
    </div>
  );
}

export function NewsletterUnsubscribePage() {
  const [sp] = useSearchParams();
  const token = sp.get("token") || "";
  const [message, setMessage] = useState("Processing unsubscribe request...");

  useEffect(() => {
    updateSEO({ title: "Unsubscribe", noIndex: true });
    if (!token) {
      setMessage("Invalid unsubscribe link.");
      return;
    }
    apiFetch(`/newsletter/unsubscribe?token=${encodeURIComponent(token)}`)
      .then((res) => setMessage(res.message || "You have been unsubscribed from DailySignal."))
      .catch((err) => setMessage(err instanceof Error ? err.message : "Failed to unsubscribe."));
  }, [token]);

  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="p-8 rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]">
        <CheckCircle2 className="w-10 h-10 text-teal-700 dark:text-teal-400 mx-auto mb-3" />
        <h1 className="font-serif text-2xl font-semibold mb-2">Newsletter Preferences</h1>
        <p className="text-sm text-[#57534e] dark:text-[#8b949e] mb-6">{message}</p>
        <Link to="/" className="px-5 py-2.5 rounded-lg bg-teal-700 text-white text-xs font-semibold">
          Return Home
        </Link>
      </div>
    </div>
  );
}
