import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const API_PREFIX = /^\/api/;
const apiUrl = process.env.API_URL ?? "http://127.0.0.1:3000";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: apiUrl,
        rewrite: (path) => path.replace(API_PREFIX, ""),
      },
    },
  },
});
