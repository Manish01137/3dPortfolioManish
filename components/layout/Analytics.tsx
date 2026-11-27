"use client";
import Script from "next/script";
import { useReportWebVitals } from "next/web-vitals";

declare global { interface Window { umami?: { track: (event: string, data?: Record<string, string | number>) => void } } }

/**
 * Umami: cookieless (no consent banner needed), works on any host incl. Netlify.
 * Also reports Core Web Vitals as a "web-vitals" event, standing in for Speed Insights.
 * Rendered only when site.analytics.enabled and NEXT_PUBLIC_UMAMI_WEBSITE_ID are set (app/layout.tsx).
 */
export function Analytics({ websiteId, src }: { websiteId: string; src: string }) {
  useReportWebVitals((m) => {
    window.umami?.track("web-vitals", { metric: m.name, value: Math.round(m.name === "CLS" ? m.value * 1000 : m.value), rating: m.rating, page: location.pathname });
  });
  return <Script src={src} data-website-id={websiteId} strategy="lazyOnload" />;
}
