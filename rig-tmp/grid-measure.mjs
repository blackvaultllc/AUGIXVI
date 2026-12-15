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
await new Promise((r) => server.listen(8942, r));
const exe = process.env.HOME + "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: exe });

async function probe(name, viewport, query) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 140)));
  await page.goto("http://127.0.0.1:8942/" + query, { waitUntil: "networkidle" }).catch(() => {});
  await page.waitForTimeout(2500);
  const m = await page.evaluate(() => {
    const pres = document.querySelector(".osiris-seat-medallion .augie-presence");
    const bar = document.querySelector(".osiris-medallion__bar");
    const input = document.querySelector(".osiris-medallion__bar input");
    const wall = document.querySelector('.floating-window[aria-label="Grid Command Wall"]');
    const seat = document.querySelector(".avatar-stage .stage-osiris-center .osiris-seat-medallion");
    const out = { presence: !!pres, bar: !!bar, input: !!input, wall: !!wall };
    if (pres) {
      const cs = getComputedStyle(pres);
      out.presenceStyle = { borderTop: cs.borderTopStyle + " " + cs.borderTopWidth, radius: cs.borderRadius, shadow: cs.boxShadow.slice(0, 50) };
    }
    if (bar) out.barBg = getComputedStyle(bar).backgroundColor;
    if (seat) { const r = seat.getBoundingClientRect(); out.seatRect = { w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.y), z: getComputedStyle(seat).zIndex }; }
    if (wall) { const r = wall.getBoundingClientRect(); out.wallRect = { w: Math.round(r.width), h: Math.round(r.height) }; out.wallText = wall.textContent.slice(0, 110); }
    if (input) { input.focus(); out.inputFocus = document.activeElement === input; }
    return out;
  });
  console.log(name, JSON.stringify(m), "errors:", errors.slice(0, 2).join(" | ") || "none");
  await page.screenshot({ path: `/tmp/rig-${name}.png` });
  await page.close();
}
await probe("desktop-plain", { width: 1440, height: 900 }, "");
await probe("desktop-wall", { width: 1440, height: 900 }, "?win=grid");
await probe("phone-plain", { width: 390, height: 844 }, "");
await probe("phone-wall", { width: 390, height: 844 }, "?win=grid");
await browser.close(); server.close();
