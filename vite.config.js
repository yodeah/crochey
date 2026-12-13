import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  base: "./",
  resolve: { alias: { "react-native": "react-native-web" } },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      workbox: {
        globPatterns: ["**/*.{html,js,css,woff2,webp,svg,png}"],
        // Hungarian only needs the latin and latin-ext font subsets offline.
        globIgnores: ["**/*-{cyrillic,cyrillic-ext,vietnamese}-*"],
      },
      manifest: {
        name: "Hurok – Horgolóiskola",
        short_name: "Hurok",
        lang: "hu",
        start_url: "./",
        scope: "./",
        display: "standalone",
        theme_color: "#fffaf6",
        background_color: "#fffaf6",
        icons: [192, 512].map((size) => ({
          src: "icon" + size + ".png",
          sizes: size + "x" + size,
          type: "image/png",
        })),
      },
    }),
  ],
});
