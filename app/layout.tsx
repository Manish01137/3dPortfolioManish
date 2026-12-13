import type { Metadata, Viewport } from "next";
import { Manrope, JetBrains_Mono } from "next/font/google";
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
import { site } from "@/content/site";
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

// Manrope for display + body, JetBrains Mono for labels and the giant wordmarks.
const display = Manrope({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--f-display", display: "swap" });
// Variable (100–800) so the footer wordmark can animate weight; mono keeps every glyph the same width, so nothing reflows.
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--f-mono", display: "swap" });

const title = "Manish Beniwal — Web, E-commerce & AI Developer";

export const metadata: Metadata = {
  metadataBase: new URL("https://manishbeniwal.me"),
  title: { default: title, template: "%s — Manish Beniwal" },
  description: site.positioning,
  openGraph: { title, description: site.positioning, url: "/", type: "website", siteName: site.name, locale: "en_IN" },
  twitter: { card: "summary_large_image", title, description: site.positioning },
  alternates: { canonical: "/" },
};
export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#EEEAE8" }, { media: "(prefers-color-scheme: dark)", color: "#0F0F0F" }], width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${mono.variable}`}>
      <body>
        <JsonLd data={siteLd} />
        <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("mb-pre"))document.documentElement.dataset.pre="seen"}catch(e){}` }} />
        <noscript><style>{`.js-split,.split-ready{visibility:visible!important}`}</style></noscript>
        <ThemeProvider attribute="data-theme" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          <MenuProvider>
            <SmoothScroll />
            <Preloader />
            <PageTransition />
            <ScrollProgress />
            <Cursor />
            <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[400] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-[var(--accent-fg)]">Skip to content</a>
            <Header />
            <MenuOverlay />
            <main id="main">{children}</main>
            <Footer />
            <div className="grain" aria-hidden />
            <WhatsAppButton />
            <MobileActionBar />
            {site.analytics.enabled && site.analytics.umamiWebsiteId && <Analytics websiteId={site.analytics.umamiWebsiteId} src={site.analytics.umamiSrc} />}
          </MenuProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
