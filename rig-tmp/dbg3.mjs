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
const info = await page.evaluate(() => {
  const forms = [...document.querySelectorAll(".osiris-medallion__bar-form")].map((f) => {
    const chain = [];
    let el = f.parentElement;
    while (el && chain.length < 5) { chain.push(el.className); el = el.parentElement; }
    return chain;
  });
  const wins = [...document.querySelectorAll(".floating-window")].map((win) => {
    const r = win.getBoundingClientRect();
    const g = win.querySelector(".floating-window__grip")?.getBoundingClientRect();
    return { title: win.getAttribute("aria-label"), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), grip: g ? { x: Math.round(g.x + g.width / 2), y: Math.round(g.y + g.height / 2) } : null };
  });
  return { formCount: forms.length, forms, wins };
});
console.log(JSON.stringify(info, null, 1));
const fit = info.wins.find((w) => w.title === "Rig Fit Window");
if (fit?.grip) {
  await page.mouse.move(fit.grip.x, fit.grip.y);
  await page.mouse.down();
  await page.mouse.move(fit.grip.x - 170, fit.grip.y - 150, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(400);
  const after = await page.evaluate(() =>
    [...document.querySelectorAll(".floating-window")].map((win) => {
      const r = win.getBoundingClientRect();
      const body = win.querySelector(".floating-window__body");
      return { title: win.getAttribute("aria-label"), h: Math.round(r.height), w: Math.round(r.width), scrolls: body ? body.scrollHeight > body.clientHeight + 1 : null };
    }));
  console.log("AFTER:", JSON.stringify(after));
}
await browser.close(); server.close();
