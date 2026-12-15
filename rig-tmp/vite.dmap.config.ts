import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";
const dmapStub = {
  name: "rig-dmap-stub",
  enforce: "pre" as const,
  resolveId(id: string) {
    if (id.endsWith("travelGuard.server") || id.endsWith("travelGuard.server.ts"))
      return resolve(__dirname, "dmap-travelguard-stub.ts");
    if (id.endsWith("operatorAuth.server") || id.endsWith("operatorAuth.server.ts"))
      return resolve(__dirname, "dmap-operator-stub.ts");
    return null;
  },
};
export default defineConfig({
  root: resolve(__dirname),
  plugins: [dmapStub, tailwindcss(), react()],
  resolve: { alias: { "@": resolve(__dirname, "../src") } },
  build: { outDir: "/tmp/dmap-rig", emptyOutDir: true, rollupOptions: { input: resolve(__dirname, "dmap.html") } },
});
