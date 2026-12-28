// Where we deliver and what it costs. Products, prices and weights come from
// Stripe (see lib/stripe.ts). Prices are in cents (EUR, VAT included).

/** Most pieces of one product per order. */
export const maxQuantity = 10;

// To deliver to another country: add it here and give it rates below.
export const countries = {
  AT: "Österreich",
  DE: "Deutschland",
} as const;

export type Country = keyof typeof countries;

export interface DeliveryRate {
  country: Country;
  /** Up to and including this packed weight, in grams. */
  maxWeight: number;
  /** Shown to the customer. Rates with the same name are tiers of one option. */
  option: string;
  price: number;
}

// ⚠️ PLACEHOLDER: these rates are invented. Replace them, then set this to
// false to remove the notice on the site.
export const isPlaceholderData = true;

// At most 5 options per country (Stripe's limit).
export const deliveryRates: readonly DeliveryRate[] = [
  { country: "AT", maxWeight: 2000, option: "Standardversand", price: 590 },
  { country: "AT", maxWeight: 5000, option: "Standardversand", price: 790 },
  { country: "AT", maxWeight: 10000, option: "Standardversand", price: 990 },
  { country: "AT", maxWeight: 2000, option: "Expressversand", price: 1290 },
  { country: "AT", maxWeight: 5000, option: "Expressversand", price: 1590 },
  { country: "DE", maxWeight: 2000, option: "Standardversand", price: 1190 },
  { country: "DE", maxWeight: 5000, option: "Standardversand", price: 1590 },
  { country: "DE", maxWeight: 10000, option: "Standardversand", price: 1990 },
];
