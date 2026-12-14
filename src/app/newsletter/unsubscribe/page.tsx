"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { apiFetch } from "@/lib/api";

function UnsubContent() {
  const sp = useSearchParams();
  const token = sp.get("token") || "";
  const [message, setMessage] = useState("Processing unsubscribe request...");

  useEffect(() => {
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
      <div className="p-8 rounded-2xl border border-stone-200 bg-white">
        <CheckCircle2 className="w-10 h-10 text-stone-700 mx-auto mb-3" />
        <h1 className="font-serif text-2xl font-semibold text-stone-900 mb-2">Newsletter Preferences</h1>
        <p className="text-sm text-stone-600 mb-6">{message}</p>
        <Link href="/" className="px-5 py-2.5 rounded-lg bg-stone-900 text-white text-xs font-semibold">
          Return Home
        </Link>
      </div>
    </div>
  );
}

export default function NewsletterUnsubscribePage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-stone-500">Loading...</div>}>
      <UnsubContent />
    </Suspense>
  );
}
