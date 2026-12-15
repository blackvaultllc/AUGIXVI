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
await new Promise((r) => server.listen(8938, r));
const exe = process.env.HOME + "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width: 1920, height: 611 } });
await page.goto("http://127.0.0.1:8938/", { waitUntil: "networkidle" }).catch(() => {});
await page.waitForTimeout(1200);
const out = await page.evaluate(() => {
  const panel = document.querySelector(".office-deck__stage-panel");
  const pr = panel.getBoundingClientRect();
  const rows = [];
  panel.querySelectorAll("*").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.right > pr.right + 1) rows.push({ cls: el.className?.toString().slice(0, 40), right: Math.round(r.right), panelRight: Math.round(pr.right), over: Math.round(r.right - pr.right) });
  });
  return rows.slice(0, 6);
});
console.log(JSON.stringify(out, null, 1));
await browser.close(); server.close();
