// Pass rig (2026-12-14 big pass + gate fix): deck stills and
// measurements from the deck rig build (/tmp/deck-rig).
// Captures: seat standing (phone), seat speaking (phone),
// combat layout (phone), analytics panel (phone), defense
// record collapsed + opened (phone), plus measurements:
// defense face height, combat overlap scan, FloatingWindow
// resize drag (desktop), talk-bar dock state (desktop+phone).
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
const overlapScan = async (page) =>
  page.evaluate(() => {
    const bad = [];
    const els = [...document.querySelectorAll("body *")].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.bottom > window.innerHeight + 1 || r.right > window.innerWidth + 1) {
        let clipped = false;
        let anc = el.parentElement;
        while (anc && anc !== document.body) {
          const cs = getComputedStyle(anc);
          if (/(hidden|clip)/.test(cs.overflowX + cs.overflowY)) { clipped = true; break; }
          anc = anc.parentElement;
        }
        if (!clipped) bad.push(`${el.tagName}.${(el.className.baseVal !== undefined ? "" : String(el.className)).slice(0, 40)} ${Math.round(r.width)}x${Math.round(r.height)} @${Math.round(r.x)},${Math.round(r.y)}`);
      }
    }
    return bad.slice(0, 12);
  });

/* ---------- phone: seat standing + speaking ---------- */
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto("http://127.0.0.1:8941/", { waitUntil: "networkidle" }).catch(() => {});
  await page.waitForTimeout(1800);
  const seat = await page.evaluate(() => {
    const el = document.querySelector(".augie-presence");
    const wrap = document.querySelector(".osiris-medallion");
    const r = (wrap ?? el)?.getBoundingClientRect();
    const face = document.querySelector(".augie-presence__face-lights");
    return {
      seatBox: r ? { x: r.x, y: r.y, w: r.width, h: r.height } : null,
      borderRadius: wrap ? getComputedStyle(wrap).borderRadius : null,
      faceLights: face ? [...face.children].map((c) => c.className) : null,
    };
  });
  out.seatStanding = seat;
  await page.screenshot({ path: W + "seat-in-matrix-v2-still-2026-12-14.png" });
  // speaking: drive the bridge
  await page.evaluate(() => {
    const b = window.__rigBridge;
    b.setState("SPEAKING");
    b.setSpeechLevel(0.85);
  });
  await page.waitForTimeout(1100);
  const speaking = await page.evaluate(() => {
    const line = document.querySelector(".augie-presence__mouth-line");
    if (!line) return null;
    const cs = getComputedStyle(line);
    return { opacity: cs.opacity, height: line.getBoundingClientRect().height };
  });
  out.seatSpeaking = speaking;
  await page.screenshot({ path: W + "seat-speaking-still-2026-12-14.png" });
  await page.close();
}

/* ---------- phone: combat, analytics, defense ---------- */
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto("http://127.0.0.1:8941/", { waitUntil: "networkidle" }).catch(() => {});
  await page.waitForTimeout(1500);
  // defense face height (standing layout)
  out.defenseFace = await page.evaluate(() => {
    const el = document.querySelector(".office-deck__defense");
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const toggles = [...el.querySelectorAll(".office-deck__defense-toggle")].map((t) => t.getAttribute("aria-expanded"));
    return { height: Math.round(r.height), toggles };
  });
  // open the Batteries section and capture the opened state
  await page.evaluate(() => {
    const t = [...document.querySelectorAll(".office-deck__defense-toggle")].find((b) => b.textContent.includes("Batteries"));
    t?.click();
  });
  await page.waitForTimeout(500);
  await page.screenshot({ path: W + "deck-defense-open-still-2026-12-14.png" });
  await page.evaluate(() => {
    const t = [...document.querySelectorAll(".office-deck__defense-toggle")].find((b) => b.getAttribute("aria-expanded") === "true");
    t?.click();
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: W + "deck-defense-still-2026-12-14.png" });
  // combat mode
  await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => (x.getAttribute("aria-label") ?? "").startsWith("Combat mode"));
    b?.click();
  });
  await page.waitForTimeout(700);
  out.combat = await page.evaluate(() => ({
    combatClass: document.querySelector(".office-deck-page")?.className.includes("combat") ?? false,
    panels: [...document.querySelectorAll("[aria-label]")]
      .map((e) => e.getAttribute("aria-label"))
      .filter((a) => a && /Offensive|Defensive|Update status|Radar|Defense/i.test(a)),
  }));
  out.combatOverlaps = await overlapScan(page);
  await page.screenshot({ path: W + "deck-combat-still-2026-12-14.png" });
  // analytics box via the open-box event the voice path uses
  await page.evaluate(() => {
    window.dispatchEvent(new CustomEvent("augi:open-box", { detail: { id: "analytics" } }));
  });
  await page.waitForTimeout(900);
  await page.screenshot({ path: W + "deck-analytics-still-2026-12-14.png" });
  await page.close();
}

