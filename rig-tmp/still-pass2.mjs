// Pass rig, desktop form (the rig's faithful embedding, as
// the earlier seat stills): seat standing + speaking crops
// with probes, defense record face + opened section, the
// FloatingWindow resize + talk-bar dock measurements on a
// real deck box, combat and analytics full pages.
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
await new Promise((r) => server.listen(8941, r));
const exe = process.env.HOME + "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: exe });
const W = process.env.HOME + "/workspace/";
const out = {};
const openPage = async () => {
  const page = await browser.newPage({ viewport: { width: 1920, height: 611 }, deviceScaleFactor: 2 });
  await page.goto("http://127.0.0.1:8941/", { waitUntil: "networkidle" }).catch(() => {});
  await page.waitForTimeout(1600);
  await page.evaluate(() => {
    const toast = document.querySelector(".maat-sent-pop");
    if (toast) toast.style.display = "none";
  });
  return page;
};
const seatClip = async (page) =>
  page.evaluate(() => {
    const el = document.querySelector(".stage-osiris-center");
    const r = el.getBoundingClientRect();
    return { x: Math.max(0, r.x - 70), y: Math.max(0, r.y - 46), width: r.width + 140, height: r.height + 92 };
  });

/* ---------- seat standing + speaking ---------- */
{
  const page = await openPage();
  out.seatProbeStanding = await page.evaluate(() => {
    const pres = document.querySelector(".augie-presence");
    const medallion = document.querySelector(".osiris-medallion");
    const line = document.querySelector(".augie-presence__mouth-line");
    return {
      presence: pres?.getAttribute("data-presence"),
      medallionRadius: medallion ? getComputedStyle(medallion).borderRadius : null,
      presenceRadius: pres ? getComputedStyle(pres).borderRadius : null,
      lineRest: line ? { opacity: getComputedStyle(line).opacity, h: line.getBoundingClientRect().height } : null,
      eyes: [...document.querySelectorAll(".augie-presence__eye")].map((e) => {
        const r = e.getBoundingClientRect();
        return { x: Math.round(r.x), y: Math.round(r.y) };
      }),
    };
  });
  await page.screenshot({ path: W + "seat-in-matrix-v2-still-2026-12-14.png", clip: await seatClip(page) });
  await page.evaluate(() => {
    const b = window.__rigBridge;
    b.setState("SPEAKING");
    b.setSpeechLevel(0.85);
  });
  await page.waitForTimeout(1100);
  out.seatProbeSpeaking = await page.evaluate(() => {
    const pres = document.querySelector(".augie-presence");
    const line = document.querySelector(".augie-presence__mouth-line");
    const flare = document.querySelector(".augie-presence__staff-flare");
    return {
      presence: pres?.getAttribute("data-presence"),
      line: line ? { opacity: line.style.opacity || getComputedStyle(line).opacity, h: line.getBoundingClientRect().height } : null,
      flare: flare ? { opacity: flare.style.opacity || getComputedStyle(flare).opacity } : null,
    };
  });
  await page.screenshot({ path: W + "seat-speaking-still-2026-12-14.png", clip: await seatClip(page) });
  await page.close();
}

/* ---------- defense record ---------- */
{
  const page = await openPage();
  await page.evaluate(() => window.dispatchEvent(new CustomEvent("augi:open-box", { detail: { id: "defense" } })));
  await page.waitForTimeout(900);
  out.defenseFace = await page.evaluate(() => {
    const el = document.querySelector(".office-deck__defense");
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return {
      height: Math.round(r.height),
      text: el.textContent.replace(/\s+/g, " ").trim().slice(0, 220),
      toggles: [...el.querySelectorAll(".office-deck__defense-toggle")].map((t) => ({
        label: t.textContent.trim(),
        expanded: t.getAttribute("aria-expanded"),
      })),
    };
  });
  await page.screenshot({ path: W + "deck-defense-still-2026-12-14.png" });
  await page.evaluate(() => {
    const t = [...document.querySelectorAll(".office-deck__defense-toggle")].find((b) => b.textContent.includes("Batteries"));
    t?.click();
  });
  await page.waitForTimeout(500);
  out.defenseDrill = await page.evaluate(() => {
    const row = document.querySelector(".office-deck__bar-row--door");
    row?.click();
    return null;
  });
  await page.waitForTimeout(400);
  out.defenseDrillText = await page.evaluate(() => {
    const open = document.querySelector(".office-deck__defense-open");
    return open ? open.textContent.replace(/\s+/g, " ").trim().slice(0, 300) : null;
  });
  await page.screenshot({ path: W + "deck-defense-open-still-2026-12-14.png" });
  await page.close();
}

/* ---------- window resize + talk-bar dock (analytics box) ---------- */
{
  const page = await openPage();
  const barHome = async () =>
    page.evaluate(() => ({
      inMedallion: !!document.querySelector(".osiris-medallion__bar .osiris-medallion__bar-form"),
      inDock: !!document.querySelector(".floating-window__dock .osiris-medallion__bar-form"),
    }));
  out.barBeforeOpen = await barHome();
  await page.evaluate(() => window.dispatchEvent(new CustomEvent("augi:open-box", { detail: { id: "analytics" } })));
  await page.waitForTimeout(900);
  const measureWin = async () =>
    page.evaluate(() => {
      const win = document.querySelector(".floating-window");
      if (!win) return null;
      const r = win.getBoundingClientRect();
      const body = win.querySelector(".floating-window__body");
      const dock = win.querySelector(".floating-window__dock");
      const bar = dock?.querySelector(".osiris-medallion__bar-form");
      const barR = bar?.getBoundingClientRect();
      const bodyR = body?.getBoundingClientRect();
      return {
        h: Math.round(r.height), w: Math.round(r.width),
        bodyScrolls: body ? body.scrollHeight > body.clientHeight + 1 : null,
        dockChildren: dock ? dock.childElementCount : null,
        barDocked: !!bar,
        barOverlapsBody: barR && bodyR ? barR.bottom > bodyR.top + 1 : null,
      };
    });
  out.winBefore = await measureWin();
  out.barWhileOpen = await barHome();
  const grip = await page.evaluate(() => {
    const g = document.querySelector(".floating-window__grip");
    if (!g) return null;
    const r = g.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  out.gripFound = !!grip;
  if (grip) {
    await page.mouse.move(grip.x, grip.y);
    await page.mouse.down();
    await page.mouse.move(grip.x - 150, grip.y - 130, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(400);
  }
  out.winAfterShrink = await measureWin();
  await page.screenshot({ path: W + "deck-analytics-still-2026-12-14.png" });
  await page.evaluate(() => {
    const close = [...document.querySelectorAll(".floating-window__button")].find((b) => (b.getAttribute("aria-label") ?? "").startsWith("Close"));
    close?.click();
  });
  await page.waitForTimeout(500);
  out.barAfterClose = await barHome();
  await page.close();
}

/* ---------- combat, desktop ---------- */
{
  const page = await openPage();
  await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => (x.getAttribute("aria-label") ?? "").startsWith("Combat mode"));
    b?.click();
  });
  await page.waitForTimeout(700);
  await page.screenshot({ path: W + "deck-combat-still-2026-12-14.png" });
  await page.close();
}

console.log(JSON.stringify(out, null, 1));
await browser.close();
server.close();
