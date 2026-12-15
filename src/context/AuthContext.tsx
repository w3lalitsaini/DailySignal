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

const USER_STORAGE_KEY = "ds_user_profile";

function getStoredUser(): UserProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<UserProfile | null>(() => getStoredUser());
  const [loading, setLoading] = useState(true);

  const setUser = useCallback((u: UserProfile | null) => {
    setUserState(u);
    if (typeof window !== "undefined") {
      if (u) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(u));
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    }
  }, []);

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
        // Only clear user if we have no refresh token either
        if (!getRefreshToken()) {
          setUser(null);
        }
        return;
      }

      const res = await apiFetch<{ user: UserProfile }>("/auth/me");
      setUser(res.data.user);
    } catch (err) {
      const status = (err as { status?: number })?.status;
      if (status === 401 || status === 403) {
        setAccessToken(null, null);
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, [setUser]);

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
