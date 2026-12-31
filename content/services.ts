export interface Service {
  n: string;
  title: string;
  description: string;
  tags: string[];
  from: string;
  image: string; // project slug whose cover is used for hover reveal
  faq?: never;
}

export const services: Service[] = [
  {
    n: "01",
    title: "Custom Website Development",
    description: "React, Next.js and Vite builds that are fast, SEO-ready and engineered around conversion.",
    tags: ["React", "Next.js", "Vite", "SEO"],
    from: "From ₹15,000",
    image: "mershiltech",
  },
  {
    n: "02",
    title: "Shopify E-Commerce",
    description: "Stores built for conversion — fast, mobile-first, and set up for tracking from day one.",
    tags: ["Custom themes", "Payments", "CRO"],
    from: "From ₹25,000",
    image: "veloura-jewels",
  },
  {
    n: "03",
    title: "WordPress Development",
    description: "CMS-driven sites and blogs with security hardening and SEO foundations built in.",
    tags: ["CMS", "Blogs", "Security", "SEO"],
    from: "From ₹15,000",
    image: "go-everywhere-trips",
  },
  {
    n: "04",
    title: "Custom Web Apps & AI Tools",
    description: "SaaS products, CRMs, dashboards, AI agents and automations that take work off your plate.",
    tags: ["SaaS", "CRM", "Dashboards", "AI agents"],
    from: "From ₹40,000",
    image: "joinetra",
  },
  {
    n: "05",
    title: "Performance Marketing",
    description:
      "Meta Ads from ₹15,000/month and Google Ads (Search, Display, Performance Max) from ₹20,000/month — strategy, targeting and A/B testing.",
    tags: ["Meta Ads", "Google Ads", "Performance Max", "A/B testing"],
    from: "Meta from ₹15,000/mo · Google from ₹20,000/mo",
    image: "indicolas",
  },
  {
    n: "06",
    title: "Branding & Ongoing Support",
    description:
      "Logo, brand identity and copywriting, backed by a dedicated account manager, weekly reports and 24/7 communication.",
    tags: ["Logo", "Identity", "Copywriting", "Support"],
    from: "Custom quote",
    image: "glowrithm-media",
  },
];

/** /services "Packages" pricing cards. Edit prices and inclusions here; "Get started" opens WhatsApp naming the package. */
export const packages: { name: string; price: string; forWho: string; popular?: boolean; features: string[] }[] = [
  {
    name: "Starter",
    price: "₹15,000",
    forWho: "For small businesses, clinics and local shops.",
    features: [
      "Up to 5 pages",
      "Mobile-friendly design",
      "WhatsApp button and Google Maps",
      "Contact form that sends enquiries to your email",
      "Basic SEO and Google Business setup help",
      "2 rounds of changes",
      "Delivered in 7–10 days",
    ],
  },
  {
    name: "Business",
    price: "₹25,000",
    forWho: "For growing businesses that take bookings or enquiries.",
    popular: true,
    features: [
      "Everything in Starter",
      "Up to 10 pages",
      "Booking or enquiry system",
      "Simple admin panel to update content and blog",
      "Speed and on-page SEO setup",
      "Google Analytics",
      "3 rounds of changes",
      "Delivered in 2–3 weeks",
    ],
  },
  {
    name: "Custom",
    price: "From ₹40,000",
    forWho: "For stores, platforms and custom tools.",
    features: [
      "Online store with payments, CRM, booking platform or client portal",
      "Custom features and integrations",
      "Full admin dashboard",
      "User logins",
      "Scope and timeline agreed in writing",
    ],
  },
];
export const carePlan = "Care plan: ₹3,000/month for hosting checks, backups, small updates and security.";
export const packagesNote = "50% advance to start, 50% before launch. Extra pages or features quoted separately. International clients: quoted separately.";

/** Short FAQ under the pricing cards (no JSON-LD here; the main FAQ on the page already has it). */
export const pricingFaqs = [
  {
    q: "How long does it take?",
    a: "Starter sites go live in 7–10 days and Business sites in 2–3 weeks. Custom projects get a timeline in writing before work starts.",
  },
  {
    q: "What do I need to provide?",
    a: "Your logo, photos, the text for your services and your contact details. If you don't have some of it, I'll help you put it together.",
  },
  {
    q: "Can I upgrade later?",
    a: "Yes. You can start with Starter and move to Business or Custom later. New pages or features are quoted separately when you need them.",
  },
];

// Shown on the home page and /services (with FAQPage JSON-LD).
export const faqs = [
  {
    q: "How long does a website take?",
    a: "Most websites ship in 2–4 weeks: a few days of discovery, about a week of design, then one to two weeks of build and launch. Larger web apps are scoped and timed separately.",
  },
  {
    q: "How do payments work?",
    a: "You get a fixed quote before any work starts. Payment is 50% in advance to start and 50% at launch. In India you can pay by UPI, bank transfer or Razorpay.",
  },
  {
    q: "How many revisions do I get?",
    a: "You review real screens during the design stage, so changes happen early, before anything is built. The number of revision rounds is agreed in your quote.",
  },
  {
    q: "Do you handle hosting and domains?",
    a: "Yes. I can deploy to Vercel, Netlify, Shopify or your existing host, and set up the domain, SSL and analytics as part of launch.",
  },
  {
    q: "What happens after launch?",
    a: "Every project can include ongoing support: fixes, updates and new features, with weekly progress updates while work is active.",
  },
  {
    q: "Do you work with clients outside India?",
    a: "Yes — clients in India, UAE, Australia, the USA, UK, Singapore and Saudi Arabia so far. I work async-first, so time zones are rarely a problem, and calls are scheduled to suit you.",
  },
];

/** "Start 2027" offer shown above the pricing cards until Jan 31 2027 (components/seasonal/StartOffer.tsx). */
export const startOffer = {
  label: "Start 2027 offer · ends Jan 31",
  headline: "Book any website package this January and get your first month of the Care plan free.",
  terms: "Worth ₹3,000. Book with the 50% advance by Jan 31, 2027. One per business.",
};
