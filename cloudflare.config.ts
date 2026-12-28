import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "bienenwerk",
    compatibilityDate: "2026-12-17",
    env: {
      // Only declared here. The value lives in the Cloudflare dashboard
      // (and in .dev.vars for local development).
      STRIPE_SECRET_KEY: bindings.secret(),
    },
  },
});
