import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";
const gateStub = {
  name: "rig-gate-stub",
  enforce: "pre" as const,
  resolveId(id: string) {
    if (id.endsWith("rainData.server")) return resolve(__dirname, "rain-stub.ts");
    if (id.endsWith("trustedDevices.server")) return resolve(__dirname, "trusted-stub.ts");
    if (id.endsWith("gateLog.server")) return resolve(__dirname, "gate-stub.ts");
    if (id.endsWith("snapshotStoplight.server")) return resolve(__dirname, "gate-stub.ts");
    if (
      id.endsWith("operatorAuth.server") ||
      id.endsWith("ownerChallenge.server") ||
      id.endsWith("doorSecurity.server") ||
      id.endsWith("loginGate.server") ||
      id.endsWith("deckUnlock.server") ||
      id.endsWith("connections.server") ||
      id.endsWith("brainPipe.server") ||
      id.endsWith("coreBridge.server") ||
      id.endsWith("bookOfSecrets.server") ||
      id.endsWith("operatorRegistryAccess.server") ||
      id.endsWith("photoCheck.server")
    )
      return resolve(__dirname, "gate-server-stub.ts");
    return null;
  },
};
export default defineConfig({
  root: resolve(__dirname),
  plugins: [gateStub, tailwindcss(), react()],
  resolve: { alias: { "@": resolve(__dirname, "../src") } },
  build: {
    outDir: "/tmp/gate-rig",
    emptyOutDir: true,
    rollupOptions: { input: resolve(__dirname, "gate.html") },
  },
});
