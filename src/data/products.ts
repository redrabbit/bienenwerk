// The products from Stripe, in the order they were created.
import { getCollection } from "astro:content";

export const products = (await getCollection("products"))
  .map(({ data }) => data)
  .sort((a, b) => a.order - b.order);
