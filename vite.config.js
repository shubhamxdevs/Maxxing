import { guidePages } from "./scripts/style-pages.js";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  plugins: [react(), tailwind(), guidePages()],
  build: { assetsInlineLimit: 0 },
});
