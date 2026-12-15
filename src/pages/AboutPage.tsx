import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { authors } from "@/data/authors";
import { updateSEO } from "@/lib/seo";

export default function AboutPage() {
  useEffect(() => {
    updateSEO({
      title: "About DailySignal",
      description: "Editorial mission, standards, and the journalists & engineers behind DailySignal."
    });
  }, []);

  const authorList = Object.values(authors);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <span className="text-[11px] font-mono uppercase tracking-wider text-teal-700 dark:text-teal-400 font-semibold">
        Editorial Masthead
      </span>
      <h1 className="font-serif text-3xl sm:text-5xl font-semibold mt-2 mb-6">
        Independent Analysis for Builders &amp; Curious Minds
      </h1>
      <p className="text-base sm:text-lg text-[#57534e] dark:text-[#8b949e] leading-relaxed mb-8">
        DailySignal is an independent digital publication covering AI systems engineering, modern frontend architecture, cybersecurity investigations, creator economics, and consumer technology realities.
      </p>

      <section id="standards" className="mb-12 p-6 sm:p-8 rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820]">
        <h2 className="font-serif text-2xl font-semibold mb-3">Editorial Standards &amp; Ethics</h2>
        <ul className="space-y-2.5 text-sm text-[#57534e] dark:text-[#8b949e] leading-relaxed list-disc pl-5">
          <li>Every technical guide is backed by reproducible code and real-world architectural tradeoffs.</li>
          <li>Security investigations cite verifiable advisories, payment protocols, and consumer safeguards.</li>
          <li>Corrections are logged transparently with updated timestamps.</li>
          <li>Advertising and sponsorships never influence editorial conclusions.</li>
        </ul>
      </section>

      <section className="mb-12">
        <h2 className="font-serif text-2xl font-semibold mb-6">Editorial Contributors</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {authorList.map((a) => (
            <div key={a.id} className="p-5 rounded-xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] flex gap-4">
              <img src={a.avatar} alt={a.name} loading="lazy" className="w-12 h-12 rounded-full object-cover shrink-0" />
              <div>
                <h3 className="font-serif font-semibold">{a.name}</h3>
                <p className="text-[11px] font-semibold text-teal-700 dark:text-teal-400 mb-1.5">{a.role}</p>
                <p className="text-xs text-[#57534e] dark:text-[#8b949e] leading-relaxed">{a.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="p-6 rounded-2xl bg-[#141413] dark:bg-[#161b22] text-white flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-serif text-xl font-semibold">Have a story pitch or technical tip?</h3>
          <p className="text-xs text-stone-300 mt-1">Reach our editorial desk directly.</p>
        </div>
        <Link to="/contact" className="px-5 py-2.5 rounded-lg bg-teal-600 text-white text-xs font-semibold hover:bg-teal-500">
          Contact Newsroom
        </Link>
      </div>
    </div>
  );
}
