"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { initAdSense } from "@/lib/adsense";
import { initAnalytics } from "@/lib/analytics";
import { getStoredConsent, saveStoredConsent, type StoredConsent } from "@/lib/storage";

interface ConsentContextValue {
  consent: StoredConsent;
  showBanner: boolean;
  setShowBanner: (v: boolean) => void;
  acceptAll: () => void;
  rejectNonEssential: () => void;
  updateCustomConsent: (custom: Partial<StoredConsent>) => void;
}

const ConsentContext = createContext<ConsentContextValue | undefined>(undefined);

export function ConsentProvider({ children }: { children: React.ReactNode }) {
  const [consent, setConsent] = useState<StoredConsent>({
    decided: false,
    essential: true,
    analytics: false,
    advertising: false
  });
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const stored = getStoredConsent();
    setConsent(stored);
    if (!stored.decided) {
      const timer = setTimeout(() => setShowBanner(true), 1200);
      return () => clearTimeout(timer);
    }
    if (stored.analytics) initAnalytics();
    if (stored.advertising) initAdSense();
  }, []);

  const acceptAll = () => {
    const updated: StoredConsent = { decided: true, essential: true, analytics: true, advertising: true };
    saveStoredConsent(updated);
    setConsent(updated);
    setShowBanner(false);
    initAnalytics();
    initAdSense();
  };

  const rejectNonEssential = () => {
    const updated: StoredConsent = { decided: true, essential: true, analytics: false, advertising: false };
    saveStoredConsent(updated);
    setConsent(updated);
    setShowBanner(false);
  };

  const updateCustomConsent = (custom: Partial<StoredConsent>) => {
    const updated: StoredConsent = { ...consent, ...custom, decided: true, essential: true };
    saveStoredConsent(updated);
    setConsent(updated);
    setShowBanner(false);
    if (updated.analytics) initAnalytics();
    if (updated.advertising) initAdSense();
  };

  return (
    <ConsentContext.Provider
      value={{ consent, showBanner, setShowBanner, acceptAll, rejectNonEssential, updateCustomConsent }}
    >
      {children}
    </ConsentContext.Provider>
  );
}

export function useConsent() {
  const ctx = useContext(ConsentContext);
  if (!ctx) throw new Error("useConsent must be used within ConsentProvider");
  return ctx;
}
