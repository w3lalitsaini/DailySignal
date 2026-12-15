import React from "react";
import { Link, Outlet } from "react-router-dom";
import { ArrowLeft, Moon, ShieldCheck, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { siteConfig } from "@/data/siteConfig";

export function AuthLayout() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#fcfbf8] dark:bg-[#0d1117] text-[#141413] dark:text-[#f0f6fc]">
      {/* Left Editorial Brand Panel */}
      <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between p-10 xl:p-14 bg-[#141413] dark:bg-[#161b22] text-stone-100 border-r border-stone-800">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center font-serif font-bold text-base">
              D
            </span>
            <span className="font-serif text-2xl font-bold tracking-tight text-white">
              {siteConfig.name}<span className="text-teal-400">.</span>
            </span>
          </Link>
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-full border border-stone-700 text-stone-300 hover:text-white hover:bg-stone-800 transition cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        <div className="space-y-6 max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-950/80 border border-teal-800 text-teal-300 text-[11px] font-mono uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" /> Reader &amp; Editorial Access
          </div>
          <h2 className="font-serif text-3xl xl:text-4xl font-semibold leading-tight text-white">
            Thoughtful engineering dispatches, synchronized across every device.
          </h2>
          <p className="text-sm text-stone-400 leading-relaxed">
            Sign in to sync your saved reading list, track article progress, join technical discussions, or manage the DailySignal newsroom.
          </p>
        </div>

        <div className="flex items-center justify-between text-xs text-stone-400 pt-6 border-t border-stone-800">
          <Link to="/" className="inline-flex items-center gap-1.5 text-teal-400 hover:underline font-medium">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Publication
          </Link>
          <span>Privacy-First Publishing</span>
        </div>
      </aside>

      {/* Right Auth Form Area */}
      <main id="main-content" className="lg:col-span-7 flex flex-col min-h-screen">
        <div className="flex items-center justify-between px-6 py-4 lg:hidden border-b border-[#e7e5e0] dark:border-[#262c36]">
          <Link to="/" className="inline-flex items-center gap-2">
            <span className="w-6 h-6 rounded bg-teal-700 text-white flex items-center justify-center font-serif font-bold text-sm">
              D
            </span>
            <span className="font-serif text-xl font-bold">{siteConfig.name}</span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-1.5 rounded-full border border-[#e7e5e0] dark:border-[#262c36] cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link to="/" className="text-xs font-medium text-teal-700 dark:text-teal-400">
              Home
            </Link>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
