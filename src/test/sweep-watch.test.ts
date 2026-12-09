/**
 * SWEEP WATCH (owner order 2026-12-09) — detection at request
 * time, measured against the register's documented attack
 * shapes: the Cairn route-guessing sweep (Perplexity entry),
 * the credential hunt (.env / .aws / the metadata address),
 * the multi-door campaign, and DoorDash's 34-day quiet probe.
 * The pins: each signature fires ON the threshold-crossing
 * request (not after), ordinary traffic never fires, and a
 * Cairn-rate burst is caught inside its first second of wall
 * time at his surface's scale.
 */
import { describe, expect, it } from "vitest";
import {
  BURST_DISTINCT_PATHS,
  CREDENTIAL_HUNT_THRESHOLD,
  SweepDetector,
  isCredentialHuntPath,
  pathSignature,
  sweepAlertSummary,
  type SweepObservation,
} from "../avatar/sweepWatch";

const T0 = 1_700_000_000_000;

function obs(
  ip: string,
  path: string,
  atMs: number,
  status = 404,
): SweepObservation {
  return { atMs, ip, path, status, userAgent: "test-agent" };
}

describe("sweep watch — path classification", () => {
  it("recognizes the credential-hunt target list", () => {
    for (const path of [
      "/.env",
      "/.env.production",
      "/.aws/credentials",
      "/.git/config",
      "/latest/meta-data/169.254.169.254",
      "/wp-config.php",
      "/keys/id_rsa",
      "/certs/server.pem",
    ]) {
      expect(isCredentialHuntPath(path), path).toBe(true);
    }
    for (const path of ["/avatar", "/api/health", "/favicon.ico", "/about"]) {
      expect(isCredentialHuntPath(path), path).toBe(false);
    }
  });

  it("folds digits into one campaign signature", () => {
    expect(pathSignature("/api/users/123")).toBe(pathSignature("/api/users/456"));
    expect(pathSignature("/api/users/123")).not.toBe(pathSignature("/api/items/123"));
  });
});

describe("sweep watch — the signatures", () => {
  it("fires the route-guessing burst on the threshold request, not after", () => {
    const detector = new SweepDetector();
    let firedAt = -1;
    for (let i = 0; i < BURST_DISTINCT_PATHS + 10; i++) {
      const alert = detector.observe(obs("203.0.113.7", `/guessed/route-${i}`, T0 + i * 100));
      if (alert && firedAt < 0) {
        firedAt = i;
        expect(alert.kind).toBe("route-guessing-burst");
        expect(alert.distinctPaths).toBe(BURST_DISTINCT_PATHS);
        expect(alert.ip).toBe("203.0.113.7");
      }
    }
    expect(firedAt).toBe(BURST_DISTINCT_PATHS - 1);
  });

  it("catches a Cairn-rate burst inside its first second", () => {
    // Cairn's peak was >200 requests a second. At that rate the
    // 20-distinct-path threshold crosses 100ms into the sweep.
    const detector = new SweepDetector();
    let alertAtMs = -1;
    for (let i = 0; i < 200; i++) {
      const atMs = T0 + i * 5; // 200 req/sec
      const alert = detector.observe(obs("198.51.100.9", `/api/v${i}/probe`, atMs));
      if (alert) {
        alertAtMs = atMs;
        break;
      }
    }
    expect(alertAtMs).toBeGreaterThan(0);
    expect(alertAtMs - T0).toBeLessThan(1000);
  });

  it("fires the credential hunt at three crown-jewel paths", () => {
    const detector = new SweepDetector();
    expect(detector.observe(obs("203.0.113.8", "/.env", T0))).toBeNull();
    expect(detector.observe(obs("203.0.113.8", "/.aws/credentials", T0 + 1000))).toBeNull();
    const alert = detector.observe(obs("203.0.113.8", "/.git/config", T0 + 2000));
    expect(alert?.kind).toBe("credential-hunt");
    expect(alert?.count).toBe(CREDENTIAL_HUNT_THRESHOLD);
  });

  it("fires the campaign when one signature arrives from five doors", () => {
    const detector = new SweepDetector();
    let alert = null;
    for (let door = 0; door < 5; door++) {
      // Each door first builds a little not-found history so the
      // signature is worked, then the shared path lands.
      detector.observe(obs(`203.0.113.${20 + door}`, `/random-${door}-a`, T0 + door * 100));
      detector.observe(obs(`203.0.113.${20 + door}`, `/random-${door}-b`, T0 + door * 100 + 10));
      alert = detector.observe(
        obs(`203.0.113.${20 + door}`, "/.env.production", T0 + door * 100 + 20),
      );
    }
    expect(alert?.kind).toBe("campaign");
    expect(alert?.distinctIps).toBe(5);
  });

  it("fires the sustained probe on the day-window shape", () => {
    const detector = new SweepDetector();
    let alert = null;
    for (let i = 0; i < 40; i++) {
      // One quiet miss every half hour — the DoorDash pace.
      alert = detector.observe(obs("203.0.113.11", `/slow/probe-${i}`, T0 + i * 30 * 60 * 1000));
    }
    expect(alert?.kind).toBe("sustained-probe");
  });

  it("ordinary traffic never fires: hits, few misses, known routes", () => {
    const detector = new SweepDetector();
    for (let i = 0; i < 60; i++) {
      expect(detector.observe(obs("192.0.2.5", "/avatar", T0 + i * 1000, 200))).toBeNull();
    }
    for (let i = 0; i < 5; i++) {
      expect(detector.observe(obs("192.0.2.5", `/typo-${i}`, T0 + i * 60_000))).toBeNull();
    }
    expect(detector.observe(obs("unknown", "/.env", T0))).toBeNull();
  });

  it("an alert cools down instead of repeating on every request", () => {
    const detector = new SweepDetector();
    const kinds: string[] = [];
    for (let i = 0; i < 80; i++) {
      const alert = detector.observe(obs("203.0.113.12", `/burst/${i}`, T0 + i * 50));
      if (alert) kinds.push(alert.kind);
    }
    // The burst signature fires exactly once across the whole
    // burst — the cooldown holds. (The same traffic also
    // crosses the sustained-probe line once at 40 distinct
    // paths; that is a second, separate signature, also once.)
    expect(kinds.filter((kind) => kind === "route-guessing-burst")).toHaveLength(1);
    expect(kinds).toHaveLength(2);
  });

  it("the summary states the facts and the counter", () => {
    const detector = new SweepDetector();
    let alert = null;
    for (let i = 0; i < BURST_DISTINCT_PATHS; i++) {
      alert = detector.observe(obs("203.0.113.13", `/x/${i}`, T0 + i * 10)) ?? alert;
    }
    const summary = sweepAlertSummary(alert!);
    expect(summary).toContain("SWEEP ALERT");
    expect(summary).toContain("203.0.113.13");
    expect(summary).toContain("Counter:");
  });
});

describe("sweep watch — detector cost", () => {
  it("classifies at request time: 10,000 observations in well under a second", () => {
    const detector = new SweepDetector();
    const started = performance.now();
    for (let i = 0; i < 10_000; i++) {
      detector.observe(obs("203.0.113.14", `/cost/${i % 977}`, T0 + i));
    }
    const elapsedMs = performance.now() - started;
    // The honest claim is per-request cost in the microseconds;
    // the bound here is generous so the pin measures the order
    // of magnitude, not the machine it runs on.
    expect(elapsedMs).toBeLessThan(1000);
    expect(elapsedMs / 10_000).toBeLessThan(0.1);
  });
});
