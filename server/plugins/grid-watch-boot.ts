/**
 * GRID WATCH BOOT — a Nitro server plugin, run ONCE when the core
 * server process starts (Grid Phase 2, owner order 2026-12-14).
 * The grid watch — freshness watchdog, feed polls, correlation,
 * alert drain — is alive with the process itself, deck open or
 * not. On the Cloudflare surface the grid store does not exist
 * and the boot is a no-op, the same degradation law as every other
 * core store. A failure here never takes the server down.
 */
import { definePlugin } from "nitro";
import { bootGridWatch } from "../../src/avatar/grid/gridRuntime.server";

export default definePlugin(() => {
  void bootGridWatch().catch(() => undefined);
});
