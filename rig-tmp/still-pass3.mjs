// Pass rig, part 3: the speaking seat (prop-driven, as the
// stage drives it) and the window measurements — the Gate
// Log's real FloatingWindow frame with the talk bar docked,
// the fit-window diagonal shrink drag, and the phone sheet.
import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2" };
const serve = (root, port) =>
  new Promise((resolveServe) => {
    const server = createServer(async (req, res) => {
      try {
        let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
        if (p === "/" || p === "/index.html") p = root === "/tmp/win-rig" ? "/win.html" : "/index.html";
        const data = await readFile(join(root, p));
        res.writeHead(200, { "content-type": MIME[extname(p)] ?? "application/octet-stream" });
        res.end(data);
      } catch { res.writeHead(404); res.end("nf"); }
    });
    server.listen(port, () => resolveServe(server));
  });
const deckServer = await serve("/tmp/deck-rig", 8941);
const winServer = await serve("/tmp/win-rig", 8942);
const exe = process.env.HOME + "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: exe });
const W = process.env.HOME + "/workspace/";
const out = {};

/* ---------- speaking seat, desktop crop ---------- */
{
  const page = await browser.newPage({ viewport: { width: 1920, height: 611 }, deviceScaleFactor: 2 });
  await page.goto("http://127.0.0.1:8941/?state=SPEAKING&level=0.85", { waitUntil: "networkidle" }).catch(() => {});
  await page.waitForTimeout(2200);
  await page.evaluate(() => {
    const toast = document.querySelector(".maat-sent-pop");
    if (toast) toast.style.display = "none";
  });
  out.speakingProbe = await page.evaluate(() => {
    const pres = document.querySelector(".augie-presence");
    const line = document.querySelector(".augie-presence__mouth-line");
    const flare = document.querySelector(".augie-presence__staff-flare");
    const fig = document.querySelector(".augie-presence__figure, .augie-presence__image");
    return {
      presence: pres?.getAttribute("data-presence"),
      line: line ? { opacity: line.style.opacity || getComputedStyle(line).opacity, h: +line.getBoundingClientRect().height.toFixed(2) } : null,
      flare: flare ? { opacity: flare.style.opacity || getComputedStyle(flare).opacity } : null,
      figureTransform: fig ? fig.style.transform || getComputedStyle(fig).transform : null,
    };
  });
  const clip = await page.evaluate(() => {
    const el = document.querySelector(".stage-osiris-center");
    const r = el.getBoundingClientRect();
    return { x: Math.max(0, r.x - 70), y: Math.max(0, r.y - 46), width: r.width + 140, height: r.height + 92 };
  });
  await page.screenshot({ path: W + "seat-speaking-still-2026-12-14.png", clip });
  await page.close();
}

/* ---------- windows: dock + shrink drag (desktop) ---------- */
{
  const page = await browser.newPage({ viewport: { width: 1920, height: 611 } });
  await page.goto("http://127.0.0.1:8942/win.html", { waitUntil: "networkidle" }).catch(() => {});
  await page.waitForTimeout(1800);
  const measure = async () =>
    page.evaluate(() => {
      const wins = [...document.querySelectorAll(".floating-window")].map((win) => {
        const r = win.getBoundingClientRect();
        const body = win.querySelector(".floating-window__body");
        const dock = win.querySelector(".floating-window__dock");
        const bar = dock?.querySelector(".osiris-medallion__bar-form");
        const barR = bar?.getBoundingClientRect();
        const bodyR = body?.getBoundingClientRect();
        return {
          title: win.getAttribute("aria-label"),
          h: Math.round(r.height), w: Math.round(r.width),
          fit: win.classList.contains("floating-window--fit"),
          bodyScrolls: body ? body.scrollHeight > body.clientHeight + 1 : null,
          dockChildren: dock ? dock.childElementCount : null,
          barDocked: !!bar,
          barOverlapsBody: barR && bodyR ? barR.bottom > bodyR.top + 1 : null,
        };
      });
      return {
        wins,
        barInMedallion: !!document.querySelector(".osiris-medallion__bar .osiris-medallion__bar-form"),
      };
    });
  out.windowsBefore = await measure();
  // Drag the FIT window's grip diagonally up-left: smaller in both dimensions.
  const grip = await page.evaluate(() => {
    const win = [...document.querySelectorAll(".floating-window")].find((w) => w.classList.contains("floating-window--fit"));
    const g = win?.querySelector(".floating-window__grip");
    if (!g) return null;
    const r = g.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  out.fitGrip = grip;
  if (grip) {
    await page.mouse.move(grip.x, grip.y);
    await page.mouse.down();
    await page.mouse.move(grip.x - 170, grip.y - 150, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(400);
  }
  out.windowsAfterShrink = await measure();
  await page.screenshot({ path: W + "deck-window-dock-still-2026-12-14.png" });
  await page.close();
}

/* ---------- phone: the sheet form ---------- */
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto("http://127.0.0.1:8942/win.html", { waitUntil: "networkidle" }).catch(() => {});
  await page.waitForTimeout(1500);
  out.phoneSheet = await page.evaluate(() => {
    const win = document.querySelector(".floating-window");
    if (!win) return null;
    const r = win.getBoundingClientRect();
    return {
      sheet: win.classList.contains("floating-window--sheet"),
      gripPresent: !!win.querySelector(".floating-window__grip"),
      w: Math.round(r.width), h: Math.round(r.height),
      vw: window.innerWidth, vh: window.innerHeight,
    };
  });
  await page.close();
}

console.log(JSON.stringify(out, null, 1));
await browser.close();
deckServer.close();
winServer.close();
