// Modification-batch rig, part 1: seat stills (standing +
// speaking), the hamburger window + DNA door path, the
// foods block on Side Two, and the reading-clearance
// measurements (aside + maximized) against the DNA window.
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
const rectOf = (el) => {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) };
};
const overlap = (a, b) => {
  if (!a || !b) return null;
  const w = Math.min(a.right, b.right) - Math.max(a.x, b.x);
  const h = Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y);
  return { w: Math.max(0, w), h: Math.max(0, h), area: Math.max(0, w) * Math.max(0, h) };
};

/* ---------- standing seat still ---------- */
{
  const page = await browser.newPage({ viewport: { width: 1920, height: 611 }, deviceScaleFactor: 2 });
  await page.goto("http://127.0.0.1:8941/", { waitUntil: "networkidle" }).catch(() => {});
  await page.waitForTimeout(2200);
  await page.evaluate(() => {
    const toast = document.querySelector(".maat-sent-pop");
    if (toast) toast.style.display = "none";
  });
  out.standingProbe = await page.evaluate(() => {
    const pres = document.querySelector(".augie-presence");
    const img = document.querySelector(".augie-presence__image");
    return {
      presence: pres?.getAttribute("data-presence"),
      aria: pres?.getAttribute("aria-label"),
      img: img?.getAttribute("src"),
      containment: document.querySelector("#rig-report")?.textContent ?? null,
    };
  });
  const clip = await page.evaluate(() => {
    const el = document.querySelector(".stage-osiris-center");
    const r = el.getBoundingClientRect();
    return { x: Math.max(0, r.x - 70), y: Math.max(0, r.y - 46), width: r.width + 140, height: r.height + 92 };
  });
  await page.screenshot({ path: W + "seat-in-matrix-v2-still-2026-12-14.png", clip });
  await page.close();
}

