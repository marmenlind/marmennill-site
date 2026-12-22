import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "marmennill-site",
    compatibilityDate: "2026-12-23",
    assets: {
      htmlHandling: "auto-trailing-slash",
    },
    domains: ["marmennill.com"],
  },
});
