import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Bookmark, Compass, Flame, Home, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useBookmarks } from "@/context/BookmarkContext";

export function MobileBottomNav() {
  const { pathname } = useLocation();
  const { bookmarkCount } = useBookmarks();
  const { isAuthenticated } = useAuth();

  const items = [
    { to: "/", label: "Home", icon: Home, active: pathname === "/" },
    { to: "/articles", label: "Explore", icon: Compass, active: pathname.startsWith("/articles") || pathname.startsWith("/category") },
    { to: "/trending", label: "Trending", icon: Flame, active: pathname === "/trending" },
    { to: "/bookmarks", label: "Saved", icon: Bookmark, badge: bookmarkCount, active: pathname === "/bookmarks" },
    { to: isAuthenticated ? "/account" : "/login", label: isAuthenticated ? "Account" : "Sign In", icon: User, active: pathname === "/account" }
  ];

  return (
    <nav
      aria-label="Mobile app navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#e7e5e0] dark:border-[#262c36] bg-[#fcfbf8]/95 dark:bg-[#0d1117]/95 backdrop-blur-md"
    >
      <div className="grid grid-cols-5 h-16 max-w-md mx-auto">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`relative flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
                item.active
                  ? "text-teal-700 dark:text-teal-400 font-semibold"
                  : "text-[#57534e] dark:text-[#8b949e]"
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 px-1 min-w-[16px] h-4 rounded-full bg-teal-700 text-white text-[9px] font-bold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </div>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
