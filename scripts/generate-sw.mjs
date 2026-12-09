// Gera o service worker do PWA depois do `vite build`.
//
// Por que este script existe: o vite-plugin-pwa NÃO gera o sw.js neste
// projeto. O TanStack Start faz o build em dois ambientes (client + ssr)
// e o plugin compartilha um único contexto entre eles; quando o
// `closeBundle` do ambiente client roda, `ctx.viteConfig` já é o da
// config SSR (`build.ssr: true`), então o plugin pula a geração do SW
// por completo (ver `closeBundle` em
// node_modules/vite-plugin-pwa/dist/index.js — `if (!ctx.viteConfig.build.ssr)`).
// O manifest e o registerSW.js são emitidos em `generateBundle` (sem esse
// bloqueio), por isso existem no dist — só o sw.js some.
//
// Este script roda o mesmo `generateSW` do Workbox direto sobre
// dist/client, com as mesmas opções do bloco `workbox:` do vite.config.ts.
// Sem `navigateFallback`: o app é SSR, as navegações são servidas pelo
// servidor — não há fallback offline para index.html.
import { generateSW } from "workbox-build";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(root, "dist/client");

const { count, size, warnings } = await generateSW({
  swDest: resolve(outDir, "sw.js"),
  globDirectory: outDir,
  globPatterns: ["**/*.{js,css,html,ico,png,svg,woff,woff2}"],
  cleanupOutdatedCaches: true,
  clientsClaim: true,
  skipWaiting: true,
});

for (const warning of warnings) {
  console.warn(`[generate-sw] ${warning}`);
}
console.log(
  `[generate-sw] sw.js gerado: ${count} arquivos em precache, ${(size / 1024).toFixed(1)} KiB`,
);
