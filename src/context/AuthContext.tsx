"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiFetch, getAccessToken, setAccessToken } from "@/lib/api";
import type { UserProfile } from "@/types/editorial";

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  isEditorialStaff: boolean;
  refreshUser: () => Promise<void>;
  setUser: (u: UserProfile | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      await apiFetch("/auth/csrf").catch(() => null);
      if (!getAccessToken()) {
        // Attempt cookie-based session if present, otherwise skip noisy 401 on public visitors
        const res = await apiFetch<{ user: UserProfile }>("/auth/me");
        setUser(res.data.user);
      } else {
        const res = await apiFetch<{ user: UserProfile }>("/auth/me");
        setUser(res.data.user);
      }
    } catch {
      setAccessToken(null, null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const logout = async () => {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } finally {
      setAccessToken(null, null);
      setUser(null);
    }
  };

  const isEditorialStaff = Boolean(
    user && ["super_admin", "admin", "editor", "author"].includes(user.role)
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isEditorialStaff,
        refreshUser,
        setUser,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
