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
await new Promise((r) => server.listen(8941, r));
const exe = process.env.HOME + "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width: 1920, height: 611 }, deviceScaleFactor: 3 });
await page.goto("http://127.0.0.1:8941/", { waitUntil: "networkidle" }).catch(() => {});
await page.waitForTimeout(1500);
await page.evaluate(() => {
  const b = window.__rigBridge;
  b.setState("SPEAKING");
  b.setSpeechLevel(0.85);
  const toast = document.querySelector(".maat-sent-pop");
  if (toast) toast.style.display = "none";
});
await page.waitForTimeout(1100);
const fig = await page.evaluate(() => {
  const el = document.querySelector(".stage-osiris-center");
  const r = el.getBoundingClientRect();
  return { x: r.x, y: r.y, w: r.width, h: r.height };
});
console.log("seat box:", JSON.stringify(fig));
await page.screenshot({
  path: process.env.HOME + "/workspace/seat-in-matrix-still-2026-12-14.png",
  clip: { x: Math.max(0, fig.x - 70), y: Math.max(0, fig.y - 46), width: fig.w + 140, height: fig.h + 92 },
});
await browser.close(); server.close();
console.log("seat crop saved");
