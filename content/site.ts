export const site = {
  name: "Manish Beniwal",
  firstName: "Manish",
  role: "Founder & Lead Developer",
  intro: "Hello! I'm Manish Beniwal — a full-stack developer and founder building websites, stores and AI tools for growing brands.",
  tagline: "Web Design, E-commerce, AI Tools & Growth",
  positioning:
    "I build websites, e-commerce stores and AI tools for growing brands in 7 countries, including India, UAE and Australia.",
  // Single source for the headline numbers used in copy, stats and metadata.
  projectsShipped: "30+",
  menuTagline: "Design-led development for brands that want to grow.",
  location: "Bangalore, India",
  timezone: "Asia/Kolkata",
  timezoneNote: "Async-first across all timezones",
  email: "manish@manishbeniwal.me", // used everywhere: contact, footer, JSON-LD, /hire, form recipient default
  phone: "+91 82099 78891",
  whatsapp: "918209978891",
  // Fixed on purpose: the only canonical domain (netlify.app and www 301 here via netlify.toml).
  siteUrl: "https://manishbeniwal.me",
  university: { name: "Alliance University", url: "https://www.alliance.edu.in" },
  availability: "Available for new projects — Q1 2027",
  since: 2025, // first client launch year: drives the stats tile, hero badge, journey, About copy
  // Leave empty until public/Manish-Beniwal-CV.pdf is your real CV: every "Download CV" button is hidden while this is "".
  cvUrl: "",
  // Cal.com (or any booking) link, set in the host's env as NEXT_PUBLIC_CAL_LINK. "Book a call" buttons hide while empty.
  calLink: process.env.NEXT_PUBLIC_CAL_LINK || "",
  // Analytics on/off switch. Also needs NEXT_PUBLIC_UMAMI_WEBSITE_ID (free Umami Cloud site) to load anything.
  analytics: {
    enabled: true,
    umamiWebsiteId: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID || "",
    umamiSrc: process.env.NEXT_PUBLIC_UMAMI_SRC || "https://cloud.umami.is/script.js",
  },
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/manish-beniwal-07aa7b2a0/" },
    { label: "GitHub", href: "https://github.com/Manish01137" },
  ],
  countries: ["India", "UAE", "Australia", "USA", "UK", "Singapore", "Saudi Arabia"],
  disciplines: ["Development", "Design", "E-commerce", "AI tools", "Growth"],
  serviceMarquee: [
    "Web Development",
    "Shopify",
    "WordPress",
    "SaaS",
    "AI Tools",
    "Meta Ads",
    "Google Ads",
    "Branding",
  ],
  nav: [
    { label: "Home", href: "/" },
    { label: "Work", href: "/work" },
    { label: "About", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Contact", href: "/contact" },
    { label: "Hiring?", href: "/hire" },
  ],
  paymentsNote: "Payments in USD, AED, INR & more via Stripe and Razorpay.",
} as const;
