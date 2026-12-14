import React from "react";
import Link from "next/link";
import { Rss } from "lucide-react";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { GithubIcon, LinkedinIcon, TwitterIcon } from "@/components/ui/SocialIcons";
import { categories } from "@/data/categories";
import { siteConfig } from "@/data/siteConfig";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-stone-200 bg-stone-100/70 text-stone-600 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        <NewsletterForm
          variant="card"
          title="Stay Ahead of the Engineering Curve"
          description="Every Sunday morning, we dissect the architecture of autonomous agents, modern frontend performance, digital security fraud, and independent publishing."
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-stone-200/80">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-stone-900 text-white flex items-center justify-center font-serif font-bold text-sm">
                D
              </span>
              <span className="font-serif text-xl font-bold tracking-tight text-stone-950">
                {siteConfig.name}
              </span>
            </Link>
            <p className="text-stone-500 text-xs leading-relaxed max-w-sm">
              An independent digital publication dedicated to rigorous analysis, software engineering architecture, cybersecurity investigations, and the creator economy.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="DailySignal on X" className="w-8 h-8 rounded-full border border-stone-300 flex items-center justify-center text-stone-600 hover:text-stone-900 transition">
                <TwitterIcon className="w-3.5 h-3.5" />
              </a>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" aria-label="DailySignal on GitHub" className="w-8 h-8 rounded-full border border-stone-300 flex items-center justify-center text-stone-600 hover:text-stone-900 transition">
                <GithubIcon className="w-3.5 h-3.5" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="DailySignal on LinkedIn" className="w-8 h-8 rounded-full border border-stone-300 flex items-center justify-center text-stone-600 hover:text-stone-900 transition">
                <LinkedinIcon className="w-3.5 h-3.5" />
              </a>
              <a href="/rss.xml" target="_blank" rel="noopener noreferrer" aria-label="DailySignal RSS Feed" className="w-8 h-8 rounded-full border border-stone-300 flex items-center justify-center text-amber-600 hover:border-amber-500 transition">
                <Rss className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-sans font-semibold text-xs uppercase tracking-wider text-stone-900 mb-3">
              Categories
            </h4>
            <ul className="space-y-2">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link href={`/category/${cat.slug}`} className="hover:text-amber-700 transition">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-sans font-semibold text-xs uppercase tracking-wider text-stone-900 mb-3">
              Editorial
            </h4>
            <ul className="space-y-2">
              <li><Link href="/articles" className="hover:text-stone-900 transition">All Stories</Link></li>
              <li><Link href="/trending" className="hover:text-stone-900 transition">Trending Now</Link></li>
              <li><Link href="/bookmarks" className="hover:text-stone-900 transition">Saved Bookmarks</Link></li>
              <li><Link href="/about" className="hover:text-stone-900 transition">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-stone-900 transition">Contact Newsroom</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-sans font-semibold text-xs uppercase tracking-wider text-stone-900 mb-3">
              Legal &amp; Privacy
            </h4>
            <ul className="space-y-2">
              <li><Link href="/privacy" className="hover:text-stone-900 transition">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-stone-900 transition">Terms of Service</Link></li>
              <li><Link href="/disclaimer" className="hover:text-stone-900 transition">Editorial Disclaimer</Link></li>
              <li><Link href="/cookies" className="hover:text-stone-900 transition">Cookie Preferences</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-stone-200/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-stone-500">
          <p>&copy; {currentYear} {siteConfig.name}. All rights reserved.</p>
          <p>Independent Engineering &amp; Digital Culture Publication</p>
        </div>
      </div>
    </footer>
  );
}
