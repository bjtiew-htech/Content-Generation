import { defineConfig } from "vite";
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig({
  server: {
    port: 5179,
    strictPort: true,
  },
  plugins: [
    cloudflare({
      persistState: { path: ".cloudflare/state" },
    }),
  ],
});
