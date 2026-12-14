import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms governing access to DailySignal publications and reader accounts."
};

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-950 mb-6">Terms of Service</h1>
      <div className="space-y-4 text-sm text-stone-600 leading-relaxed">
        <p>All articles, code examples, and editorial assets published on DailySignal are protected by applicable copyright laws.</p>
        <p>Reader comments and submissions must remain respectful, accurate, and free of spam or automated abuse.</p>
      </div>
    </div>
  );
}
