import base from "./vite.gate.config";
import { defineConfig, mergeConfig } from "vite";
const logger = {
  name: "dbg-logger",
  enforce: "pre" as const,
  resolveId(id: string, importer?: string) {
    if (id.includes("react-start/server") || id.includes("start-server-core")) {
      console.log("RESOLVE", id, "<- from", importer);
    }
    return null;
  },
};
export default mergeConfig(base as never, defineConfig({ plugins: [logger] }));
