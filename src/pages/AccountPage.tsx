import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bookmark, Clock, Key, LogOut, Shield, Trash2, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import { updateSEO } from "@/lib/seo";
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
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [bookmarks, setBookmarks] = useState<ArticleItem[]>([]);
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    updateSEO({ title: "Reader Account", noIndex: true });
    if (!loading && !isAuthenticated) {
      navigate("/login");
      return;
    }
    if (user) {
      setName(user.name);
      setBio(user.bio || "");
      apiFetch<{ bookmarks: ArticleItem[] }>("/account/bookmarks").then((r) => setBookmarks(r.data.bookmarks)).catch(() => {});
      apiFetch<{ sessions: SessionItem[] }>("/account/sessions").then((r) => setSessions(r.data.sessions)).catch(() => {});
    }
  }, [loading, isAuthenticated, user, navigate]);

  if (loading || !user) {
    return <div className="max-w-4xl mx-auto px-4 py-16 text-sm text-[#57534e]">Loading account...</div>;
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
    navigate("/");
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-[#e7e5e0] dark:border-[#262c36]">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-teal-700 dark:text-teal-400 font-semibold">
            Reader Account &bull; {user.role}
          </span>
          <h1 className="font-serif text-3xl font-semibold mt-1">{user.name}</h1>
          <p className="text-xs text-[#57534e] dark:text-[#8b949e]">{user.email}</p>
        </div>

        <div className="flex items-center gap-2">
          {["super_admin", "admin", "editor", "author"].includes(user.role) && (
            <Link to="/admin" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800">
              <Shield className="w-3.5 h-3.5" /> Open CMS
            </Link>
          )}
          <button
            onClick={async () => {
              await logout();
              navigate("/");
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#e7e5e0] dark:border-[#262c36] text-xs font-semibold hover:bg-[#f3f1eb] dark:hover:bg-[#161b22] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="mb-6 p-3 rounded-xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 text-xs text-teal-900 dark:text-teal-200 font-medium">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6">
          <h2 className="font-serif text-lg font-semibold flex items-center gap-2 mb-4">
            <User className="w-4 h-4 text-teal-700 dark:text-teal-400" /> Personal Profile
          </h2>
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1">Display Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
              />
            </div>
            <button type="submit" className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer">
              Save Profile
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6">
          <h2 className="font-serif text-lg font-semibold flex items-center gap-2 mb-4">
            <Key className="w-4 h-4 text-teal-700 dark:text-teal-400" /> Security &amp; Password
          </h2>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <input
              type="password"
              required
              placeholder="Current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
            />
            <button type="submit" className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer">
              Update Password
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6">
          <h2 className="font-serif text-lg font-semibold flex items-center gap-2 mb-4">
            <Bookmark className="w-4 h-4 text-teal-700 dark:text-teal-400" /> Synced Bookmarks ({bookmarks.length})
          </h2>
          {bookmarks.length === 0 ? (
            <p className="text-xs text-[#57534e] dark:text-[#8b949e]">No synchronized bookmarks yet.</p>
          ) : (
            <ul className="divide-y divide-[#e7e5e0] dark:divide-[#262c36] text-xs">
              {bookmarks.map((b) => (
                <li key={b.slug} className="py-2.5 flex items-center justify-between gap-2">
                  <Link to={`/article/${b.slug}`} className="font-medium hover:text-teal-700 dark:hover:text-teal-400 line-clamp-1">
                    {b.title}
                  </Link>
                  <span className="text-[#57534e] dark:text-[#8b949e] shrink-0">{b.readingTime}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6">
          <h2 className="font-serif text-lg font-semibold flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-teal-700 dark:text-teal-400" /> Active Sessions ({sessions.length})
          </h2>
          <ul className="divide-y divide-[#e7e5e0] dark:divide-[#262c36] text-xs">
            {sessions.map((s) => (
              <li key={s.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="font-medium truncate max-w-[230px]">
                    {s.userAgent} {s.isCurrent && <span className="text-teal-700 dark:text-teal-400">(Current)</span>}
                  </div>
                  <div className="text-[11px] text-[#57534e] dark:text-[#8b949e]">
                    Last used: {new Date(s.lastUsedAt).toLocaleString()}
                  </div>
                </div>
                {!s.isCurrent && (
                  <button onClick={() => handleRevokeSession(s.id)} className="text-red-600 hover:underline cursor-pointer">
                    Revoke
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>

      {user.role !== "super_admin" && (
        <div className="mt-8 p-5 rounded-2xl border border-red-200 dark:border-red-900 bg-red-50/40 dark:bg-red-950/20 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-red-900 dark:text-red-300">Delete Account</h3>
            <p className="text-xs text-red-700 dark:text-red-400">Request permanent deletion of your reader account and sessions.</p>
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
