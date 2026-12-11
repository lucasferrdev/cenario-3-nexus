import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Um único .env na raiz do projeto, compartilhado com o backend.
  envDir: "..",
  server: {
    port: 5173,
  },
});
