// Google Analytics 4 (the family's, Dex lib/ga4.ts): OFF until NEXT_PUBLIC_GA4_ID (G-XXXXXXXXXX) is set in Vercel, then loaded
// in every page's <head>, with Consent Mode v2 defaulting storage to "denied" in the EEA, the UK and Switzerland. Vercel Web
// Analytics stays the site's own count; GA4 gets the same buy_click (components/BuyClickTracker.tsx). Read at BUILD time.

export function ga4Id(env: Record<string, string | undefined> = process.env): string | null {
  const v = env.NEXT_PUBLIC_GA4_ID?.trim().toUpperCase();
  return v && /^G-[A-Z0-9]{4,20}$/.test(v) ? v : null;
}

export const GA4_ID = ga4Id({ NEXT_PUBLIC_GA4_ID: process.env.NEXT_PUBLIC_GA4_ID });

export const CONSENT_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  "IS", "LI", "NO", "GB", "CH",
];

export function ga4BootScript(id: string): string {
  const denied = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied", region: CONSENT_REGIONS };
  return [
    "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;",
    `gtag('consent','default',${JSON.stringify(denied)});`,
    "gtag('js',new Date());",
    `gtag('config',${JSON.stringify(id)},{page_location:location.origin+location.pathname});`,
  ].join("");
}

export const ga4ScriptSrc = (id: string) => `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
