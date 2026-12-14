"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, Clock, Key, LogOut, Shield, Trash2, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import type { ArticleItem } from "@/types/editorial";

interface SessionItem {
  id: string;
  userAgent: string;
  ipAddress: string;
  lastUsedAt: string;
  isCurrent: boolean;
}

export default function AccountPage() {
  const { user, loading, isAuthenticated, setUser, logout } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [bookmarks, setBookmarks] = useState<ArticleItem[]>([]);
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/login");
      return;
    }
    if (user) {
      setName(user.name);
      setBio(user.bio || "");
      apiFetch<{ bookmarks: ArticleItem[] }>("/account/bookmarks")
        .then((r) => setBookmarks(r.data.bookmarks))
        .catch(() => {});
      apiFetch<{ sessions: SessionItem[] }>("/account/sessions")
        .then((r) => setSessions(r.data.sessions))
        .catch(() => {});
    }
  }, [loading, isAuthenticated, user, router]);

  if (loading || !user) {
    return <div className="max-w-4xl mx-auto px-4 py-16 text-sm text-stone-500">Loading account...</div>;
  }

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ user: typeof user }>("/account/profile", {
        method: "PATCH",
        body: JSON.stringify({ name, bio })
      });
      setUser(res.data.user);
      setStatusMsg("Profile updated.");
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Failed to update profile.");
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/account/change-password", {
        method: "POST",
        body: JSON.stringify({ currentPassword, newPassword })
      });
      setCurrentPassword("");
      setNewPassword("");
      setStatusMsg("Password changed and other sessions revoked.");
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Password change failed.");
    }
  };

  const handleRevokeSession = async (id: string) => {
    await apiFetch(`/account/sessions/${id}`, { method: "DELETE" });
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  const handleDeleteAccount = async () => {
    if (!confirm("Request account deletion? Your active sessions will be revoked.")) return;
    await apiFetch("/account", { method: "DELETE" });
    await logout();
    router.push("/");
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-stone-200">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-amber-700 font-semibold">
            Reader Account &bull; {user.role}
          </span>
          <h1 className="font-serif text-3xl font-semibold text-stone-950 mt-1">{user.name}</h1>
          <p className="text-xs text-stone-500">{user.email}</p>
        </div>

        <div className="flex items-center gap-2">
          {["super_admin", "admin", "editor", "author"].includes(user.role) && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-500"
            >
              <Shield className="w-3.5 h-3.5" /> Open CMS
            </Link>
          )}
          <button
            onClick={async () => {
              await logout();
              router.push("/");
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="mb-6 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Profile */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="font-serif text-lg font-semibold text-stone-900 flex items-center gap-2 mb-4">
            <User className="w-4 h-4 text-amber-700" /> Personal Profile
          </h2>
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Display Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-stone-200"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-stone-200"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 cursor-pointer"
            >
              Save Profile
            </button>
          </form>
        </section>

        {/* Change Password */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="font-serif text-lg font-semibold text-stone-900 flex items-center gap-2 mb-4">
            <Key className="w-4 h-4 text-amber-700" /> Security &amp; Password
          </h2>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <input
              type="password"
              required
              placeholder="Current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-stone-200"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-stone-200"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 cursor-pointer"
            >
              Update Password
            </button>
          </form>
        </section>

        {/* Synced Bookmarks */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="font-serif text-lg font-semibold text-stone-900 flex items-center gap-2 mb-4">
            <Bookmark className="w-4 h-4 text-amber-700" /> Synced Bookmarks ({bookmarks.length})
          </h2>
          {bookmarks.length === 0 ? (
            <p className="text-xs text-stone-500">No synchronized bookmarks yet.</p>
          ) : (
            <ul className="divide-y divide-stone-100 text-xs">
              {bookmarks.map((b) => (
                <li key={b.slug} className="py-2.5 flex items-center justify-between gap-2">
                  <Link href={`/article/${b.slug}`} className="font-medium text-stone-900 hover:text-amber-700 line-clamp-1">
                    {b.title}
                  </Link>
                  <span className="text-stone-400 shrink-0">{b.readingTime}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Active Sessions */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="font-serif text-lg font-semibold text-stone-900 flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-amber-700" /> Active Sessions ({sessions.length})
          </h2>
          <ul className="divide-y divide-stone-100 text-xs">
            {sessions.map((s) => (
              <li key={s.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="font-medium text-stone-800 truncate max-w-[230px]">
                    {s.userAgent} {s.isCurrent && <span className="text-emerald-700">(Current)</span>}
                  </div>
                  <div className="text-[11px] text-stone-400">
                    Last used: {new Date(s.lastUsedAt).toLocaleString()}
                  </div>
                </div>
                {!s.isCurrent && (
                  <button
                    onClick={() => handleRevokeSession(s.id)}
                    className="text-red-600 hover:underline cursor-pointer"
                  >
                    Revoke
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>

      {user.role !== "super_admin" && (
        <div className="mt-8 p-5 rounded-2xl border border-red-200 bg-red-50/40 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-red-900">Delete Account</h3>
            <p className="text-xs text-red-700">Request permanent deletion of your reader account and sessions.</p>
          </div>
          <button
            onClick={handleDeleteAccount}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> Request Deletion
          </button>
        </div>
      )}
    </div>
  );
}
