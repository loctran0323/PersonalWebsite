import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { jsonLd, llmsTxt, noscriptHtml } from "./src/plaintext.ts";

/** Publishes content.ts as /llms.txt, JSON-LD and a <noscript> copy of the site. */
function plaintext(): Plugin {
  return {
    name: "plaintext",
    configureServer(server) {
      server.middlewares.use("/llms.txt", (_req, res) => {
        res.setHeader("Content-Type", "text/plain; charset=utf-8");
        res.end(llmsTxt());
      });
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "llms.txt", source: llmsTxt() });
    },
    transformIndexHtml: () => [
      {
        tag: "script",
        attrs: { type: "application/ld+json" },
        children: jsonLd(),
        injectTo: "head",
      },
      { tag: "noscript", children: noscriptHtml(), injectTo: "body" },
    ],
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), plaintext()],
  server: {
    // Downloads / iCloud folders often miss file-change events without polling
    watch: { usePolling: true, interval: 200 },
  },
});
