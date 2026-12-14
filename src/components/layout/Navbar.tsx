"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bookmark, Flame, Menu, Search, Shield, User, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useBookmarks } from "@/context/BookmarkContext";
import { categories } from "@/data/categories";
import { siteConfig } from "@/data/siteConfig";

export function Navbar() {
  const { bookmarkCount } = useBookmarks();
  const { isAuthenticated, isEditorialStaff, user } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 15);
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 bg-[#fafaf9]/95 backdrop-blur-md border-b transition-all duration-200 ${
        isScrolled ? "border-stone-300 shadow-xs" : "border-stone-200"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`flex items-center justify-between border-b border-stone-200/60 transition-all duration-200 ${
            isScrolled ? "h-11 sm:h-12" : "h-14 sm:h-16"
          }`}
        >
          <div className="flex items-center lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className="p-1.5 rounded text-stone-700 hover:bg-stone-100 transition cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          <div className="flex-1 lg:flex-none text-center lg:text-left">
            <Link href="/" className="inline-flex items-center gap-2 group">
              <span
                className={`rounded bg-stone-900 text-white flex items-center justify-center font-serif font-bold transition-all ${
                  isScrolled ? "w-5 h-5 text-xs" : "w-6 h-6 text-sm"
                }`}
              >
                D
              </span>
              <div className="flex items-baseline gap-1.5">
                <span
                  className={`font-serif font-bold tracking-tight text-stone-950 transition-all ${
                    isScrolled ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"
                  }`}
                >
                  {siteConfig.name}
                  <span className="text-amber-600 font-serif">.</span>
                </span>
                <span className="hidden xl:inline text-[9px] uppercase tracking-wider text-stone-400 font-semibold font-sans">
                  Magazine
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Toggle search input"
              className="p-1.5 rounded-full text-stone-600 hover:text-stone-950 hover:bg-stone-100 transition cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            <Link
              href="/trending"
              aria-label="Trending articles"
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium text-stone-600 hover:text-amber-700 hover:bg-amber-50 transition"
            >
              <Flame className="w-3.5 h-3.5 text-amber-600" />
              <span>Trending</span>
            </Link>

            <Link
              href="/bookmarks"
              aria-label="Saved bookmarks"
              className="relative inline-flex items-center gap-1 p-1.5 sm:px-2.5 sm:py-1 rounded-full text-xs font-medium text-stone-600 hover:text-stone-950 hover:bg-stone-100 transition"
            >
              <Bookmark className="w-4 h-4" />
              {bookmarkCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-600 text-white text-[10px] font-bold">
                  {bookmarkCount}
                </span>
              )}
            </Link>

            {isEditorialStaff && (
              <Link
                href="/admin"
                className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>CMS</span>
              </Link>
            )}

            {isAuthenticated ? (
              <Link
                href="/account"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-stone-900 text-white hover:bg-stone-800 transition"
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden sm:inline max-w-[90px] truncate">{user?.name.split(" ")[0]}</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border border-stone-300 text-stone-800 hover:bg-stone-100 transition"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>

        {/* Category Navigation Strip */}
        <nav aria-label="Primary categories" className="hidden lg:flex items-center justify-center gap-6 h-10 text-xs font-medium">
          <Link
            href="/"
            className={`transition-colors ${pathname === "/" ? "text-amber-700 font-semibold" : "text-stone-600 hover:text-stone-950"}`}
          >
            Home
          </Link>
          <Link
            href="/articles"
            className={`transition-colors ${pathname === "/articles" ? "text-amber-700 font-semibold" : "text-stone-600 hover:text-stone-950"}`}
          >
            All Stories
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className={`transition-colors ${
                pathname === `/category/${cat.slug}` ? "text-amber-700 font-semibold" : "text-stone-600 hover:text-stone-950"
              }`}
            >
              {cat.name}
            </Link>
          ))}
          <Link
            href="/about"
            className={`transition-colors ${pathname === "/about" ? "text-amber-700 font-semibold" : "text-stone-600 hover:text-stone-950"}`}
          >
            About
          </Link>
          <Link
            href="/contact"
            className={`transition-colors ${pathname === "/contact" ? "text-amber-700 font-semibold" : "text-stone-600 hover:text-stone-950"}`}
          >
            Contact
          </Link>
        </nav>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="py-3 border-t border-stone-200/70">
            <form onSubmit={handleSearchSubmit} className="max-w-xl mx-auto flex gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles, topics, tags..."
                autoFocus
                className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-stone-400"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-stone-900 text-white hover:bg-stone-800 cursor-pointer"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-stone-200 space-y-2 text-sm">
            <Link href="/" className="block px-2 py-1.5 rounded hover:bg-stone-100 font-medium">Home</Link>
            <Link href="/articles" className="block px-2 py-1.5 rounded hover:bg-stone-100 font-medium">All Stories</Link>
            {categories.map((cat) => (
              <Link key={cat.slug} href={`/category/${cat.slug}`} className="block px-2 py-1.5 rounded hover:bg-stone-100 text-stone-700">
                {cat.name}
              </Link>
            ))}
            <div className="pt-2 border-t border-stone-200 flex gap-3 px-2">
              <Link href="/about" className="text-xs text-stone-600">About</Link>
              <Link href="/contact" className="text-xs text-stone-600">Contact</Link>
              {isEditorialStaff && <Link href="/admin" className="text-xs font-semibold text-amber-700">CMS</Link>}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
