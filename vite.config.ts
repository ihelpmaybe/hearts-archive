import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";

// GitHub Pages project site: https://<user>.github.io/hearts-archive/
// CLI `--base` wins for asset URLs; VITE_BASE is the env fallback for local scripts.
const pagesBase = process.env.VITE_BASE || "/";

const pressDesc =
  "Heart’s Archive — on-chain newspaper for PulseChain. Local Press for wallets; text stories and PLS A1 bids at 0x…feed. Not financial advice.";
const pagesDesc =
  "Heart’s Archive — on-chain newspaper for PulseChain. Gallery peek (read + tip QR). Prefer Press/Studio ZIPs to publish or spend. Not financial advice.";

export default defineConfig(({ mode }) => {
  const isPages =
    mode === "gallery" ||
    (pagesBase !== "/" && pagesBase !== "./");

  return {
  base: pagesBase,
  plugins: [
    react(),
    {
      name: "hearts-archive-meta",
      transformIndexHtml(html) {
        const desc = isPages ? pagesDesc : pressDesc;
        return html
          .replace(
            /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
            `<meta name="description" content="${desc}" />`,
          )
          .replace(
            /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
            `<meta property="og:description" content="${desc}" />`,
          )
          .replace(
            /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
            `<meta name="twitter:description" content="${desc}" />`,
          );
      },
    },
  ],
  // Connect 10 pulls Node `events`; without this Vite externalizes it and build dies.
  resolve: {
    alias: {
      events: "events",
    },
  },
  optimizeDeps: {
    include: ["events"],
  },
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/viem")) return "viem";
          if (
            id.includes("node_modules/wagmi") ||
            id.includes("node_modules/@wagmi")
          ) {
            return "wagmi";
          }
        },
      },
    },
  },
  server: {
    port: 5177,
    strictPort: true,
    proxy: {
      "/pulse-api": {
        target: "https://api.scan.pulsechain.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/pulse-api/, "/api"),
      },
    },
  },
};
});
