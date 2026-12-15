"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  apiFetch,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setCsrfToken,
  tryRefreshAccessToken
} from "@/lib/api";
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
      const csrfRes = await apiFetch<{ csrfToken?: string }>("/auth/csrf").catch(() => null);
      if (csrfRes?.data?.csrfToken) {
        setCsrfToken(csrfRes.data.csrfToken);
      }

      if (!getAccessToken() && getRefreshToken()) {
        await tryRefreshAccessToken();
      }

      if (!getAccessToken()) {
        setUser(null);
        return;
      }

      const res = await apiFetch<{ user: UserProfile }>("/auth/me");
      setUser(res.data.user);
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
      const rt = getRefreshToken();
      await apiFetch("/auth/logout", {
        method: "POST",
        body: JSON.stringify(rt ? { refreshToken: rt } : {})
      });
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
