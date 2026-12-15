// Deck layout-law measurement: with a panel box OPEN in the
// stage — one screen still, the seat aside and visible, the
// opened window readable, zero overlaps between the seat,
// the window, and the talk bar.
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

async function probe(width, height, label, openFn) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto("http://127.0.0.1:8935/", { waitUntil: "networkidle" }).catch(() => {});
  await page.waitForTimeout(1300);
  await openFn(page);
  await page.waitForTimeout(900);
  const out = await page.evaluate(() => {
    const box = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) };
    };
    const overlap = (a, b) => {
      if (!a || !b) return null;
      const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.x, b.x));
      const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y));
      return x * y;
    };
    const win = box(".office-deck__stage-window");
    const center = box(".stage-osiris-center");
    const figure = box(".augie-presence");
    const bar = box(".osiris-medallion__bar");
    const frame = box(".office-deck__stage-frame");
    const agamoss = box(".office-deck__agamoss-front");
    const panel = box(".office-deck__stage-panel");
    const sizeOf = (sel, root) => {
      const el = (root ?? document).querySelector(sel);
      return el ? parseFloat(getComputedStyle(el).fontSize) : null;
    };
    const winEl = document.querySelector(".office-deck__stage-window");
    return {
      viewport: { w: window.innerWidth, h: window.innerHeight },
      docScroll: { w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight },
      aside: document.querySelector(".office-deck-page")?.className.includes("--aside") ?? false,
      win, center, figure, bar, frame, agamoss, panel,
      overlaps: {
        win_x_figure: overlap(win, figure),
        win_x_bar: overlap(win, bar),
        win_x_center: overlap(win, center),
        win_x_agamoss: overlap(win, agamoss),
      },
      winSizes: winEl ? {
        note: sizeOf(".office-deck__note", winEl),
        rowValue: sizeOf(".office-deck__row-value", winEl),
        barRow: sizeOf(".office-deck__bar-row", winEl),
        title: sizeOf(".office-deck__stage-window-title"),
      } : null,
      centerLeftPct: center && frame ? Math.round(((center.x + center.w / 2 - frame.x) / frame.w) * 100) : null,
    };
  });
  console.log(`\n=== OPEN-BOX ${label} ${width}x${height} ===`);
  console.log(JSON.stringify(out, null, 1));
  await page.screenshot({ path: `/tmp/deck-openbox-${label}.png` });
  await page.close();
}

await probe(1920, 611, "desktop", async (page) => {
  await page.getByRole("button", { name: "Open Defense Record big" }).click();
});
await probe(390, 844, "phone", async (page) => {
  await page.getByRole("button", { name: "Open The Study Shelf big" }).click();
});
await browser.close();
server.close();
