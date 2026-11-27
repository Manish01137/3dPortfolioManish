export interface Testimonial {
  name: string;
  role?: string; // e.g. "Founder"
  company: string;
  project: string; // slug in content/projects.ts → links to /work/[slug]
  quote: string;
  avatar?: string; // optional image path in /public; falls back to initials
  linkedin?: string; // optional profile URL
  approved: boolean; // ONLY approved testimonials render anywhere on the site
}

// Each quote was sent to the client to confirm or edit. Flip `approved` to true once they say yes.
// The home section appears automatically once at least 2 are approved; a case study shows its own as soon as it's approved.
export const testimonials: Testimonial[] = [
  {
    name: "Jayesh Uchadiya",
    role: "Founder",
    company: "Joinetra",
    project: "joinetra",
    quote:
      "We needed a CRM that actually fit how a travel agency works, not a generic tool. Manish understood our workflow quickly, built it step by step with us, and was always reachable when something needed changing.",
    approved: false,
  },
  {
    name: "Ameet",
    company: "Zevolution",
    project: "zevolution",
    quote:
      "Our catalogue and CAD library had a lot of products and files to organise. Manish structured it cleanly, kept us updated throughout, and delivered a site our B2B clients find easy to use.",
    approved: false,
  },
  {
    name: "Devang",
    company: "MershilTech",
    project: "mershiltech",
    quote:
      "Manish brought both design sense and solid engineering. He took our brief, came back with good ideas of his own, and delivered a site that represents us properly to clients worldwide.",
    approved: false,
  },
  {
    name: "Aniket",
    company: "IndiColas",
    project: "indicolas",
    quote:
      "I've worked with Manish for about a year now across multiple projects. He's reliable, fast, and genuinely cares about getting the details right. The video-first storefront came out exactly how we imagined it.",
    approved: false,
  },
  {
    name: "Arman",
    company: "Staylia DXB",
    project: "staylia-dxb",
    quote:
      "Manish built a clean, premium site for our Dubai property business. Communication was easy even across time zones, and he handled everything from design to launch.",
    approved: false,
  },
];

export const approvedTestimonials = testimonials.filter((t) => t.approved);
/** The home section needs at least two real quotes; otherwise it is not rendered at all. */
export const showTestimonialsSection = approvedTestimonials.length >= 2;
export const testimonialFor = (slug: string) => approvedTestimonials.find((t) => t.project === slug);
export const byline = (t: Testimonial) => [t.role, t.company].filter(Boolean).join(", ");
export const initialsOf = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
