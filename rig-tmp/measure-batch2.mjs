// Modification-batch rig, part 2: combat-mode real
// actions, the phone form (menu window + clearance), and
// the no-clipped-words audit across the deck's boxes.
import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2", ".mp4": "video/mp4" };
const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p === "/" || p === "/index.html") p = "/index.html";
    const data = await readFile(join("/tmp/deck-rig", p));
    res.writeHead(200, { "content-type": MIME[extname(p)] ?? "application/octet-stream" });
    res.end(data);
  } catch { res.writeHead(404); res.end("nf"); }
});
await new Promise((r) => server.listen(8941, r));
const exe = process.env.HOME + "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: exe });
const W = process.env.HOME + "/workspace/";
const out = {};

const clipAudit = () => {
  const bad = [];
  document.querySelectorAll("body *").forEach((el) => {
    const cs = getComputedStyle(el);
    if (cs.textOverflow !== "ellipsis") return;
    if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
      bad.push(`${el.className} :: ${el.textContent?.slice(0, 60)}`);
    }
  });
  // Also: nowrap text whose scroll box exceeds its client box
  // while an ancestor clips it (words cut, no ellipsis shown).
  const cut = [];
  document.querySelectorAll("body *").forEach((el) => {
    const cs = getComputedStyle(el);
    if (cs.whiteSpace !== "nowrap") return;
    if (el.children.length > 0) return;
    if (el.scrollWidth > el.clientWidth + 1) {
      let anc = el.parentElement;
      let clipped = false;
      while (anc && anc !== document.body) {
        const acs = getComputedStyle(anc);
        if (/(hidden|clip)/.test(acs.overflowX)) { clipped = true; break; }
        anc = anc.parentElement;
      }
      if (clipped) cut.push(`${el.className} :: ${el.textContent?.slice(0, 60)}`);
    }
  });
  return { ellipsisClipping: bad, nowrapCut: cut };
};

/* ---------- combat mode: real actions ---------- */
{
  const page = await browser.newPage({ viewport: { width: 1920, height: 1000 } });
  await page.goto("http://127.0.0.1:8941/", { waitUntil: "networkidle" }).catch(() => {});
  await page.waitForTimeout(2000);
  // Enter combat on the voice path's own road.
  await page.evaluate(() => {
    window.dispatchEvent(new CustomEvent("augi:combat-mode", { detail: { on: true } }));
  });
  await page.waitForTimeout(800);
  out.combat = await page.evaluate(() => {
    const page_ = document.querySelector(".office-deck-page");
    const panels = [...document.querySelectorAll(".office-deck__panel")].map((p) => p.getAttribute("aria-label") ?? p.querySelector("h2")?.textContent ?? "");
    const offensive = [...document.querySelectorAll(".office-deck__cmdbar")].map((b) => b.getAttribute("aria-label"));
    const protocolX = [...document.querySelectorAll(".office-deck__row")].filter((r) => r.textContent?.includes("PROTOCOL X")).map((r) => r.textContent?.replace(/\s+/g, " ").slice(0, 120));
    return { pageClass: page_?.className ?? null, panels, cmdbars: offensive, protocolX };
  });
  await page.screenshot({ path: W + "deck-combat-still-2026-12-14.png", fullPage: false });
  // Click a real door in the Offensive cmdbar: Open Radar.
  out.combatAction = await page.evaluate(() => {
    const before = document.querySelector(".office-deck__stage-window")?.getAttribute("aria-label") ?? null;
    const btn = [...document.querySelectorAll(".office-deck__cmdbar .office-deck__cmd")].find((b) => b.textContent?.trim() === "Open Radar");
    btn?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    return { before, clicked: !!btn };
  });
  await page.waitForTimeout(700);
  out.combatAction.after = await page.evaluate(() => {
    const win = document.querySelector(".office-deck__stage-window");
    return {
      openBox: win?.getAttribute("aria-label") ?? null,
      chipOrWindow: !!win,
      heading: win?.querySelector(".office-deck__heading")?.textContent?.replace(/\s+/g, " ").slice(0, 80) ?? null,
    };
  });
  // Stand down from the Defensive/Offensive cmdbar.
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll(".office-deck__cmdbar .office-deck__cmd")].find((b) => b.textContent?.includes("Stand Down"));
    btn?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
  await page.waitForTimeout(700);
  out.standDown = await page.evaluate(() => document.querySelector(".office-deck-page")?.className ?? null);
  out.clipDesktop = await page.evaluate(clipAudit);
  await page.close();
}

/* ---------- phone form ---------- */
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto("http://127.0.0.1:8941/", { waitUntil: "networkidle" }).catch(() => {});
  await page.waitForTimeout(2000);
  out.phoneBase = await page.evaluate(() => ({
    containment: document.querySelector("#rig-report")?.textContent ?? null,
    pageClass: document.querySelector(".office-deck-page")?.className ?? null,
  }));
  // Open the menu on the phone: it must stand as a window
  // under the three lines, inside the viewport.
  const menuBtn = await page.$(".office-deck__menu-button");
  if (menuBtn) {
    await menuBtn.click();
    await page.waitForTimeout(600);
  }
  out.phoneMenu = await page.evaluate(() => {
    const btn = document.querySelector(".office-deck__menu-button");
    const menu = document.querySelector(".office-deck__menu");
    const b = btn?.getBoundingClientRect();
    const m = menu?.getBoundingClientRect();
    const dna = [...document.querySelectorAll(".office-deck__menu .office-deck__opt")].find((o) => o.textContent?.includes("THE DNA AREA"));
    return {
      btn: b ? { x: Math.round(b.x), bottom: Math.round(b.bottom) } : null,
      menu: m ? { x: Math.round(m.x), y: Math.round(m.y), w: Math.round(m.width), right: Math.round(m.right) } : null,
      viewportW: window.innerWidth,
      dnaDoor: !!dna,
    };
  });
  await page.screenshot({ path: "/tmp/rig-phone-menu.png" });
  // DNA door on the phone.
  await page.evaluate(() => {
    const dna = [...document.querySelectorAll(".office-deck__menu .office-deck__opt")].find((o) => o.textContent?.includes("THE DNA AREA"));
    dna?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
  await page.waitForTimeout(900);
  out.phoneDna = await page.evaluate(() => {
    const win = document.querySelector(".floating-window");
    const disc = document.querySelector(".stage-osiris-center .augie-presence");
    const R = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) };
    };
    return {
      open: !!win,
      winClass: win?.className ?? null,
      win: R(win),
      disc: R(disc),
      sides: !!document.querySelector(".window-dna__sides"),
      pageClass: document.querySelector(".office-deck-page")?.className ?? null,
      atDiscCenter: (() => {
        const d = document.querySelector(".stage-osiris-center .augie-presence");
        if (!d) return null;
        const r = d.getBoundingClientRect();
        const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        let n = el;
        while (n && !(n.classList && n.classList.contains("floating-window"))) n = n.parentElement;
        return { hit: el ? el.className.toString().slice(0, 60) : null, insideSheet: !!n };
      })(),
    };
  });
  await page.screenshot({ path: "/tmp/rig-phone-dna.png" });
  out.clipPhone = await page.evaluate(clipAudit);
  await page.close();
}

console.log(JSON.stringify(out, null, 1));
await browser.close();
server.close();
