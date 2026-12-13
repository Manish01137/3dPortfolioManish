// Price estimator on /services. Edit any number here; the estimator and its WhatsApp message update automatically.
// All prices in ₹. These are starting estimates, not quotes.

export const estimator = {
  /** Base price by site size. */
  pages: [
    { id: "5", label: "Up to 5 pages", price: 15000 },
    { id: "10", label: "Up to 10 pages", price: 25000 },
    { id: "15", label: "15+ pages", price: 40000 },
  ],
  /** Anything with e-commerce or a web app starts at least here, whatever the page count. */
  ecommerceMinimum: 40000,
  /** Optional extras (one-off). The add-on prices below are placeholders: set your own. */
  addons: [
    { id: "ecommerce", label: "E-commerce store", price: 0, note: "starts the build at ₹40,000" },
    { id: "admin", label: "Admin panel or blog", price: 5000 },
    { id: "payments", label: "Online payments", price: 5000 },
    { id: "logo", label: "Logo design", price: 4000 },
  ],
  /** Monthly care plan, shown as a separate recurring line. */
  carePlan: { id: "care", label: "Care plan (updates, backups, small changes)", monthly: 3000 },
} as const;

export type EstimateInput = { pages: string; addons: string[]; care: boolean };

export function estimate({ pages, addons, care }: EstimateInput) {
  const base = estimator.pages.find((p) => p.id === pages)?.price ?? estimator.pages[0].price;
  const extras = estimator.addons.filter((a) => addons.includes(a.id)).reduce((sum, a) => sum + a.price, 0);
  const floor = addons.includes("ecommerce") ? estimator.ecommerceMinimum : 0;
  return { oneOff: Math.max(base, floor) + extras, monthly: care ? estimator.carePlan.monthly : 0 };
}

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
