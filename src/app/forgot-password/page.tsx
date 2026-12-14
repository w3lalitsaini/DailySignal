"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiFetch("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email })
      });
      router.push(`/reset-password?email=${encodeURIComponent(email)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 shadow-xs">
        <h1 className="font-serif text-2xl font-semibold text-stone-950 mb-1">Forgot Password</h1>
        <p className="text-xs text-stone-500 mb-6">We will send a 6-digit reset code to your registered email.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@domain.com"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-200"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800 cursor-pointer"
          >
            {loading ? "Sending..." : "Send Reset Code"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-stone-500">
          <Link href="/login" className="text-amber-700 hover:underline">Back to Sign In</Link>
        </p>
      </div>
    </div>
  );
}
