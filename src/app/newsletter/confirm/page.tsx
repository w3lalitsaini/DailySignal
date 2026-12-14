"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { apiFetch } from "@/lib/api";

function ConfirmContent() {
  const sp = useSearchParams();
  const token = sp.get("token") || "";
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Confirming your subscription...");

  useEffect(() => {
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
      {status === "loading" && <p className="text-sm text-stone-500">{message}</p>}
      {status === "success" && (
        <div className="p-8 rounded-2xl border border-emerald-200 bg-emerald-50/60">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
          <h1 className="font-serif text-2xl font-semibold text-stone-900 mb-2">Subscription Confirmed</h1>
          <p className="text-sm text-stone-600 mb-5">{message}</p>
          <Link href="/articles" className="px-5 py-2.5 rounded-lg bg-stone-900 text-white text-xs font-semibold">
            Explore Dispatches
          </Link>
        </div>
      )}
      {status === "error" && (
        <div className="p-8 rounded-2xl border border-red-200 bg-red-50/60">
          <AlertCircle className="w-10 h-10 text-red-600 mx-auto mb-3" />
          <h1 className="font-serif text-2xl font-semibold text-stone-900 mb-2">Confirmation Failed</h1>
          <p className="text-sm text-stone-600 mb-5">{message}</p>
          <Link href="/" className="px-5 py-2.5 rounded-lg bg-stone-900 text-white text-xs font-semibold">
            Return Home
          </Link>
        </div>
      )}
    </div>
  );
}

export default function NewsletterConfirmPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-stone-500">Loading...</div>}>
      <ConfirmContent />
    </Suspense>
  );
}
