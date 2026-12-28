// Everything the shop sells and what delivery costs. The product cards, the
// cart and the checkout endpoint all read from this file.
//
// Prices are in cents (EUR, VAT included). Weights are in grams, packed.

// ⚠️ PLACEHOLDER: all prices, weights and delivery rates below are invented.
// Replace them, then set this to false to remove the notice on the site.
export const isPlaceholderData = true;

export interface Product {
  /** Stays the same forever: saved carts refer to it. */
  id: string;
  name: string;
  price: number;
  weight: number;
  description: string;
  /** File name in src/assets/photos/ */
  image: string;
  alt: string;
  soldOut?: boolean;
}

export const products: readonly Product[] = [
  {
    id: "honig",
    name: "Honig",
    price: 1200, // PLACEHOLDER
    weight: 750, // PLACEHOLDER
    description: "Naturreiner Blütenhonig aus unserer Umgebung, ohne Zusätze.",
    image: "produkt-honig.jpg",
    alt: "Glas mit goldenem Honig und Honiglöffel auf einem Holztisch",
  },
  {
    id: "propolis",
    name: "Propolis",
    price: 1500, // PLACEHOLDER
    weight: 100, // PLACEHOLDER
    description: "Das Kittharz der Bienen, sorgfältig von Hand gewonnen.",
    image: "produkt-propolis.jpg",
    alt: "Pipettenfläschchen mit Propolis-Tinktur neben Propolis-Stücken",
  },
  {
    id: "pollen",
    name: "Pollen",
    price: 1400, // PLACEHOLDER
    weight: 300, // PLACEHOLDER
    description: "Blütenpollen, gesammelt von unseren Bienen.",
    image: "produkt-pollen.jpg",
    alt: "Keramikschale mit bunten Blütenpollen",
  },
  {
    id: "lippenbalsam",
    name: "Lippenbalsam",
    price: 600, // PLACEHOLDER
    weight: 50, // PLACEHOLDER
    description: "Mit Bienenwachs aus der eigenen Imkerei.",
    image: "produkt-lippenbalsam.jpg",
    alt: "Dose Lippenbalsam neben Bienenwachs-Stücken",
  },
];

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
  /** Up to and including this packed weight. */
  maxWeight: number;
  /** Shown to the customer. Rates with the same name are tiers of one option. */
  option: string;
  price: number;
}

// PLACEHOLDER: invented rates. At most 5 options per country (Stripe's limit).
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
