// Cart rules and sums, used by the cart page and by the checkout endpoint.
import { countries, deliveryRates, maxQuantity, type Country, type DeliveryRate } from "../data/shop";

/** { productId: quantity } */
export type Cart = Record<string, number>;

/** What the sums need to know about a product. */
export interface Item {
  id: string;
  name: string;
  /** Cents */
  price: number;
  /** Grams, packed */
  weight: number;
}

export interface CartLine<T extends Item = Item> {
  product: T;
  quantity: number;
}

const euro = new Intl.NumberFormat("de-AT", { style: "currency", currency: "EUR" });
export const formatPrice = (cents: number) => euro.format(cents / 100);

export const isCountry = (value: unknown): value is Country =>
  typeof value === "string" && Object.hasOwn(countries, value);

export const isQuantity = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) >= 1 && (value as number) <= maxQuantity;

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Drops entries without a valid quantity. */
export const cleanCart = (value: unknown): Cart =>
  isRecord(value)
    ? Object.fromEntries(
        Object.entries(value).filter((entry): entry is [string, number] => isQuantity(entry[1])),
      )
    : {};

export const totalPrice = (lines: CartLine[]) =>
  lines.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);

export const totalWeight = (lines: CartLine[]) =>
  lines.reduce((sum, { product, quantity }) => sum + product.weight * quantity, 0);

/** The matching tier of every delivery option, cheapest first. Empty if too heavy. */
export function deliveryOptions(country: Country, weight: number): DeliveryRate[] {
  const tiers = new Map<string, DeliveryRate>();
  for (const rate of deliveryRates) {
    if (rate.country !== country || rate.maxWeight < weight) continue;
    const best = tiers.get(rate.option);
    if (!best || rate.maxWeight < best.maxWeight) tiers.set(rate.option, rate);
  }
  return [...tiers.values()].sort((a, b) => a.price - b.price);
}
