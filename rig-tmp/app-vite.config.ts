import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";
const rainStub = {
  name: "rig-rain-stub",
  enforce: "pre" as const,
  resolveId(id: string) {
    if (id.endsWith("grid.server") || id.endsWith("grid.server.ts")) return resolve(__dirname, "grid-stub.ts");
    if (id.endsWith("cameras.server")) return resolve(__dirname, "cameras-stub.ts");
    if (id.endsWith("rainData.server")) return resolve(__dirname, "rain-stub.ts");
    if (id.endsWith("trustedDevices.server")) return resolve(__dirname, "trusted-stub.ts");
    if (id.endsWith("gateLog.server")) return resolve(__dirname, "gate-stub.ts");
    if (id.endsWith("snapshotStoplight.server")) return resolve(__dirname, "gate-stub.ts");
    if (id.endsWith("operatorAuth.server")) return resolve(__dirname, "operator-stub.ts");
    if (id.endsWith("dnaMark.server")) return resolve(__dirname, "dna-stub.ts");
    if (id.endsWith("sectorWatch.server")) return resolve(__dirname, "gate-stub.ts");
    if (id.endsWith("doorSecurity.server")) return resolve(__dirname, "gate-server-stub.ts");
    if (id.endsWith("ownerChallenge.server")) return resolve(__dirname, "gate-server-stub.ts");
    return null;
  },
};
export default defineConfig({
  root: resolve(__dirname),
  plugins: [rainStub, tailwindcss(), react()],
  resolve: { alias: { "@": resolve(__dirname, "../src") } },
  build: {
    outDir: "/tmp/app-rig",
    emptyOutDir: true,
    rollupOptions: { input: resolve(__dirname, "app.html") },
  },
});
