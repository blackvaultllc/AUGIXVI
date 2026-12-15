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
const page = await browser.newPage({ viewport: { width: 1920, height: 611 } });
await page.goto("http://127.0.0.1:8942/", { waitUntil: "networkidle" }).catch(() => {});
await page.waitForTimeout(1400);
const info = await page.evaluate(() => {
  // Paint the frame's backdrop magenta: whatever of the portrait's
  // ground the mask has melted shows the magenta through it.
  const stage = document.querySelector(".avatar-stage");
  const backer = document.createElement("div");
  backer.style.cssText = "position:absolute;inset:0;background:#ff00ff;z-index:1;";
  stage.insertBefore(backer, stage.firstChild);
  const media = document.querySelector(".osiris-seat-medallion .augie-presence__canvas, .osiris-seat-medallion .augie-presence__image");
  const pres = document.querySelector(".osiris-seat-medallion .augie-presence");
  const r = pres.getBoundingClientRect();
  const chain = [];
  let el = pres;
  while (el && chain.length < 6) {
    const cs = getComputedStyle(el);
    chain.push({ cls: el.className?.toString().slice(0, 44), bg: cs.backgroundColor, radius: cs.borderRadius });
    el = el.parentElement;
  }
  const edgePt = document.elementFromPoint(r.x + 3, r.y + r.height / 2);
  return {
    chain,
    edgeElement: edgePt ? edgePt.className?.toString().slice(0, 60) : null,
    mask: media ? getComputedStyle(media).maskImage.slice(0, 60) : null,
    radius: getComputedStyle(pres).borderRadius,
    box: { x: r.x, y: r.y, w: r.width, h: r.height },
  };
});
console.log(JSON.stringify(info, null, 1));
await page.waitForTimeout(300);
const { x, y, w, h } = info.box;
const shot = await page.screenshot({ clip: { x: x - 8, y: y - 8, width: w + 16, height: h + 16 } });
await import("node:fs").then((fs) => fs.writeFileSync("/tmp/mask-probe.png", shot));
await browser.close(); server.close();
console.log("probe shot saved");
