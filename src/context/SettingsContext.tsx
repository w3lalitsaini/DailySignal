import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { SiteSettings } from "@/types/editorial";

interface SettingsContextValue {
  settings: SiteSettings | null;
  refreshSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: null,
  refreshSettings: async () => {}
});

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await apiFetch<{ settings: SiteSettings | null }>("/public/settings");
      if (res.data.settings) setSettings(res.data.settings);
    } catch {
      // Fall back to static siteConfig defaults when offline
    }
  }, []);

  useEffect(() => {
    void refreshSettings();
  }, [refreshSettings]);

  return (
    <SettingsContext.Provider value={{ settings, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
