// Products live in Stripe. The build loads them all, the checkout endpoint
// reloads the ones in the cart. Server only: never import this in a page script.
import Stripe from "stripe";
import type { Item } from "./shop";

export interface Product extends Item {
  priceId: string;
  description: string;
  image?: string;
}

export const createStripe = (key: string) => new Stripe(key);

/** Turns a Stripe product (with default_price expanded) into ours, or lists what is wrong. */
export function readProduct(product: Stripe.Product): Product | { problems: string[] } {
  const problems: string[] = [];

  const price = typeof product.default_price === "object" ? product.default_price : null;
  const amount = price?.unit_amount;
  if (!price || !price.active) problems.push("has no active default price");
  else if (price.currency !== "eur") problems.push("default price is not in EUR");
  else if (price.type !== "one_time") problems.push("default price is recurring, not one-time");
  else if (!amount) problems.push("default price has no fixed amount");

  const weight = product.metadata.weight_g?.trim();
  if (!weight) problems.push("metadata weight_g is missing");
  else if (!/^[1-9]\d*$/.test(weight)) {
    problems.push(`metadata weight_g must be whole grams, e.g. 750 (it is "${weight}")`);
  }

  if (problems.length > 0 || !price || !amount) return { problems };
  return {
    id: product.id,
    name: product.name,
    price: amount,
    priceId: price.id,
    weight: Number(weight),
    description: product.description ?? "",
    image: product.images[0],
  };
}

/** All active products, oldest first. Throws if one of them can't be sold. */
export async function loadProducts(key: string): Promise<Product[]> {
  const found = await createStripe(key)
    .products.list({ active: true, limit: 100, expand: ["data.default_price"] })
    .autoPagingToArray({ limit: 1000 });

  const products: Product[] = [];
  const errors: string[] = [];
  for (const item of found.sort((a, b) => a.created - b.created)) {
    const product = readProduct(item);
    if ("problems" in product) {
      errors.push(`- "${item.name}" (${item.id}): ${product.problems.join("; ")}`);
    } else {
      products.push(product);
    }
  }
  if (errors.length > 0) {
    throw new Error(
      `Some Stripe products are incomplete. Fix or archive them in Stripe:\n${errors.join("\n")}`,
    );
  }
  return products;
}
