import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Code2, Rss } from "lucide-react";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { GithubIcon, LinkedinIcon, TwitterIcon } from "@/components/ui/SocialIcons";
import { useSettings } from "@/context/SettingsContext";
import { categories } from "@/data/categories";
import { siteConfig } from "@/data/siteConfig";
import type { CreatorProfileSettings } from "@/types/editorial";

const DEFAULT_CREATOR: CreatorProfileSettings = {
  name: "Lalit Saini",
  role: "Full-Stack Developer & Creator",
  bio: "I build production web platforms, AI-powered workflows, and high-craft digital products. Available for select client projects & technical consulting.",
  portfolioUrl: "https://github.com/w3lalitsaini",
  ctaLabel: "View Portfolio",
  badge: "Creator & Developer",
  availableForWork: true
};

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { settings } = useSettings();
  const creator = settings?.creatorProfile?.name ? settings.creatorProfile : DEFAULT_CREATOR;

  return (
    <footer className="mt-20 border-t border-[#e7e5e0] dark:border-[#262c36] bg-[#f3f1eb]/70 dark:bg-[#161b22]/60 text-[#57534e] dark:text-[#8b949e] text-xs">
      {/* Newsletter & Creator Portfolio Band */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8 space-y-8">
        <NewsletterForm
          variant="card"
          title="Stay Ahead of the Engineering Curve"
          description="Every Sunday morning, we dissect the architecture of autonomous agents, modern frontend performance, digital security fraud, and independent publishing."
        />

        {/* Developer & Creator Portfolio Card */}
        <div className="rounded-2xl border border-teal-200/80 dark:border-teal-800/70 bg-gradient-to-r from-teal-50/80 via-white to-[#fcfbf8] dark:from-[#0f2926]/70 dark:via-[#131820] dark:to-[#0d1117] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-teal-800 dark:text-teal-300 font-bold">
                <Code2 className="w-3.5 h-3.5" /> {creator.badge}
              </span>
              {creator.availableForWork && (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Available for Clients
                </span>
              )}
            </div>
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#f0f6fc]">
              Built by {creator.name} &mdash; <span className="text-teal-700 dark:text-teal-400">{creator.role}</span>
            </h3>
            <p className="text-xs sm:text-sm text-[#57534e] dark:text-[#8b949e] leading-relaxed">
              {creator.bio}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={creator.portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition shadow-xs"
            >
              <span>{creator.ctaLabel || "View Portfolio"}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] text-[#141413] dark:text-[#f0f6fc] text-xs font-semibold hover:bg-[#f3f1eb] dark:hover:bg-[#161b22] transition"
            >
              Hire / Collaborate
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#e7e5e0] dark:border-[#262c36]">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-teal-700 text-white flex items-center justify-center font-serif font-bold text-sm">
                D
              </span>
              <span className="font-serif text-xl font-bold tracking-tight text-[#141413] dark:text-[#f0f6fc]">
                {siteConfig.name}
              </span>
            </Link>
            <p className="text-xs leading-relaxed max-w-sm">
              An independent digital publication dedicated to rigorous analysis, software engineering architecture, cybersecurity investigations, and the creator economy.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="DailySignal on X" className="w-8 h-8 rounded-full border border-[#e7e5e0] dark:border-[#262c36] flex items-center justify-center hover:text-[#141413] dark:hover:text-white transition">
                <TwitterIcon className="w-3.5 h-3.5" />
              </a>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" aria-label="DailySignal on GitHub" className="w-8 h-8 rounded-full border border-[#e7e5e0] dark:border-[#262c36] flex items-center justify-center hover:text-[#141413] dark:hover:text-white transition">
                <GithubIcon className="w-3.5 h-3.5" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="DailySignal on LinkedIn" className="w-8 h-8 rounded-full border border-[#e7e5e0] dark:border-[#262c36] flex items-center justify-center hover:text-[#141413] dark:hover:text-white transition">
                <LinkedinIcon className="w-3.5 h-3.5" />
              </a>
              <a href="/rss.xml" target="_blank" rel="noopener noreferrer" aria-label="DailySignal RSS Feed" className="w-8 h-8 rounded-full border border-[#e7e5e0] dark:border-[#262c36] flex items-center justify-center text-teal-700 dark:text-teal-400 transition">
                <Rss className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-sans font-semibold text-xs uppercase tracking-wider text-[#141413] dark:text-[#f0f6fc] mb-3">
              Categories
            </h4>
            <ul className="space-y-2">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link to={`/category/${cat.slug}`} className="hover:text-teal-700 dark:hover:text-teal-400 transition">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-sans font-semibold text-xs uppercase tracking-wider text-[#141413] dark:text-[#f0f6fc] mb-3">
              Editorial
            </h4>
            <ul className="space-y-2">
              <li><Link to="/articles" className="hover:text-[#141413] dark:hover:text-white transition">All Stories</Link></li>
              <li><Link to="/trending" className="hover:text-[#141413] dark:hover:text-white transition">Trending Now</Link></li>
              <li><Link to="/bookmarks" className="hover:text-[#141413] dark:hover:text-white transition">Saved Bookmarks</Link></li>
              <li><Link to="/about" className="hover:text-[#141413] dark:hover:text-white transition">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-[#141413] dark:hover:text-white transition">Contact Newsroom</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-sans font-semibold text-xs uppercase tracking-wider text-[#141413] dark:text-[#f0f6fc] mb-3">
              Legal &amp; Privacy
            </h4>
            <ul className="space-y-2">
              <li><Link to="/privacy" className="hover:text-[#141413] dark:hover:text-white transition">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-[#141413] dark:hover:text-white transition">Terms of Service</Link></li>
              <li><Link to="/disclaimer" className="hover:text-[#141413] dark:hover:text-white transition">Editorial Disclaimer</Link></li>
              <li><Link to="/cookies" className="hover:text-[#141413] dark:hover:text-white transition">Cookie Preferences</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#e7e5e0] dark:border-[#262c36] flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
          <p>&copy; {currentYear} {siteConfig.name}. All rights reserved.</p>
          <p>Independent Engineering &amp; Digital Culture Publication</p>
        </div>
      </div>
    </footer>
  );
}
