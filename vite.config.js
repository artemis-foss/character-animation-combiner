import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages serves this app from /character-animation-combiner/.
// Override with `BASE_PATH=/ pnpm build` for a root-hosted deploy.
const base = process.env.BASE_PATH ?? "/character-animation-combiner/";

export default defineConfig({
  base,
  plugins: [react()],
  build: {
    // The bundled default model is ~30 MB; never try to inline it.
    assetsInlineLimit: 4096,
    // three.js alone is ~750 kB minified and is already isolated in its
    // own chunk, so the default 500 kB warning is pure noise here.
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // three.js is the heaviest dependency and changes far less often
        // than app code, so give it its own long-lived chunk.
        manualChunks(id) {
          if (id.includes("node_modules/three/")) return "three";
        },
      },
    },
  },
});
