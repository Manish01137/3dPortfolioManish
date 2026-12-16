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
      "Meta Ads from $349/mo and Google Ads (Search, Display, Performance Max) from $449/mo — strategy, targeting and A/B testing.",
    tags: ["Meta Ads", "Google Ads", "Performance Max", "A/B testing"],
    from: "Meta from $349/mo · Google from $449/mo",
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

/** /services "Packages" block. Edit prices and inclusions here. */
export const packages: { name: string; price: string; features: string[] }[] = [
  { name: "Starter", price: "₹15,000", features: ["Up to 5 pages", "Mobile-friendly", "Contact form and WhatsApp button", "Basic SEO setup"] },
  { name: "Business", price: "₹25,000", features: ["Up to 10 pages", "Blog or admin panel", "Google Analytics", "Speed optimisation"] },
  { name: "Custom", price: "From ₹40,000", features: ["E-commerce", "Payments", "Web apps", "Dashboards"] },
  { name: "Care plan", price: "₹3,000/month", features: ["Updates", "Backups", "Small changes", "Uptime checks"] },
];
export const packagesNote = "50% advance to start, 50% at launch. International clients: from $499.";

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
