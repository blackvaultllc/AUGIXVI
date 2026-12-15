import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2" };
const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p === "/") p = "/win.html";
    const data = await readFile(join("/tmp/win-rig", p));
    res.writeHead(200, { "content-type": MIME[extname(p)] ?? "application/octet-stream" });
    res.end(data);
  } catch { res.writeHead(404); res.end("nf"); }
});
await new Promise((r) => server.listen(8942, r));
const exe = process.env.HOME + "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width: 1920, height: 611 } });
await page.goto("http://127.0.0.1:8942/win.html", { waitUntil: "networkidle" }).catch(() => {});
await page.waitForTimeout(1800);
const probe = await page.evaluate(() => {
  const dock = document.querySelector(".floating-window__dock .osiris-medallion__bar-form");
  const win = dock?.closest(".floating-window");
  const r = win?.getBoundingClientRect();
  return { barDocked: !!dock, winRect: r ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } : null };
});
console.log(JSON.stringify(probe));
if (probe.winRect) {
  const { x, y, w, h } = probe.winRect;
  await page.screenshot({ path: process.env.HOME + "/workspace/deck-window-dock-still-2026-12-14.png", clip: { x: Math.max(0, x - 10), y: Math.max(0, y - 10), width: Math.min(1200, w + 320), height: Math.min(600, h + 40) } });
}
await browser.close(); server.close();
