// Loads the products from Stripe on every build.
import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { loadProducts } from "./lib/stripe";

const products = defineCollection({
  loader: async () => {
    // From .dev.vars locally, from the build variables on Cloudflare.
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      throw new Error(
        "STRIPE_SECRET_KEY is not set, so the products can't be loaded from Stripe. See README.md, section Shop.",
      );
    }
    return (await loadProducts(key)).map((product, order) => ({ ...product, order }));
  },
  schema: z.object({
    id: z.string(),
    order: z.number(),
    name: z.string(),
    price: z.number(),
    priceId: z.string(),
    weight: z.number(),
    description: z.string(),
    image: z.string().optional(),
  }),
});

export const collections = { products };
