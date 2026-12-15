import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";
const rainStub = {
  name: "rig-rain-stub",
  enforce: "pre" as const,
  resolveId(id: string) {
    if (id.endsWith("rainData.server")) return resolve(__dirname, "rain-stub.ts");
    if (id.endsWith("trustedDevices.server")) return resolve(__dirname, "trusted-stub.ts");
    if (id.endsWith("gateLog.server")) return resolve(__dirname, "gate-stub.ts");
    if (id.endsWith("snapshotStoplight.server")) return resolve(__dirname, "gate-stub.ts");
    if (id.endsWith("operatorAuth.server")) return resolve(__dirname, "operator-stub.ts");
    if (id.endsWith("sectorWatch.server")) return resolve(__dirname, "gate-stub.ts");
    if (id.endsWith("doorSecurity.server")) return resolve(__dirname, "gate-server-stub.ts");
    if (id.endsWith("ownerChallenge.server")) return resolve(__dirname, "gate-server-stub.ts");
    if (id.endsWith("loginGate.server")) return resolve(__dirname, "gate-server-stub.ts");
    if (id.endsWith("photoCheck.server")) return resolve(__dirname, "gate-server-stub.ts");
    return null;
  },
};
export default defineConfig({
  root: resolve(__dirname),
  plugins: [rainStub, tailwindcss(), react()],
  resolve: { alias: { "@": resolve(__dirname, "../src") } },
  build: { outDir: "/tmp/win-rig", emptyOutDir: true, rollupOptions: { input: resolve(__dirname, "win.html") } },
});
