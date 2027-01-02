/** What kind of build it is. Drives the default stack and services when a project doesn't list its own. */
export type ProjectType = "saas" | "ecommerce" | "business" | "landing";

/** The /work filters. A project can sit in several. */
export type Discipline = "development" | "ecommerce" | "ai" | "design" | "growth";
export const disciplines: { key: Discipline; label: string }[] = [
  { key: "development", label: "Development" },
  { key: "ecommerce", label: "E-commerce" },
  { key: "ai", label: "AI tools" },
  { key: "design", label: "Design" },
  { key: "growth", label: "Growth" },
];

export interface Project {
  slug: string;
  title: string;
  client: string;
  category: string;
  type: ProjectType;
  /** Which /work filters this project appears under. Tag "design" / "growth" where that was part of your work. */
  disciplines: Discipline[];
  country: string;
  year: number;
  /** Optional launch month (1–12). Places the project precisely on the home-page timeline; year-only is fine. */
  month?: number;
  url?: string;
  summary: string;
  challenge: string;
  solution: string;
  highlights: string[];
  /** Numbers shown on the case study. "result" = an outcome of my work; "client" = a fact about the client's business. */
  results: { value: string; label: string; kind: "result" | "client" }[];
  tags: string[];
  services: string[];
  stack: string[];
  /** Your part in it, e.g. "Design + full-stack development" or "Frontend lead, team of 3". Hidden when empty. */
  role?: string;
  /** Card backdrop: a deep brand-tinted base and a brand glow colour (hex). */
  brand: { base: string; glow: string };
  /** Short description for alt text, e.g. "travel CRM" → "Joinetra travel CRM homepage on a laptop". */
  what: string;
  /** Optional before/after screenshots (paths in /public). The case study shows a comparison slider only when both are set. */
  beforeImage?: string;
  afterImage?: string;
  /** false while cover/mobile are designed cover artwork rather than real screenshots: hides the gallery. */
  screenshots: boolean;
  headline: string;
  /** Set when the headline is a number, so cards can label it "Result" or "Client". */
  headlineKind?: "result" | "client";
  featured: boolean;
  /** Raw screenshots, desktop and phone. */
  cover: string;
  mobile: string;
  /** 3D photos made from them by studio/photos.js: 16:10 and 3:4. */
  scene: string;
  tall: string;
  gallery: string[];
  feedback?: { quote: string; name: string; role: string };
}

type Input = Omit<Project, "cover" | "mobile" | "scene" | "tall" | "gallery" | "results" | "services" | "stack" | "feedback" | "screenshots"> &
  Partial<Pick<Project, "results" | "services" | "stack" | "feedback" | "screenshots">>;

const stacks: Record<ProjectType, string[]> = {
  saas: ["Next.js", "TypeScript", "Node.js", "Tailwind", "GSAP"],
  ecommerce: ["Shopify", "Liquid", "JavaScript", "Razorpay / Stripe"],
  business: ["Next.js", "React", "Tailwind", "Vercel"],
  landing: ["Next.js", "Tailwind", "GSAP", "Vercel"],
};
const serviceMap: Record<ProjectType, string[]> = {
  saas: ["Custom Web Apps & AI Tools", "Custom Website Development"],
  ecommerce: ["Shopify E-Commerce"],
  business: ["Custom Website Development"],
  landing: ["Custom Website Development"],
};

const make = (p: Input): Project => ({
  results: [],
  screenshots: true,
  services: serviceMap[p.type],
  stack: stacks[p.type],
  ...p,
  cover: `/projects/${p.slug}/cover.webp`,
  mobile: `/projects/${p.slug}/mobile.webp`,
  scene: `/projects/${p.slug}/scene.webp`,
  tall: `/projects/${p.slug}/tall.webp`,
  gallery: [`/projects/${p.slug}/cover.webp`, `/projects/${p.slug}/mobile.webp`],
});

