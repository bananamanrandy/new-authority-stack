export const categories = [
  {
    slug: "factoring",
    name: "Factoring",
    description:
      "What freight factoring companies publish about fees, advances, and contracts for a new authority.",
  },
  {
    slug: "fuel-cards",
    name: "Fuel Cards",
    description:
      "Fuel card terms a new carrier is asked to sign. No guide is filed in this category yet.",
  },
  {
    slug: "elds",
    name: "ELDs",
    description:
      "Electronic logging devices and the records they replace. No guide is filed in this category yet.",
  },
  {
    slug: "insurance",
    name: "Insurance",
    description:
      "Liability filings and policy terms a new motor carrier has to sort out. The setup checklist covers the FMCSA filing minimums.",
  },
  {
    slug: "compliance",
    name: "Compliance & Setup",
    description:
      "USDOT and MC registration, process agents, UCR, and the drug and alcohol Clearinghouse.",
  },
] as const;

export type CategorySlug = (typeof categories)[number]["slug"];

export function categoryBySlug(slug: string) {
  return categories.find((category) => category.slug === slug);
}
