import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bookmark, Flame, Menu, Moon, Search, Shield, Sun, User, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useBookmarks } from "@/context/BookmarkContext";
import { useTheme } from "@/context/ThemeContext";
import { categories } from "@/data/categories";
import { siteConfig } from "@/data/siteConfig";

export function Navbar() {
  const { bookmarkCount } = useBookmarks();
  const { isAuthenticated, isEditorialStaff, user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 15);
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-teal-700 focus:text-white focus:text-xs focus:font-semibold"
      >
        Skip to main content
      </a>

      <header
        className={`sticky top-0 z-40 bg-[#fcfbf8]/95 dark:bg-[#0d1117]/95 backdrop-blur-md border-b transition-all duration-200 ${
          isScrolled
            ? "border-[#d6d3cb] dark:border-[#30363d] shadow-xs"
            : "border-[#e7e5e0] dark:border-[#262c36]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className={`flex items-center justify-between border-b border-[#e7e5e0]/70 dark:border-[#262c36]/70 transition-all duration-200 ${
              isScrolled ? "h-12" : "h-14 sm:h-16"
            }`}
          >
            <div className="flex items-center lg:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                className="p-1.5 rounded text-[#374151] dark:text-[#c9d1d9] hover:bg-[#f3f1eb] dark:hover:bg-[#161b22] transition cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

            <div className="flex-1 lg:flex-none text-center lg:text-left">
              <Link to="/" className="inline-flex items-center gap-2 group">
                <span
                  className={`rounded bg-teal-700 text-white flex items-center justify-center font-serif font-bold transition-all ${
                    isScrolled ? "w-5 h-5 text-xs" : "w-6 h-6 text-sm"
                  }`}
                >
                  D
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span
                    className={`font-serif font-bold tracking-tight text-[#141413] dark:text-[#f0f6fc] transition-all ${
                      isScrolled ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"
                    }`}
                  >
                    {siteConfig.name}
                    <span className="text-teal-600 dark:text-teal-400 font-serif">.</span>
                  </span>
                  <span className="hidden xl:inline text-[9px] uppercase tracking-wider text-[#57534e] dark:text-[#8b949e] font-semibold font-sans">
                    Journal
                  </span>
                </div>
              </Link>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                aria-label="Toggle search input"
                aria-expanded={searchOpen}
                className="p-1.5 rounded-full text-[#57534e] dark:text-[#8b949e] hover:text-[#141413] dark:hover:text-white hover:bg-[#f3f1eb] dark:hover:bg-[#161b22] transition cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>

              <button
                onClick={toggleTheme}
                aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
                className="p-1.5 rounded-full text-[#57534e] dark:text-[#8b949e] hover:text-[#141413] dark:hover:text-white hover:bg-[#f3f1eb] dark:hover:bg-[#161b22] transition cursor-pointer"
              >
                {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>

              <Link
                to="/trending"
                aria-label="Trending articles"
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium text-[#57534e] dark:text-[#c9d1d9] hover:text-teal-700 dark:hover:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/50 transition"
              >
                <Flame className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>Trending</span>
              </Link>

              <Link
                to="/bookmarks"
                aria-label="Saved bookmarks"
                className="relative inline-flex items-center gap-1 p-1.5 sm:px-2.5 sm:py-1 rounded-full text-xs font-medium text-[#57534e] dark:text-[#c9d1d9] hover:text-[#141413] dark:hover:text-white hover:bg-[#f3f1eb] dark:hover:bg-[#161b22] transition"
              >
                <Bookmark className="w-4 h-4" />
                {bookmarkCount > 0 && (
                  <span className="px-1.5 rounded-full bg-teal-700 text-white text-[10px] font-bold">
                    {bookmarkCount}
                  </span>
                )}
              </Link>

              {isEditorialStaff && (
                <Link
                  to="/admin"
                  className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800 hover:bg-teal-100 transition"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>CMS</span>
                </Link>
              )}

              {isAuthenticated ? (
                <Link
                  to="/account"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#141413] dark:bg-teal-700 text-white hover:opacity-90 transition"
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline max-w-[90px] truncate">{user?.name.split(" ")[0]}</span>
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border border-[#e7e5e0] dark:border-[#262c36] text-[#141413] dark:text-[#f0f6fc] hover:bg-[#f3f1eb] dark:hover:bg-[#161b22] transition"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>

          <nav aria-label="Primary categories" className="hidden lg:flex items-center justify-center gap-6 h-10 text-xs font-medium">
            <Link
              to="/"
              className={`transition-colors ${location.pathname === "/" ? "text-teal-700 dark:text-teal-400 font-semibold" : "text-[#57534e] dark:text-[#8b949e] hover:text-[#141413] dark:hover:text-white"}`}
            >
              Home
            </Link>
            <Link
              to="/articles"
              className={`transition-colors ${location.pathname === "/articles" ? "text-teal-700 dark:text-teal-400 font-semibold" : "text-[#57534e] dark:text-[#8b949e] hover:text-[#141413] dark:hover:text-white"}`}
            >
              All Stories
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/category/${cat.slug}`}
                className={`transition-colors ${
                  location.pathname === `/category/${cat.slug}` ? "text-teal-700 dark:text-teal-400 font-semibold" : "text-[#57534e] dark:text-[#8b949e] hover:text-[#141413] dark:hover:text-white"
                }`}
              >
                {cat.name}
              </Link>
            ))}
            <Link
              to="/about"
              className={`transition-colors ${location.pathname === "/about" ? "text-teal-700 dark:text-teal-400 font-semibold" : "text-[#57534e] dark:text-[#8b949e] hover:text-[#141413] dark:hover:text-white"}`}
            >
              About
            </Link>
            <Link
              to="/contact"
              className={`transition-colors ${location.pathname === "/contact" ? "text-teal-700 dark:text-teal-400 font-semibold" : "text-[#57534e] dark:text-[#8b949e] hover:text-[#141413] dark:hover:text-white"}`}
            >
              Contact
            </Link>
          </nav>

          {searchOpen && (
            <div className="py-3 border-t border-[#e7e5e0] dark:border-[#262c36]">
              <form onSubmit={handleSearchSubmit} className="max-w-xl mx-auto flex gap-2">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles, topics, tags..."
                  aria-label="Search articles"
                  autoFocus
                  className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] text-[#141413] dark:text-[#f0f6fc]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-teal-700 text-white hover:bg-teal-800 cursor-pointer"
                >
                  Search
                </button>
              </form>
            </div>
          )}

          {mobileMenuOpen && (
            <div className="lg:hidden py-4 border-t border-[#e7e5e0] dark:border-[#262c36] space-y-2 text-sm">
              <Link to="/" className="block px-2 py-1.5 rounded hover:bg-[#f3f1eb] dark:hover:bg-[#161b22] font-medium">Home</Link>
              <Link to="/articles" className="block px-2 py-1.5 rounded hover:bg-[#f3f1eb] dark:hover:bg-[#161b22] font-medium">All Stories</Link>
              {categories.map((cat) => (
                <Link key={cat.slug} to={`/category/${cat.slug}`} className="block px-2 py-1.5 rounded hover:bg-[#f3f1eb] dark:hover:bg-[#161b22] text-[#57534e] dark:text-[#c9d1d9]">
                  {cat.name}
                </Link>
              ))}
              <div className="pt-2 border-t border-[#e7e5e0] dark:border-[#262c36] flex gap-3 px-2">
                <Link to="/about" className="text-xs text-[#57534e] dark:text-[#8b949e]">About</Link>
                <Link to="/contact" className="text-xs text-[#57534e] dark:text-[#8b949e]">Contact</Link>
                {isEditorialStaff && <Link to="/admin" className="text-xs font-semibold text-teal-700 dark:text-teal-400">CMS</Link>}
              </div>
            </div>
          )}
        </div>
      </header>
    </>
  );
}
