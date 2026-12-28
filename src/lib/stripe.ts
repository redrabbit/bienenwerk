// Reads products from Stripe and checks them. Server only.
import { STRIPE_SECRET_KEY } from "astro:env/server";
import Stripe from "stripe";
import { categories } from "../data/shop";

export const stripe = new Stripe(STRIPE_SECRET_KEY);

/** All active products, cheapest first. Skips the ones with missing or invalid data and logs why. */
export async function loadProducts() {
  const { data } = await stripe.products.list({ active: true, limit: 100, expand: ["data.default_price"] });
  return data
    .map(readProduct)
    .filter((product) => product !== null)
    .sort((a, b) => a.price - b.price);
}

/** One size of a product, as the page and the checkout use it. */
export type Product = NonNullable<ReturnType<typeof readProduct>>;

function readProduct(item: Stripe.Product) {
  const metadata = (key: string) => item.metadata[key]?.trim();
  const category = categories.find(({ name }) => name === metadata("category"));
  const product = metadata("product");
  const weight = Number(metadata("shipping_weight"));
  const price = item.default_price as Stripe.Price | null;

  const skip = (reason: string) => {
    console.warn(`Skipped Stripe product "${item.name}" (${item.id}): ${reason}`);
    return null;
  };
  if (!category) return skip("category matches no card");
  if (!product) return skip("product is missing");
  if (!Number.isInteger(weight) || weight <= 0) return skip("shipping_weight is not in whole grams");
  if (!price?.unit_amount || price.currency !== "eur" || price.type !== "one_time") {
    return skip("no one-time default price in EUR");
  }

  return {
    id: item.id,
    priceId: price.id,
    category: category.slug,
    product, // sizes with the same one share an entry in the panel
    variant: metadata("variant"),
    name: item.name, // with the size, e.g. "Blütenhonig 500 g"
    description: item.description ?? "",
    image: item.images[0],
    price: price.unit_amount,
    weight, // including the jar, without the box
  };
}
