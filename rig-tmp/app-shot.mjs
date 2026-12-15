import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
const ROOT = "/tmp/app-rig";
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };
const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p === "/") p = "/app.html";
    const data = await readFile(join(ROOT, p));
    res.writeHead(200, { "content-type": MIME[extname(p)] ?? "application/octet-stream" });
    res.end(data);
  } catch { res.writeHead(404); res.end("nf"); }
});
await new Promise((r) => server.listen(8945, r));
const exe = process.env.HOME + "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: exe });

async function probe(name, viewport) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 140)));
  await page.goto("http://127.0.0.1:8945/app.html", { waitUntil: "networkidle" }).catch((e) => errors.push("goto " + e.message));
  await page.waitForTimeout(1200);
  const m = await page.evaluate(() => {
    const fitViolations = [];
    for (const el of document.querySelectorAll('[data-fit="line"]')) {
      const sw = el.scrollWidth, cw = el.clientWidth;
      const lh = parseFloat(getComputedStyle(el).lineHeight) || el.getBoundingClientRect().height;
      const h = el.getBoundingClientRect().height;
      if (sw > cw + 1 || h > lh * 1.6) {
        fitViolations.push({ text: (el.textContent ?? "").slice(0, 80), sw, cw, h: Math.round(h), lh: Math.round(lh) });
      }
    }
    const panelOverflow = [];
    for (const panel of document.querySelectorAll(".grid-panel")) {
      for (const el of panel.querySelectorAll("*")) {
        const r = el.getBoundingClientRect();
        const pr = panel.getBoundingClientRect();
        if (r.width > 0 && (r.right > pr.right + 1 || r.left < pr.left - 1)) {
          panelOverflow.push({ tag: el.className?.toString().slice(0, 40), text: (el.textContent ?? "").slice(0, 60), over: Math.round(Math.max(r.right - pr.right, pr.left - r.left)) });
          if (panelOverflow.length > 6) break;
        }
      }
    }
    return {
      fitCount: document.querySelectorAll('[data-fit="line"]').length,
      fitViolations: fitViolations.slice(0, 10),
      panelOverflow: panelOverflow.slice(0, 6),
      docScrollW: document.documentElement.scrollWidth,
      docClientW: document.documentElement.clientWidth,
      panels: document.querySelectorAll(".grid-panel").length,
      rows: document.querySelectorAll(".gam-row").length,
      heading: document.querySelector(".grid-panel h3")?.textContent ?? null,
    };
  });
  console.log(name, JSON.stringify(m), "errors:", errors.slice(0, 2).join(" | ") || "none");
  await page.screenshot({ path: `/home/hatch/workspace/application-layer-${name}.png`, fullPage: true });
  await page.close();
}
await probe("desktop", { width: 1440, height: 900 });
await probe("phone", { width: 390, height: 844 });
await browser.close(); server.close();
