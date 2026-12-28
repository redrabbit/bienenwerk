// Turns a cart into a Stripe Checkout page. The browser only sends product IDs,
// quantities and a country; names, prices and weights come from data/shop.ts.
import type { APIRoute } from "astro";
import { STRIPE_SECRET_KEY } from "astro:env/server";
import Stripe from "stripe";
import { countries, maxQuantity, type Country } from "../../data/shop";
import {
  deliveryOptions,
  findProduct,
  isCountry,
  isQuantity,
  isRecord,
  totalWeight,
  type CartLine,
} from "../../lib/shop";

export const prerender = false;

const fail = (status: number, error: string) => Response.json({ error }, { status });

/** Returns the validated order, or a message saying what is wrong with it. */
function readOrder(body: unknown): { lines: CartLine[]; country: Country } | string {
  if (!isRecord(body) || !isRecord(body.items)) return "Ungültige Anfrage.";
  if (!isCountry(body.country)) {
    return `Wir liefern derzeit nur nach: ${Object.values(countries).join(", ")}.`;
  }

  const items = Object.entries(body.items);
  if (items.length === 0) return "Der Warenkorb ist leer.";

  const lines: CartLine[] = [];
  for (const [id, quantity] of items) {
    const product = findProduct(id);
    if (!product) return "Ein Produkt im Warenkorb gibt es nicht mehr.";
    if (product.soldOut) return `${product.name} ist leider ausverkauft.`;
    if (!isQuantity(quantity)) {
      return `${product.name}: Die Menge muss eine ganze Zahl von 1 bis ${maxQuantity} sein.`;
    }
    lines.push({ product, quantity });
  }
  return { lines, country: body.country };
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

  const { lines, country } = order;
  const options = deliveryOptions(country, totalWeight(lines));
  if (options.length === 0) {
    return fail(400, "Die Bestellung ist zu schwer für den Versand. Bitte verringern Sie die Menge.");
  }

  if (!STRIPE_SECRET_KEY) {
    console.error("STRIPE_SECRET_KEY is not set");
    return fail(500, "Die Kasse ist gerade nicht verfügbar. Bitte versuchen Sie es später noch einmal.");
  }

  const { origin } = new URL(request.url);
  try {
    const session = await new Stripe(STRIPE_SECRET_KEY).checkout.sessions.create({
      mode: "payment",
      locale: "de",
      line_items: lines.map(({ product, quantity }) => ({
        quantity,
        price_data: {
          currency: "eur",
          unit_amount: product.price,
          product_data: { name: product.name, description: product.description },
        },
      })),
      shipping_address_collection: { allowed_countries: [country] },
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
    console.error("Stripe checkout failed:", error instanceof Error ? error.message : error);
    return fail(502, "Die Kasse ist gerade nicht erreichbar. Bitte versuchen Sie es später noch einmal.");
  }
};
