import { getStoredConsent } from "./storage";

let adsInitialized = false;

export function initAdSense(clientId?: string): void {
  if (typeof window === "undefined" || adsInitialized) return;
  const resolvedClient = clientId || process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "";
  if (!resolvedClient) return;

  const consent = getStoredConsent();
  if (!consent.advertising) return;

  if (document.getElementById("adsense-script")) {
    adsInitialized = true;
    return;
  }

  const script = document.createElement("script");
  script.id = "adsense-script";
  script.async = true;
  script.crossOrigin = "anonymous";
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${resolvedClient}`;
  document.head.appendChild(script);
  adsInitialized = true;
}
