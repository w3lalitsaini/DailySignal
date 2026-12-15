import React, { useEffect } from "react";
import { ContactForm } from "@/components/forms/ContactForm";
import { updateSEO } from "@/lib/seo";

export default function ContactPage() {
  useEffect(() => {
    updateSEO({
      title: "Contact Newsroom",
      description: "Submit story pitches, technical corrections, or partnership inquiries to the DailySignal editorial desk."
    });
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <span className="text-[11px] font-mono uppercase tracking-wider text-teal-700 dark:text-teal-400 font-semibold">
        Newsroom Desk
      </span>
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold mt-2 mb-3">Contact DailySignal</h1>
      <p className="text-sm text-[#57534e] dark:text-[#8b949e] leading-relaxed mb-8">
        Send story pitches, errata reports, security disclosures, or syndication inquiries directly to our editorial team.
      </p>
      <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6 sm:p-8 shadow-xs">
        <ContactForm />
      </div>
    </div>
  );
}
