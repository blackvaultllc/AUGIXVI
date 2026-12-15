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
await new Promise((r) => server.listen(8935, r));
const exe = process.env.HOME + "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width: 1920, height: 611 }, deviceScaleFactor: 2 });
await page.goto("http://127.0.0.1:8935/", { waitUntil: "networkidle" }).catch(() => {});
await page.waitForTimeout(1500);
await page.evaluate(() => { window.__rigBridge.setSpeechLevel(0.85); const t = document.querySelector(".maat-sent-pop"); if (t) t.style.display = "none"; });
await page.waitForTimeout(800);
const info = await page.evaluate(() => {
  const el = document.querySelector(".augie-presence");
  const glow = document.querySelector(".augie-presence__mouth-glow");
  const r = el.getBoundingClientRect();
  const g = glow ? getComputedStyle(glow) : null;
  return { rect: { x: r.x, y: r.y, w: r.width, h: r.height }, glowOpacity: glow ? glow.style.opacity : null, glowTransform: glow ? glow.style.transform : null, kind: el.getAttribute("data-presence"), canvas: !!document.querySelector(".augie-presence__canvas") };
});
console.log(JSON.stringify(info));
const { rect } = info;
const pad = rect.w * 1.1;
const clip = { x: Math.max(0, rect.x - pad), y: Math.max(0, rect.y - pad), width: rect.w + pad * 2, height: rect.h + pad * 2 };
await page.screenshot({ path: process.env.HOME + "/workspace/seat-robe-redlight-still-2026-12-14.png", clip });
await page.screenshot({ path: "/tmp/seat-still-full.png" });
await browser.close(); server.close();
console.log("still saved");
