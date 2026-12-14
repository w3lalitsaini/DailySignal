"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, KeyRound } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import type { UserProfile } from "@/types/editorial";

function VerifyContent() {
  const sp = useSearchParams();
  const router = useRouter();
  const { setUser } = useAuth();
  const [email, setEmail] = useState(sp.get("email") || "");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiFetch<{ user: UserProfile }>("/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({ email, otp })
      });
      setUser(res.data.user);
      router.push("/account");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setInfo("");
    try {
      const res = await apiFetch("/auth/resend-otp", {
        method: "POST",
        body: JSON.stringify({ email })
      });
      setInfo(res.message || "Verification code resent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend OTP.");
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 shadow-xs">
        <KeyRound className="w-8 h-8 text-amber-700 mb-3" />
        <h1 className="font-serif text-2xl font-semibold text-stone-950 mb-1">Verify Your Email</h1>
        <p className="text-xs text-stone-500 mb-6">Enter the 6-digit verification code sent to your inbox.</p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {info && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{info}</span>
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-200"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">6-Digit OTP</label>
            <input
              type="text"
              required
              maxLength={6}
              pattern="\d{6}"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="123456"
              className="w-full px-3.5 py-2.5 text-center font-mono text-lg tracking-[0.4em] rounded-lg border border-stone-200"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800 cursor-pointer"
          >
            {loading ? "Verifying..." : "Verify Email"}
          </button>
        </form>

        <button
          onClick={handleResend}
          className="mt-4 w-full text-center text-xs font-medium text-amber-700 hover:underline cursor-pointer"
        >
          Resend verification code
        </button>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-stone-500">Loading...</div>}>
      <VerifyContent />
    </Suspense>
  );
}
