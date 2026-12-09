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
    // Atenção: o VitePWA NÃO gera o sw.js aqui (bug com o build em dois
    // ambientes do TanStack Start — ver scripts/generate-sw.mjs). Ele só
    // emite o manifest e o registerSW.js; o sw.js é gerado no pós-build
    // pelo script acima, via `npm run build`.
    VitePWA({
      injectRegister: "auto",
      strategies: "generateSW",
      filename: "sw.js",
      includeAssets: [
        "apple-touch-icon.png",
        "maskable-icon-192.png",
        "maskable-icon-512.png",
        "favicon.ico",
      ],
      manifest: {
        name: "Niver",
        short_name: "Niver",
        description: "Organização de festas infantis",
        start_url: "/auth",
        scope: "/",
        display: "standalone",
        orientation: "portrait",
        background_color: "#ffffff",
        theme_color: "#9b6df0",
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
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        navigateFallback: null,
        globPatterns: [
          "**/*.{js,css,html,ico,png,svg,woff,woff2}",
        ],
      },
      devOptions: {
        enabled: false,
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