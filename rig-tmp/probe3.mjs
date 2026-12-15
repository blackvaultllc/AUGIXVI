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
await new Promise((r) => server.listen(8936, r));
const exe = process.env.HOME + "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto("http://127.0.0.1:8936/", { waitUntil: "networkidle" }).catch(() => {});
await page.waitForTimeout(1200);
await page.getByRole("button", { name: "Open The Study Shelf big" }).click();
await page.waitForTimeout(800);
const out = await page.evaluate(() => {
  const win = document.querySelector(".office-deck__stage-window");
  const cs = getComputedStyle(win);
  const panel = document.querySelector(".office-deck__stage-panel");
  const pr = panel.getBoundingClientRect();
  return {
    winBottom: cs.bottom, winTop: cs.top, winHeight: cs.height,
    offsetParent: win.offsetParent?.className ?? null,
    panel: { y: Math.round(pr.y), h: Math.round(pr.height), bottom: Math.round(pr.bottom) },
    panelPosition: getComputedStyle(panel).position,
  };
});
console.log(JSON.stringify(out, null, 1));
await browser.close(); server.close();
