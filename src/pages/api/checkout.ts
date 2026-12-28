// Turns a cart into a Stripe Checkout page. The browser only sends product IDs,
// quantities and a country; names, prices and weights are read from Stripe.
import type { APIRoute } from "astro";
import { STRIPE_SECRET_KEY } from "astro:env/server";
import Stripe from "stripe";
import { countries, maxQuantity, type Country } from "../../data/shop";
import {
  deliveryOptions,
  isCountry,
  isQuantity,
  isRecord,
  totalWeight,
  type Cart,
  type CartLine,
} from "../../lib/shop";
import { createStripe, readProduct, type Product } from "../../lib/stripe";

export const prerender = false;

/** Different products per order. Each one is a request to Stripe (Cloudflare's free plan allows 50). */
const maxProducts = 30;

const fail = (status: number, error: string, details = {}) =>
  Response.json({ error, ...details }, { status });

/** Returns the checked order, or a message saying what is wrong with it. */
function readOrder(body: unknown): { items: Cart; country: Country } | string {
  if (!isRecord(body) || !isRecord(body.items)) return "Ungültige Anfrage.";
  if (!isCountry(body.country)) {
    return `Wir liefern derzeit nur nach: ${Object.values(countries).join(", ")}.`;
  }

  const items = Object.entries(body.items);
  if (items.length === 0) return "Der Warenkorb ist leer.";
  if (items.length > maxProducts) {
    return `Bitte bestellen Sie höchstens ${maxProducts} verschiedene Produkte auf einmal.`;
  }
  if (!items.every(([, quantity]) => isQuantity(quantity))) {
    return `Die Menge muss eine ganze Zahl von 1 bis ${maxQuantity} sein.`;
  }
  return { items: body.items as Cart, country: body.country };
}

/** The product as it is in Stripe right now, or null if it is archived or gone. */
async function findProduct(stripe: Stripe, id: string): Promise<Product | null> {
  if (!/^[\w-]+$/.test(id)) return null;
  let found: Stripe.Product;
  try {
    found = await stripe.products.retrieve(id, { expand: ["default_price"] });
  } catch (error) {
    if (error instanceof Stripe.errors.StripeError && error.code === "resource_missing") return null;
    throw error;
  }
  if (!found.active) return null;

  const product = readProduct(found);
  if ("problems" in product) throw new Error(`${found.name} (${id}): ${product.problems.join("; ")}`);
  return product;
}

export const POST: APIRoute = async ({ request }) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "Ungültige Anfrage.");
  }

  const order = readOrder(body);
  if (typeof order === "string") return fail(400, order);

  if (!STRIPE_SECRET_KEY) {
    console.error("STRIPE_SECRET_KEY is not set");
    return fail(500, "Die Kasse ist gerade nicht verfügbar. Bitte versuchen Sie es später noch einmal.");
  }

  const stripe = createStripe(STRIPE_SECRET_KEY);
  const { origin } = new URL(request.url);
  try {
    const items = Object.entries(order.items);
    const products = await Promise.all(items.map(([id]) => findProduct(stripe, id)));
    const lines = items.flatMap(([, quantity], i): CartLine<Product>[] => {
      const product = products[i];
      return product ? [{ product, quantity }] : [];
    });
    const removed = items.filter((_, i) => !products[i]).map(([id]) => id);
    // The cart page takes these out of the cart and tells the customer.
    if (removed.length > 0) {
      return fail(400, "Ein Produkt im Warenkorb ist nicht mehr erhältlich.", { removed });
    }

    const options = deliveryOptions(order.country, totalWeight(lines));
    if (options.length === 0) {
      return fail(400, "Die Bestellung ist zu schwer für den Versand. Bitte verringern Sie die Menge.");
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      locale: "de",
      line_items: lines.map(({ product, quantity }) => ({ price: product.priceId, quantity })),
      shipping_address_collection: { allowed_countries: [order.country] },
      shipping_options: options.map(({ option, price }) => ({
        shipping_rate_data: {
          type: "fixed_amount",
          display_name: option,
          fixed_amount: { amount: price, currency: "eur" },
        },
      })),
      // Needs a terms of service URL in the Stripe dashboard.
      consent_collection: { terms_of_service: "required" },
      automatic_tax: { enabled: false },
      invoice_creation: { enabled: false },
      // Makes orders recognisable in the dashboard's payment list.
      payment_intent_data: {
        description: lines.map(({ product, quantity }) => `${quantity}× ${product.name}`).join(", "),
      },
      success_url: `${origin}/thanks?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cart`,
    });
    return Response.json({ url: session.url });
  } catch (error) {
    console.error("Checkout failed:", error instanceof Error ? error.message : error);
    return fail(502, "Die Kasse ist gerade nicht erreichbar. Bitte versuchen Sie es später noch einmal.");
  }
};
