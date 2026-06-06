import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    tailwindcss(),

    tsconfigPaths(),

    tanstackStart({
      server: {
        entry: "server",
      },
    }),

    react(),

    VitePWA({
      registerType: "autoUpdate",

      injectRegister: "auto",

      includeAssets: [
        "apple-touch-icon.png",
        "maskable-icon-192.png",
        "maskable-icon-512.png",
        "logo-niver.png",
      ],

      manifest: {
        name: "Niver",
        short_name: "Niver",
        description: "Organização de festas infantis",

        theme_color: "#9b6df0",
        background_color: "#ffffff",

        display: "standalone",
        orientation: "portrait",

        start_url: "/",

        icons: [
          {
            src: "/maskable-icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any maskable",
          },
          {
            src: "/maskable-icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },

      workbox: {
        globPatterns: [
          "**/*.{js,css,html,ico,png,svg,woff,woff2}",
        ],

        cleanupOutdatedCaches: true,

        clientsClaim: true,

        skipWaiting: true,
      },
    }),
  ],

  server: {
    port: 8080,
    host: true,
    strictPort: true,
  },

  resolve: {
    alias: {
      "@": "/src",
    },
  },
});