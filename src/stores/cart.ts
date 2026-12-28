// The cart lives in the visitor's browser (localStorage) and syncs across tabs.
import { persistentAtom } from "@nanostores/persistent";
import type { Country } from "../data/shop";
import { cleanCart, isCountry, isQuantity, type Cart } from "../lib/shop";

export const $cart = persistentAtom<Cart>("bienenwerk:cart", {}, {
  encode: JSON.stringify,
  decode: (value) => {
    try {
      return cleanCart(JSON.parse(value));
    } catch {
      return {};
    }
  },
});

export const $country = persistentAtom<Country>("bienenwerk:country", "AT", {
  encode: (value) => value,
  decode: (value) => (isCountry(value) ? value : "AT"),
});

export function setQuantity(id: string, quantity: number) {
  if (isQuantity(quantity)) $cart.set({ ...$cart.get(), [id]: quantity });
}

/** Returns false if the cart already holds the maximum. */
export function addToCart(id: string): boolean {
  const quantity = ($cart.get()[id] ?? 0) + 1;
  if (!isQuantity(quantity)) return false;
  setQuantity(id, quantity);
  return true;
}

export function removeFromCart(...ids: string[]) {
  $cart.set(Object.fromEntries(Object.entries($cart.get()).filter(([id]) => !ids.includes(id))));
}

export const clearCart = () => $cart.set({});
