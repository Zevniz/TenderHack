import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  root: path.resolve(__dirname),
  server: {
    host: "127.0.0.1",
    port: Number(process.env.WEB_PORT ?? 5173)
  },
  preview: {
    host: "127.0.0.1",
    port: 4173
  }
});
