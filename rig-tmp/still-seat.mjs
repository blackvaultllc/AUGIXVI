import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
const ROOT = "/tmp/deck-rig";
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2" };
const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p === "/") p = "/index.html";
    const data = await readFile(join(ROOT, p));
    res.writeHead(200, { "content-type": MIME[extname(p)] ?? "application/octet-stream" });
    res.end(data);
  } catch { res.writeHead(404); res.end("nf"); }
});
await new Promise((r) => server.listen(8940, r));
const exe = process.env.HOME + "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width: 1920, height: 611 } });
await page.goto("http://127.0.0.1:8940/", { waitUntil: "networkidle" }).catch(() => {});
await page.waitForTimeout(1500);
// Drive the bridge as the voice provider does: speaking at a strong level.
await page.evaluate(() => {
  const b = window.__rigBridge;
  b.setState("SPEAKING");
  b.setSpeechLevel(0.85);
});
await page.waitForTimeout(1100);
const probe = await page.evaluate(() => {
  const glow = document.querySelector(".augie-presence__mouth-glow");
  const flare = document.querySelector(".augie-presence__staff-flare");
  const fig = document.querySelector(".augie-presence__figure");
  const pres = document.querySelector(".augie-presence");
  return {
    presence: pres?.getAttribute("data-presence"),
    glowOpacity: glow ? getComputedStyle(glow).opacity : null,
    glowInline: glow?.style.opacity ?? null,
    flareInline: flare?.style.opacity ?? null,
    flareTransform: flare?.style.transform ?? null,
    figureTransform: fig?.style.transform ?? null,
  };
});
console.log(JSON.stringify(probe, null, 1));
await page.screenshot({ path: process.env.HOME + "/workspace/seat-in-matrix-still-2026-12-14.png" });
await browser.close(); server.close();
console.log("seat still saved");
