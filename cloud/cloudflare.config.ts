import { defineConfig, defineWorker, bindings } from "cf/config";
import type { InferEnv, UnwrapConfig } from "cf/config";

const worker = defineWorker({
  name: "daxi-xhs-ops",
  compatibilityDate: "2026-12-06",
  compatibilityFlags: ["nodejs_compat"],
  entrypoint: "./src/index.ts",
  assets: {
    htmlHandling: "auto-trailing-slash",
    notFoundHandling: "single-page-application",
    runWorkerFirst: ["/api/*"],
  },
  observability: {
    enabled: true,
    logs: { enabled: true, headSamplingRate: 1 },
    traces: { enabled: true, headSamplingRate: 0.01 },
    issues: { enabled: true },
  },
  env: {
    DB: bindings.d1({ id: "6e9dec25-66d5-42a7-8389-7ce6a91d779b", name: "daxi-xhs-db" }),
    ASSETS: bindings.assets(),
    ADMIN_PASSWORD: bindings.secret(),
    AI_API_TOKEN: bindings.secret(),
    SESSION_SECRET: bindings.secret(),
  },
});

export type Env = InferEnv<UnwrapConfig<typeof worker>>;
export default defineConfig({ worker });
