import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import eslint from "vite-plugin-eslint";

// Libraries that change rarely get their own chunks, so a new release of the
// app's code doesn't make returning visitors download them again.
const VENDOR_CHUNKS = {
  react: /node_modules\/(react|react-dom|scheduler|react-router|react-router-dom|@remix-run)\//,
  supabase: /node_modules\/@supabase\//,
};

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), eslint()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          return Object.keys(VENDOR_CHUNKS).find((name) => VENDOR_CHUNKS[name].test(id));
        },
      },
    },
  },
});
