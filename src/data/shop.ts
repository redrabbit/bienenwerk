// Shop settings. Products, prices and weights come from Stripe (see README.md).
// Weights in grams, prices in cents (EUR, VAT included).

// The cards in "Unsere Produkte". A product belongs to the card whose name is
// in its Stripe metadata "category". The slug is the link: /#honig.
export const categories = [
  { slug: "honig", name: "Honig" },
  { slug: "propolis", name: "Propolis" },
  { slug: "pollen", name: "Pollen" },
  { slug: "lippenbalsam", name: "Lippenbalsam" },
] as const;

/** Box and padding, added once per order. */
export const boxWeight = 300;

// Steps from light to heavy. maxWeight is inclusive and counts the box.
// To deliver to another country, add it here.
export const countries = {
  AT: {
    name: "Österreich",
    steps: [
      { maxWeight: 2000, price: 590 },
      { maxWeight: 5000, price: 790 },
      { maxWeight: 10000, price: 990 },
    ],
  },
  DE: {
    name: "Deutschland",
    steps: [
      { maxWeight: 2000, price: 1190 },
      { maxWeight: 5000, price: 1590 },
      { maxWeight: 10000, price: 1990 },
    ],
  },
} as const;

/** Most pieces of one product per order. */
export const maxQuantity = 10;