export const projects: Project[] = [
  make({
    slug: "joinetra",
    title: "Joinetra",
    client: "Own product",
    category: "SaaS · Own product",
    type: "saas",
    disciplines: ["development", "ai"],
    country: "India",
    year: 2026,
    url: "https://joinetra.com",
    summary: "A multi-tenant CRM that runs a travel agency's day from first enquiry to tax invoice.",
    challenge:
      "Travel agencies juggle WhatsApp, Instagram and email threads, spreadsheets and hand-built itineraries. Leads slip through and quotes take hours.",
    solution:
      "Joinetra unifies every channel into one inbox, tracks leads through a pipeline, drafts packages with AI and turns them into branded brochure PDFs, bookings and tax invoices.",
    highlights: [
      "Multi-tenant architecture built for travel agencies",
      "Meta Tech Provider status",
      "Unified WhatsApp + Instagram + email inbox",
      "Lead pipeline and AI-drafted travel packages",
      "Brochure PDFs, bookings and tax invoices",
    ],
    tags: ["SaaS", "CRM", "AI", "WhatsApp"],
    headline: "Multi-tenant CRM for travel agencies",
    role: "Founder and lead developer",
    featured: true,
    brand: { base: "#160f3a", glow: "#6d4dff" },
    what: "travel CRM",
  }),
  make({
    slug: "mershiltech",
    title: "MershilTech",
    client: "MershilTech",
    category: "Enterprise AI agency platform · Australia",
    type: "business",
    disciplines: ["development"],
    country: "Australia",
    year: 2026,
    url: "https://mershiltech.com",
    summary: "A credible, enterprise-grade home for an AI and engineering agency serving clients worldwide.",
    challenge:
      "An agency serving 500+ clients in 70+ countries needed a site that communicates scale and trust across very different service lines.",
    solution:
      "A structured, fast platform that presents AI, mobile apps, web, AR/VR and cybersecurity clearly, with strong navigation and conversion paths.",
    highlights: [
      "Clear structure for AI, mobile apps, web, AR/VR and cybersecurity services",
      "Navigation and conversion paths for enterprise buyers",
    ],
    results: [
      { value: "500+", label: "clients served by MershilTech", kind: "client" },
      { value: "70+", label: "countries MershilTech works in", kind: "client" },
    ],
    tags: ["Enterprise", "AI", "Agency"],
    headline: "500+ clients in 70+ countries",
    headlineKind: "client",
    featured: true,
    brand: { base: "#0b1428", glow: "#c9a24a" },
    what: "AI agency website",
  }),
  make({
    slug: "zevolution",
    title: "Zevolution",
    client: "Zevolution",
    category: "B2B architectural materials",
    type: "business",
    disciplines: ["development"],
    country: "India",
    year: 2026,
    url: "https://zevolution.in",
    summary: "A catalogue-first B2B site for architectural surfaces, built for specifiers and designers.",
    challenge:
      "A large product range across several collections had to be explorable by architects and designers without feeling like a spreadsheet.",
    solution:
      "Five clearly branded collections, a 94+ product catalogue, a CAD library and a finish explorer that makes comparing surfaces effortless.",
    highlights: [
      "Five branded collections: Crest Stone, FCC Boards, Formiq, Dolomitic and more",
      "Product catalogue for the full range",
      "CAD library for specifiers",
      "Interactive finish explorer",
    ],
    results: [
      { value: "94+", label: "products in Zevolution's range", kind: "client" },
      { value: "5", label: "collections", kind: "client" },
    ],
    tags: ["B2B", "Catalogue", "CAD library"],
    headline: "94+ products across 5 collections",
    headlineKind: "client",
    featured: true,
    brand: { base: "#100e0b", glow: "#b8934f" },
    what: "architectural materials catalogue",
  }),
  make({
    slug: "indicolas",
    title: "IndiColas",
    client: "IndiColas",
    category: "D2C e-commerce · USA",
    type: "ecommerce",
    disciplines: ["development", "ecommerce"],
    country: "USA",
    year: 2026,
    url: "https://indicolas.com",
    summary: "A video-first storefront for a craft soda brand inspired by India's Goli Soda.",
    challenge:
      "Bring a nostalgic Indian street-soda brand to a US audience with a storefront that feels as playful as the product.",
    solution:
      "A video-led store with a flavour carousel for 12 flavours, creator testimonials and the 'Pop The Fizz' community to build brand energy.",
    highlights: [
      "12 flavours with an interactive carousel",
      "Video-first storefront",
      "Creator testimonials",
      "“Pop The Fizz” community",
    ],
    results: [{ value: "12", label: "IndiColas flavours", kind: "client" }],
    tags: ["D2C", "Video-first", "Craft soda"],
    headline: "12 flavours, one video-first storefront",
    headlineKind: "client",
    featured: true,
    brand: { base: "#2a0c08", glow: "#ff6a3d" },
    what: "craft soda store",
  }),
  make({
    slug: "veloura-jewels",
    title: "Veloura Jewels",
    client: "Veloura Jewels",
    category: "Jewellery e-commerce",
    type: "ecommerce",
    disciplines: ["development", "ecommerce"],
    country: "India",
    year: 2026,
    url: "https://velourajewels.in",
    summary: "A refined online store for BIS-hallmarked sterling silver and lab-grown gemstone jewellery.",
    challenge:
      "Premium jewellery needs trust and desire at the same time; shoppers must feel the quality before they can touch it.",
    solution:
      "A clean, image-led Shopify store that foregrounds hallmarking and craftsmanship, with a smooth path from discovery to checkout.",
    highlights: ["BIS-hallmarked sterling silver", "Lab-grown gemstones", "Image-led Shopify storefront"],
    results: [{ value: "+55%", label: "online sales in Q1", kind: "result" }],
    tags: ["Shopify", "Jewellery", "D2C"],
    headline: "+55% online sales in Q1",
    headlineKind: "result",
    featured: true,
    brand: { base: "#2a0f16", glow: "#d98ca0" },
    what: "jewellery store",
  }),
  make({
    slug: "staylia-dxb",
    title: "Staylia DXB",
    client: "Staylia DXB",
    category: "Short-term rental management · Dubai",
    type: "business",
    disciplines: ["development"],
    country: "UAE",
    year: 2026,
    url: "https://stayliadxb.com",
    summary: "A property-owner-focused website for a Dubai short-term rental management company.",
    challenge:
      "Win the trust of property investors by showing performance transparently and making the owner experience tangible.",
    solution:
      "A confident site with clear 85%+ occupancy messaging and investor dashboards that show owners what they get.",
    highlights: ["85%+ occupancy messaging", "Investor dashboards"],
    tags: ["Dubai", "Property", "Investors"],
    headline: "85%+ occupancy, investor dashboards",
    headlineKind: "client",
    featured: true,
    brand: { base: "#0d1a2b", glow: "#d9b98a" },
    what: "Dubai holiday-rental website",
  }),
  make({
    slug: "zeqon",
    title: "Zeqon",
    client: "Zeqon",
    category: "SaaS website",
    type: "saas",
    disciplines: ["development"],
    country: "India",
    year: 2026,
    url: "https://zeqon.co",
    summary: "A motion-rich marketing site that turned attention into pipeline.",
    challenge: "Stand out in a crowded SaaS category and convert more visitors into qualified leads.",
    solution: "A motion-rich build with sharp messaging and clear conversion paths.",
    highlights: ["Motion-rich interface", "Conversion-led structure"],
    tags: ["SaaS", "Motion", "Lead gen"],
    headline: "Motion-rich SaaS marketing site",
    featured: false,
    brand: { base: "#15110c", glow: "#e0b45a" },
    what: "SaaS website",
  }),
  make({
    slug: "go-everywhere-trips",
    title: "Go Everywhere Trips",
    client: "Go Everywhere Trips",
    category: "Travel · Dehradun",
    type: "business",
    disciplines: ["development"],
    country: "India",
    year: 2025,
    url: "https://goeverywheretrips.com",
    summary: "A travel website for treks, group tours and yatras from Dehradun.",
    challenge: "Present many trips and departures clearly while encouraging enquiries.",
    solution: "A clean itinerary-led site organised by trip type.",
    highlights: ["Treks", "Group tours", "Yatras"],
    tags: ["Travel", "Tours"],
    headline: "Treks, group tours and yatras",
    featured: false,
    brand: { base: "#08222a", glow: "#2bb3c0" },
    what: "travel tours website",
  }),
  make({
    slug: "quick-solutions",
    title: "Quick Solutions",
    client: "Quick Solutions",
    category: "IT infrastructure · Ahmedabad",
    type: "business",
    disciplines: ["development"],
    country: "India",
    year: 2025,
    url: "https://quick-solutions.in",
    summary: "A corporate website for an IT infrastructure company with 500+ engineers.",
    challenge: "Communicate scale and reliability to enterprise buyers.",
    solution: "A structured corporate site that leads with capability and credibility.",
    highlights: ["Capability-led corporate structure"],
    results: [{ value: "500+", label: "engineers at Quick Solutions", kind: "client" }],
    tags: ["IT", "Corporate"],
    headline: "Corporate site for a 500+ engineer company",
    featured: false,
    brand: { base: "#2a0b0d", glow: "#e53935" },
    what: "IT services website",
  }),
  make({
    slug: "shanta-samanta",
    title: "Shanta Samanta",
    client: "Shanta Samanta",
    category: "Artist portfolio",
    type: "business",
    disciplines: ["development"],
    country: "India",
    year: 2025,
    url: "https://shantasamanta.com",
    summary: "A quiet, image-first portfolio for a sculptor.",
    challenge: "Let the work speak, with nothing in the way.",
    solution: "A minimal gallery-style site that gives sculptures room to breathe.",
    highlights: ["Sculptor portfolio"],
    tags: ["Portfolio", "Art"],
    headline: "A sculptor's portfolio",
    featured: false,
    brand: { base: "#2a2520", glow: "#c9b8a0" },
    what: "sculptor portfolio",
    screenshots: false,
  }),
  make({
    slug: "glowrithm-media",
    title: "Glowrithm Media",
    client: "Glowrithm Media",
    category: "Social media agency · Gwalior",
    type: "business",
    disciplines: ["development"],
    country: "India",
    year: 2025,
    url: "https://glowrithmmedia.com",
    summary: "A bright, modern website for a social media agency.",
    challenge: "Show creative range and convert enquiries.",
    solution: "A bold agency website with clear services and contact paths.",
    highlights: ["Agency website"],
    tags: ["Agency", "Social media"],
    headline: "Agency website",
    featured: false,
    brand: { base: "#1a0a0a", glow: "#ff4d4d" },
    what: "social media agency website",
  }),
  make({
    slug: "jaldiride-connect",
    title: "JaldiRide Connect",
    client: "JaldiRide Connect",
    category: "Local transport landing page",
    type: "landing",
    disciplines: ["development"],
    country: "India",
    year: 2026,
    summary: "A focused landing page for a local transport service.",
    challenge: "Turn local search traffic into bookings.",
    solution: "A fast, single-purpose landing page with a clear call to action.",
    highlights: ["Single-purpose page with one clear call to action"],
    results: [
      { value: "50+", label: "cities JaldiRide serves", kind: "client" },
      { value: "10K+", label: "monthly visits", kind: "client" },
    ],
    tags: ["Landing page", "Transport"],
    headline: "50+ cities, 10K+ monthly visits",
    headlineKind: "client",
    featured: false,
    brand: { base: "#1c1600", glow: "#ffd400" },
    what: "transport landing page",
    screenshots: false,
  }),
  make({
    slug: "landing-page-collection",
    title: "Landing page collection",
    client: "Various",
    category: "Landing pages",
    type: "landing",
    disciplines: ["development"],
    country: "India",
    year: 2026,
    summary: "Conversion-focused landing pages for MindMint Media, SkillOwl, FolkLane, Pawan Hardu and Krishi Global Industries.",
    challenge: "Each brand needed a single, sharp page that explains the offer and drives action.",
    solution: "Fast, focused pages with clear messaging and one primary call to action.",
    highlights: ["MindMint Media", "SkillOwl", "FolkLane", "Pawan Hardu", "Krishi Global Industries"],
    tags: ["Landing pages"],
    headline: "Five focused landing pages",
    featured: false,
    brand: { base: "#12132e", glow: "#8f9cff" },
    what: "landing pages",
    screenshots: false,
  }),
];

export const featured = projects.filter((p) => p.featured);
export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
export const nextProjectOf = (slug: string) => {
  const i = featured.findIndex((p) => p.slug === slug);
  if (i === -1) return featured[0];
  return featured[(i + 1) % featured.length];
};