/* ---------- speaking seat still ---------- */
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
    const canvas = document.querySelector(".augie-presence__canvas");
    const img = document.querySelector(".augie-presence__image");
    return {
      presence: pres?.getAttribute("data-presence"),
      aria: pres?.getAttribute("aria-label"),
      canvas: !!canvas,
      img: img?.getAttribute("src"),
      faceLights: !!document.querySelector(".augie-presence__face-lights"),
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

/* ---------- menu, DNA door, aside, maximized ---------- */
{
  const page = await browser.newPage({ viewport: { width: 1920, height: 1000 } });
  await page.goto("http://127.0.0.1:8941/", { waitUntil: "networkidle" }).catch(() => {});
  await page.waitForTimeout(2000);
  // Hamburger: open the menu, measure its anchor.
  await page.click(".office-deck__menu-button");
  await page.waitForTimeout(500);
  out.menu = await page.evaluate((rectOfSrc) => {
    const btn = document.querySelector(".office-deck__menu-button");
    const menu = document.querySelector(".office-deck__menu");
    const btnR = btn?.getBoundingClientRect();
    const menuR = menu?.getBoundingClientRect();
    const dna = [...document.querySelectorAll(".office-deck__menu .office-deck__opt")].find((o) => o.textContent?.includes("THE DNA AREA"));
    return {
      btn: btnR ? { x: Math.round(btnR.x), y: Math.round(btnR.y), w: Math.round(btnR.width), bottom: Math.round(btnR.bottom) } : null,
      menu: menuR ? { x: Math.round(menuR.x), y: Math.round(menuR.y), w: Math.round(menuR.width), h: Math.round(menuR.height), right: Math.round(menuR.right) } : null,
      viewportW: window.innerWidth,
      dnaDoor: !!dna,
      hasBar: !!document.querySelector(".office-deck__menu-bar"),
    };
  });
  // Click the DNA door in the menu.
  await page.evaluate(() => {
    const dna = [...document.querySelectorAll(".office-deck__menu .office-deck__opt")].find((o) => o.textContent?.includes("THE DNA AREA"));
    dna?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
  await page.waitForTimeout(900);
  out.dnaWindow = await page.evaluate(() => {
    const win = document.querySelector(".floating-window");
    const sides = document.querySelector(".window-dna__sides");
    return {
      open: !!win,
      title: win?.getAttribute("aria-label"),
      sideOne: !!sides && sides.textContent.includes("SIDE ONE"),
      sideTwo: !!sides && sides.textContent.includes("SIDE TWO"),
      asideClass: document.querySelector(".office-deck-page")?.className ?? null,
    };
  });
  // Drag the window over the stage's reading ground, then
  // measure the aside clearance.
  const bar = await page.evaluate(() => {
    const b = document.querySelector(".floating-window__title");
    if (!b) return null;
    const r = b.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  if (bar) {
    await page.mouse.move(bar.x, bar.y);
    await page.mouse.down();
    await page.mouse.move(bar.x + 420, bar.y + 120, { steps: 12 });
    await page.mouse.up();
    await page.waitForTimeout(700);
  }
  out.aside = await page.evaluate((fns) => {
    const disc = document.querySelector(".stage-osiris-center .augie-presence");
    const win = document.querySelector(".floating-window");
    const sides = document.querySelector(".window-dna__sides");
    const stage = document.querySelector(".office-deck__stage-frame");
    const R = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) };
    };
    const OV = (a, b) => {
      if (!a || !b) return null;
      const w = Math.min(a.right, b.right) - Math.max(a.x, b.x);
      const h = Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y);
      return { w: Math.max(0, w), h: Math.max(0, h), area: Math.max(0, w) * Math.max(0, h) };
    };
    const discR = R(disc), winR = R(win), sidesR = R(sides), stageR = R(stage);
    return {
      disc: discR, win: winR, sides: sidesR, stage: stageR,
      discVsWindow: OV(discR, winR),
      discVsSides: OV(discR, sidesR),
      pageClass: document.querySelector(".office-deck-page")?.className ?? null,
    };
  });
  await page.screenshot({ path: "/tmp/rig-aside.png" });
  // Side Two: the hypothesis + the foods block.
  await page.evaluate(() => {
    const tabs = [...document.querySelectorAll(".window-dna__side")];
    const t = tabs.find((x) => x.textContent?.includes("SIDE TWO"));
    t?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
  await page.waitForTimeout(600);
  out.sideTwo = await page.evaluate(() => {
    const view = document.querySelector(".window-dna__theory");
    const text = view?.textContent ?? "";
    return {
      stands: !!view,
      label: text.includes("THEORETICAL HYPOTHESIS — NOT PROVEN"),
      title: text.includes("The Super Soldier / Super Cyber Soldier Hypothesis"),
      foodsHeading: text.includes("FOODS AGAINST THE RECORD"),
      lct: text.includes("LCT GG (the lactase mark)"),
      noConnection: text.includes("NO ESTABLISHED FOOD CONNECTION"),
      brainFog: text.includes("BRAIN FOG"),
      noPorkLine: text.includes("No pork stands anywhere in these lists"),
    };
  });
  await page.screenshot({ path: "/tmp/rig-sidetwo.png" });
  // Maximize the window: the maximized rule.
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll(".floating-window__button")].find((b) => /Maximize/.test(b.getAttribute("aria-label") ?? ""));
    btn?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
  await page.waitForTimeout(900);
  out.maximized = await page.evaluate(() => {
    const disc = document.querySelector(".stage-osiris-center .augie-presence");
    const win = document.querySelector(".floating-window");
    const sides = document.querySelector(".window-dna__sides");
    const stage = document.querySelector(".office-deck__stage-frame");
    const R = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) };
    };
    const OV = (a, b) => {
      if (!a || !b) return null;
      const w = Math.min(a.right, b.right) - Math.max(a.x, b.x);
      const h = Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y);
      return { w: Math.max(0, w), h: Math.max(0, h), area: Math.max(0, w) * Math.max(0, h) };
    };
    const discR = R(disc), winR = R(win), sidesR = R(sides), stageR = R(stage);
    return {
      winClass: win?.className ?? null,
      pageClass: document.querySelector(".office-deck-page")?.className ?? null,
      disc: discR, win: winR, stage: stageR,
      discVsSides: OV(discR, sidesR),
      discOffsetFromStageCorner: discR && stageR ? { dx: discR.x - stageR.x, dyFromBottom: stageR.bottom - discR.bottom } : null,
    };
  });
  await page.screenshot({ path: "/tmp/rig-max.png" });
  await page.close();
}

console.log(JSON.stringify(out, null, 1));
await browser.close();
server.close();