/* ---------- desktop: window resize + talk-bar dock ---------- */
{
  const page = await browser.newPage({ viewport: { width: 1920, height: 611 } });
  await page.goto("http://127.0.0.1:8941/", { waitUntil: "networkidle" }).catch(() => {});
  await page.waitForTimeout(1500);
  // open the gate log window (a fit-content FloatingWindow)
  const opened = await page.evaluate(() => {
    const doors = [...document.querySelectorAll("button")];
    const gate = doors.find((b) => /gate log/i.test(b.textContent ?? ""));
    if (gate) { gate.click(); return "gate-log-door"; }
    window.dispatchEvent(new CustomEvent("augi:open-box", { detail: { id: "gate-log" } }));
    return "event";
  });
  await page.waitForTimeout(900);
  const winMeasure = async () =>
    page.evaluate(() => {
      const win = document.querySelector(".floating-window");
      if (!win) return null;
      const r = win.getBoundingClientRect();
      const dock = win.querySelector(".floating-window__dock");
      const bar = dock?.querySelector("form, .osiris-medallion__bar-form");
      const grip = win.querySelector(".floating-window__grip, [data-resize], .floating-window__resize");
      return {
        h: Math.round(r.height), w: Math.round(r.width),
        dockChildren: dock ? dock.childElementCount : null,
        barInDock: !!bar,
        gripClass: grip ? grip.className : null,
      };
    });
  out.windowBefore = await winMeasure();
  out.windowOpenedVia = opened;
  // drag the resize grip up-left (shrink both dimensions)
  const gripBox = await page.evaluate(() => {
    const win = document.querySelector(".floating-window");
    if (!win) return null;
    const r = win.getBoundingClientRect();
    return { x: r.right - 8, y: r.bottom - 8 };
  });
  if (gripBox) {
    await page.mouse.move(gripBox.x, gripBox.y);
    await page.mouse.down();
    await page.mouse.move(gripBox.x - 160, gripBox.y - 140, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(400);
  }
  out.windowAfter = await winMeasure();
  out.desktopOverlaps = await overlapScan(page);
  await page.close();
}

/* ---------- phone: window sheet check ---------- */
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto("http://127.0.0.1:8941/", { waitUntil: "networkidle" }).catch(() => {});
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    window.dispatchEvent(new CustomEvent("augi:open-box", { detail: { id: "gate-log" } }));
  });
  await page.waitForTimeout(800);
  out.phoneWindow = await page.evaluate(() => {
    const win = document.querySelector(".floating-window");
    if (!win) return null;
    const r = win.getBoundingClientRect();
    const dock = win.querySelector(".floating-window__dock");
    return { h: Math.round(r.height), w: Math.round(r.width), dockChildren: dock ? dock.childElementCount : null };
  });
  await page.close();
}

console.log(JSON.stringify(out, null, 1));
await browser.close();
server.close();
