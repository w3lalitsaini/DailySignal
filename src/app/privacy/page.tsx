import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How DailySignal collects, stores, and protects reader data."
};

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-950 mb-6">Privacy Policy</h1>
      <div className="space-y-4 text-sm text-stone-600 leading-relaxed">
        <p>DailySignal respects reader privacy and collects only the minimum data required to operate reader accounts, double opt-in newsletter subscriptions, and editorial contact submissions.</p>
        <p>Optional analytics and advertising scripts remain disabled until you grant explicit consent via our Cookie Preferences controls.</p>
        <p>Authenticated sessions use HTTP-only cookies and Argon2id password hashing. You may request account deletion anytime from your Account Settings.</p>
      </div>
    </div>
  );
}
