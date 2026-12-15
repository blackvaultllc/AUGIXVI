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
await new Promise((r) => server.listen(8932, r));
const exe = process.env.HOME + "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width: 1920, height: 611 } });
await page.goto("http://127.0.0.1:8932/", { waitUntil: "networkidle" }).catch(() => {});
await page.waitForTimeout(1200);
const out = await page.evaluate(() => {
  const pick = (sel) => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); return { y: Math.round(r.y), h: Math.round(r.height), bottom: Math.round(r.bottom) }; };
  return {
    panel: pick(".office-deck__stage-panel"),
    heading: pick(".office-deck__stage-panel .office-deck__heading"),
    frame: pick(".office-deck__stage-frame"),
    strip: pick(".office-deck__agamoss-front"),
    seatbox: pick(".office-deck__seat-box"),
    panelChildren: [...document.querySelectorAll(".office-deck__stage-panel > *")].map((el) => ({ cls: el.className.slice(0, 40), h: Math.round(el.getBoundingClientRect().height) })),
  };
});
console.log(JSON.stringify(out, null, 1));
await browser.close(); server.close();
