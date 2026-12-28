// @ts-check
import cloudflare from '@astrojs/cloudflare';
import { defineConfig, envField } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://bienenwerk.at',
  // Every page is static. Only src/pages/api/checkout.ts runs on the server.
  adapter: cloudflare({ imageService: 'compile' }),
  session: false,
  // Product photos uploaded to Stripe.
  image: { domains: ['files.stripe.com'] },
  // cart.html instead of cart/index.html, so /cart works without a redirect.
  build: { format: 'file' },
  // Keep spaces between words and links that sit on separate lines.
  compressHTML: true,
  env: {
    schema: {
      STRIPE_SECRET_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
