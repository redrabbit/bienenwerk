// Turns a cart into a Stripe Checkout page. Products and prices are read fresh from Stripe.
// The total the browser sends only shows whether the customer has seen the current prices.
import type { APIRoute } from "astro";
import { countries, maxQuantity } from "../../data/shop";
import { calculateTotals, type Destination } from "../../lib/cart";
import { loadProducts, stripe } from "../../lib/stripe";

export const prerender = false;

const badRequest = (error: string) => Response.json({ error }, { status: 400 });

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => null);
  const items = Object.entries<number>(body?.items ?? {});
  const destination: Destination = body?.destination;

  if (destination !== "pickup" && !Object.hasOwn(countries, destination)) {
    const names = Object.values(countries).map(({ name }) => name);
    return badRequest(`Wir liefern derzeit nur nach: ${names.join(", ")}.`);
  }
  if (items.length === 0) return badRequest("Ihr Warenkorb ist leer.");
  if (!items.every(([, quantity]) => Number.isInteger(quantity) && quantity >= 1 && quantity <= maxQuantity)) {
    return badRequest(`Die Menge muss eine ganze Zahl von 1 bis ${maxQuantity} sein.`);
  }

  // Archived products are not in the list.
  const products = await loadProducts();
  const lines = items.flatMap(([id, quantity]) => {
    const product = products.find((product) => product.id === id);
    return product ? [{ ...product, quantity }] : [];
  });
  const { shipping, total } = calculateTotals(destination, lines);

  // The customer has to see changes before paying: the cart shows them and asks again.
  if (lines.length < items.length || total !== body.total) {
    const error =
      "Preise oder Verfügbarkeit haben sich geändert. Bitte prüfen Sie Ihren Warenkorb und gehen Sie dann noch einmal zur Kassa.";
    return Response.json({ error, products }, { status: 409 });
  }
  if (shipping === null) return badRequest("Die Bestellung ist zu schwer für ein Paket.");

  const { origin } = new URL(request.url);
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    locale: "de",
    line_items: lines.map(({ priceId, quantity }) => ({ price: priceId, quantity })),
    ...(destination !== "pickup" && {
      shipping_address_collection: { allowed_countries: [destination] },
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: `Versand ${countries[destination].name}`,
            fixed_amount: { amount: shipping, currency: "eur" },
          },
        },
      ],
    }),
    // Needs a terms of service URL in the Stripe dashboard.
    consent_collection: { terms_of_service: "required" },
    automatic_tax: { enabled: false },
    invoice_creation: { enabled: false },
    // Makes orders recognisable in the dashboard's payment list.
    payment_intent_data: {
      description:
        (destination === "pickup" ? "ABHOLUNG AM HOF: " : "") +
        lines.map(({ quantity, name }) => `${quantity}× ${name}`).join(", "),
    },
    success_url: `${origin}/thanks?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/#warenkorb`,
  });
  return Response.json({ url: session.url });
};
