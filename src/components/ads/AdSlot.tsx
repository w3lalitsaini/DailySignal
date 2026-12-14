"use client";

import React, { useEffect } from "react";
import { useConsent } from "@/context/ConsentContext";

export function AdSlot({
  slotId,
  clientId,
  format = "auto",
  className = ""
}: {
  slotId?: string;
  clientId?: string;
  format?: string;
  className?: string;
}) {
  const { consent } = useConsent();
  const resolvedClient = clientId || process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "";

  useEffect(() => {
    if (!consent.advertising || !resolvedClient || !slotId) return;
    try {
      const adsbygoogle = (window as unknown as { adsbygoogle?: unknown[] }).adsbygoogle || [];
      adsbygoogle.push({});
    } catch {
      // Ignore AdSense push errors when blocked
    }
  }, [consent.advertising, resolvedClient, slotId]);

  if (!consent.advertising || !resolvedClient || !slotId) {
    return null;
  }

  return (
    <div className={`my-6 min-h-[90px] overflow-hidden ${className}`} aria-label="Advertisement">
      <ins
        className="adsbygoogle block"
        data-ad-client={resolvedClient}
        data-ad-slot={slotId}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
