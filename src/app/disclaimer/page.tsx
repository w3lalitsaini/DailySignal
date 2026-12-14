import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Editorial Disclaimer",
  description: "Technical, financial, and security information disclaimer for DailySignal."
};

export default function DisclaimerPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-950 mb-6">Editorial Disclaimer</h1>
      <div className="space-y-4 text-sm text-stone-600 leading-relaxed">
        <p>Content on DailySignal is provided for educational, informational, and journalistic purposes. Engineering benchmarks, security advisories, and market analyses reflect conditions at the time of publication.</p>
        <p>Nothing published on DailySignal constitutes personalized legal, financial, or investment advice.</p>
      </div>
    </div>
  );
}
