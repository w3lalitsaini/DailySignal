import type { Metadata } from "next";
import React from "react";
import { ContactForm } from "@/components/forms/ContactForm";

export const metadata: Metadata = {
  title: "Contact Newsroom",
  description: "Submit story pitches, technical corrections, or partnership inquiries to the DailySignal editorial desk."
};

export default function ContactPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <span className="text-[11px] font-mono uppercase tracking-wider text-amber-700 font-semibold">
        Newsroom Desk
      </span>
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-950 mt-2 mb-3">
        Contact DailySignal
      </h1>
      <p className="text-sm text-stone-600 leading-relaxed mb-8">
        Send story pitches, errata reports, security disclosures, or syndication inquiries directly to our editorial team.
      </p>
      <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 shadow-xs">
        <ContactForm />
      </div>
    </div>
  );
}
