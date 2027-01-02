import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import { MenuProvider } from "@/lib/menu";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { Header } from "@/components/layout/Header";
import { MenuOverlay } from "@/components/layout/MenuOverlay";
import { Footer } from "@/components/layout/Footer";
import { Preloader } from "@/components/layout/Preloader";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { PageTransition } from "@/components/layout/PageTransition";
import { Cursor } from "@/components/ui/Cursor";
import { Analytics } from "@/components/layout/Analytics";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { NewYearGreeting } from "@/components/layout/NewYearGreeting";
import { site } from "@/content/site";
import { OffHome } from "@/components/layout/OffHome";
import { JsonLd } from "@/components/seo/JsonLd";

// Site-wide structured data: who Manish is, and the freelance business clients hire.
const personId = `${site.siteUrl}/#person`;
const siteLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": personId,
      name: site.name,
      url: site.siteUrl,
      image: `${site.siteUrl}/me.jpg`,
      jobTitle: "Freelance Web Developer",
      email: `mailto:${site.email}`,
      telephone: site.phone.replace(/\s/g, ""),
      alumniOf: { "@type": "CollegeOrUniversity", name: site.university.name, url: site.university.url },
      sameAs: site.socials.map((s) => s.href),
    },
    {
      "@type": "ProfessionalService",
      "@id": `${site.siteUrl}/#business`,
      name: site.name,
      url: site.siteUrl,
      image: `${site.siteUrl}/me.jpg`,
      telephone: site.phone.replace(/\s/g, ""),
      email: `mailto:${site.email}`,
      address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressRegion: "Karnataka", addressCountry: "IN" },
      areaServed: { "@type": "Country", name: "India" },
      founder: { "@id": personId },
      sameAs: site.socials.map((s) => s.href),
    },
  ],
};

// Host Grotesk for display + body, JetBrains Mono for labels and the giant wordmarks.
// Fonts live in app/fonts (SIL Open Font License), so builds never depend on Google Fonts being reachable.
// The "-ext" files only hold extra characters, mainly ₹; unicode-range means they load just when one is used.
const display = localFont({ src: "./fonts/HostGrotesk.woff2", weight: "300 800", variable: "--f-display", display: "swap" });
const displayExt = localFont({ src: "./fonts/HostGrotesk-ext.woff2", weight: "300 800", variable: "--f-display-ext", display: "swap", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+1E00-1E9F, U+20A0-20AB, U+20AD-20C4" }] });
// Variable (100–800) so the footer wordmark can animate weight; mono keeps every glyph the same width, so nothing reflows.
const mono = localFont({ src: "./fonts/JetBrainsMono.woff2", weight: "100 800", variable: "--f-mono", display: "swap" });
const monoExt = localFont({ src: "./fonts/JetBrainsMono-ext.woff2", weight: "100 800", variable: "--f-mono-ext", display: "swap", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+1E00-1E9F, U+20A0-20AB, U+20AD-20C4" }] });

const title = "Manish Beniwal — Web, E-commerce & AI Developer";

export const metadata: Metadata = {
  metadataBase: new URL("https://manishbeniwal.me"),
  title: { default: title, template: "%s — Manish Beniwal" },
  description: site.positioning,
  openGraph: { title, description: site.positioning, url: "/", type: "website", siteName: site.name, locale: "en_IN" },
  twitter: { card: "summary_large_image", title, description: site.positioning },
  alternates: { canonical: "/" },
};
export const viewport: Viewport = { themeColor: "#0a0a0a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${display.variable} ${displayExt.variable} ${mono.variable} ${monoExt.variable}`}>
      <body>
        <JsonLd data={siteLd} />
        <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("mb-pre"))document.documentElement.dataset.pre="seen"}catch(e){}` }} />
        <noscript><style>{`.js-split,.split-ready{visibility:visible!important}`}</style></noscript>
        <ThemeProvider attribute="data-theme" forcedTheme="dark" enableSystem={false} disableTransitionOnChange>
          <MenuProvider>
            <SmoothScroll />
            <OffHome><Preloader /></OffHome>
            <PageTransition />
            <OffHome><ScrollProgress /><Cursor /></OffHome>
            <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[400] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-[var(--accent-fg)]">Skip to content</a>
            <OffHome><Header /></OffHome>
            <MenuOverlay />
            <main id="main">{children}</main>
            <OffHome>
              <Footer />
              <div className="grain" aria-hidden />
              <WhatsAppButton />
              <MobileActionBar />
              <NewYearGreeting />
            </OffHome>
            {site.analytics.enabled && site.analytics.umamiWebsiteId && <Analytics websiteId={site.analytics.umamiWebsiteId} src={site.analytics.umamiSrc} />}
          </MenuProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
