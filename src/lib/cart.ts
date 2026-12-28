// The cart and the loaded products in the browser. The checkout only uses calculateTotals.
import { persistentAtom, persistentJSON } from "@nanostores/persistent";
import { atom } from "nanostores";
import { boxWeight, countries, maxQuantity } from "../data/shop";
import type { Product } from "./stripe";

/** A country, or "pickup" for collecting the order at the farm. */
export type Destination = keyof typeof countries | "pickup";

// Kept in localStorage.
export const $cart = persistentJSON<Record<string, number>>("bienenwerk:cart", {}); // { productId: quantity }
export const $destination = persistentAtom<Destination>("bienenwerk:destination", "AT");
/** Message above the cart. Stays until the customer has seen it. */
export const $notice = persistentAtom<string>("bienenwerk:notice", "");

export const $products = atom<{ status: "loading" | "error" | "ready"; products: Product[] }>({
  status: "loading",
  products: [],
});

const euro = new Intl.NumberFormat("de-AT", { style: "currency", currency: "EUR" });
export const formatPrice = (cents: number) => euro.format(cents / 100);

export const setQuantity = (id: string, quantity: number) => $cart.set({ ...$cart.get(), [id]: quantity });

export const addToCart = (id: string) => setQuantity(id, Math.min(($cart.get()[id] ?? 0) + 1, maxQuantity));

export function removeFromCart(id: string) {
  const { [id]: _, ...rest } = $cart.get();
  $cart.set(rest);
}

export async function loadProducts() {
  try {
    const response = await fetch("/api/products");
    setProducts(await response.json());
  } catch {
    $products.set({ status: "error", products: [] });
  }
}

/** Shows these products and takes the ones that no longer exist out of the cart. */
export function setProducts(products: Product[]) {
  $products.set({ status: "ready", products });
  for (const id of Object.keys($cart.get())) {
    if (products.some((product) => product.id === id)) continue;
    removeFromCart(id);
    $notice.set("Ein Produkt ist nicht mehr erhältlich und wurde aus dem Warenkorb entfernt.");
  }
}

/** Used by the cart and the checkout. Shipping and total are null if the parcel is too heavy. */
export function calculateTotals(
  destination: Destination,
  lines: { price: number; weight: number; quantity: number }[],
) {
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const weight = lines.reduce((sum, line) => sum + line.weight * line.quantity, boxWeight);
  const shipping =
    destination === "pickup"
      ? 0
      : (countries[destination].steps.find((step) => weight <= step.maxWeight)?.price ?? null);
  return { subtotal, shipping, total: shipping === null ? null : subtotal + shipping };
}
