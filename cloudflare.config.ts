import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "bienenwerk",
    compatibilityDate: "2026-12-17",
    domains: ["bienenwerk.at"],
    // Keeps logs in the dashboard, e.g. why a product was skipped.
    observability: { logs: { enabled: true } },
    env: {
      // Only declared here. The value lives in the Cloudflare dashboard
      // (and in .dev.vars for local development).
      STRIPE_SECRET_KEY: bindings.secret(),
    },
  },
});
