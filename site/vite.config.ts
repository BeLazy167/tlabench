import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { prerender } from "./prerender";

export default defineConfig({
  base: "./",
  plugins: [react(), prerender()],
});
