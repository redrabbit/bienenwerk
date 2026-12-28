// The products for the page, straight from Stripe, cached for five minutes. Uses
// Cloudflare's Cache API, not the `cache` setting: with that, every image would count
// towards the free plan's daily limit. It only works on the own domain, not on workers.dev.
import type { APIRoute } from "astro";
import { loadProducts } from "../../lib/stripe";

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  // `npm run dev` always shows the current products.
  if (import.meta.env.DEV) return Response.json(await loadProducts());

  const { default: cache } = caches as unknown as { default: Cache };
  const cached = await cache.match(request.url);
  if (cached) return cached;

  // s-maxage is for Cloudflare only, so the browser's cache doesn't add to the five minutes.
  const response = Response.json(await loadProducts(), { headers: { "Cache-Control": "s-maxage=300" } });
  await cache.put(request.url, response.clone());
  return response;
};
