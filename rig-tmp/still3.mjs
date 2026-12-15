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
await new Promise((r) => server.listen(8939, r));
const exe = process.env.HOME + "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: exe });
const H = process.env.HOME;
let page = await browser.newPage({ viewport: { width: 1920, height: 611 } });
await page.goto("http://127.0.0.1:8939/", { waitUntil: "networkidle" }).catch(() => {});
await page.waitForTimeout(1600);
await page.screenshot({ path: H + "/workspace/deck-visuals-still-2026-12-14.png" });
await page.close();
page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto("http://127.0.0.1:8939/", { waitUntil: "networkidle" }).catch(() => {});
await page.waitForTimeout(1600);
await page.screenshot({ path: H + "/workspace/deck-visuals-phone-still-2026-12-14.png" });
await page.close();
await browser.close(); server.close();
console.log("stills saved");
