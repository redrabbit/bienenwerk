// Shop settings. Products, prices and weights come from Stripe (see README.md).
// Weights in grams, prices in cents (EUR, no VAT: Kleinunternehmerregelung).

// The cards in "Unsere Produkte". A product belongs to the card whose name is
// in its Stripe metadata "category". The slug is the link: /#honig.
export const categories = [
  { slug: "honig", name: "Honig" },
  { slug: "propolis", name: "Propolis" },
  { slug: "pollen", name: "Pollen" },
  { slug: "pflege", name: "Pflege" },
] as const;

// Delivery prices up to 4, 10, 20 and 30 kg. Based on the Post's "Paketmarke" (January 2027):
// up to 4 kg one PM 45, up to 10 kg one PM 70, above that several PM 70.
export const maxWeights = [4000, 10000, 20000, 30000];
export const zones = {
  AT: { name: "Österreich", prices: [590, 890, 1790, 2590], countries: ["AT"] },
  DE: { name: "Deutschland", prices: [1390, 2090, 3990, 5990], countries: ["DE"] },
  EU: {
    name: "Andere EU-Länder",
    prices: [1790, 2490, 4790, 7190],
    countries: [
      "BE", "BG", "CY", "CZ", "DK", "EE", "ES", "FI", "FR", "GR", "HR", "HU", "IE",
      "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK",
    ],
  },
} as const;

/** Most pieces of one product per order. */
export const maxQuantity = 10;
