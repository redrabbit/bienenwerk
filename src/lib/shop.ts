// Cart rules and sums, used by the cart page and by the checkout endpoint.
import {
  countries,
  deliveryRates,
  maxQuantity,
  products,
  type Country,
  type DeliveryRate,
  type Product,
} from "../data/shop";

/** { productId: quantity } */
export type Cart = Record<string, number>;

export interface CartLine {
  product: Product;
  quantity: number;
}

const euro = new Intl.NumberFormat("de-AT", { style: "currency", currency: "EUR" });
export const formatPrice = (cents: number) => euro.format(cents / 100);

export const findProduct = (id: string) => products.find((product) => product.id === id);

export const isCountry = (value: unknown): value is Country =>
  typeof value === "string" && Object.hasOwn(countries, value);

export const isQuantity = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) >= 1 && (value as number) <= maxQuantity;

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Drops whatever isn't a known product with a valid quantity. */
export const cleanCart = (value: unknown): Cart =>
  isRecord(value)
    ? Object.fromEntries(
        Object.entries(value).filter(
          (entry): entry is [string, number] =>
            findProduct(entry[0]) !== undefined && isQuantity(entry[1]),
        ),
      )
    : {};

export const cartLines = (cart: Cart): CartLine[] =>
  products.flatMap((product) => {
    const quantity = cart[product.id];
    return quantity ? [{ product, quantity }] : [];
  });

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
