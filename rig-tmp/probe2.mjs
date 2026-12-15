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
await new Promise((r) => server.listen(8934, r));
const exe = process.env.HOME + "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: exe });
for (const [w, h, label] of [[1920, 611, "desktop"], [390, 844, "phone"]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto("http://127.0.0.1:8934/", { waitUntil: "networkidle" }).catch(() => {});
  await page.waitForTimeout(1200);
  const rows = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll(".office-deck__bar-row").forEach((el, i) => {
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      out.push({ i, size: cs.fontSize, text: (el.textContent ?? "").slice(0, 28), w: Math.round(r.width), visible: r.width > 0 });
    });
    const pl = document.querySelector(".office-deck__path-label");
    const st = document.querySelector(".office-deck__shelf-title");
    return { rows: out.slice(0, 6), pathLabel: pl ? getComputedStyle(pl).fontSize : null, shelfTitle: st ? getComputedStyle(st).fontSize : null };
  });
  console.log(label, JSON.stringify(rows, null, 1));
  await page.close();
}
await browser.close();
server.close();
