// Deck visuals-pass measurement: the standing one-screen /
// zero-overlap proof PLUS the tile-overflow probe (no tile
// value or label may exceed its box — the mid-word cut law)
// and the readability probe (computed font sizes of the
// panel text classes on both forms).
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
  } catch {
    res.writeHead(404); res.end("nf");
  }
});
await new Promise((r) => server.listen(8932, r));

const exe = process.env.HOME + "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: exe });

async function measure(width, height, label) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto("http://127.0.0.1:8932/", { waitUntil: "networkidle" }).catch(() => {});
  await page.waitForTimeout(1500);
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
    const emblem = box(".office-deck__stage-frame .king-emblem-living");
    const corner = box(".office-deck__brand-mark .king-emblem-living");
    const agamoss = box(".office-deck__agamoss-front");
    const figure = box(".augie-presence");
    const face = box(".osiris-medallion__face");
    const bar = box(".osiris-medallion__bar");
    const cluster = box(".voice-cluster");
    const topbar = box(".office-deck__topbar");
    const stageTop = box(".stage-top-bar");
    const toast = box(".maat-sent-pop");
    const dock = box(".office-deck__dock");
    const roster = box('[aria-label="The full roster of the system"]');
    const frame = box(".office-deck__stage-frame");
    const report = document.getElementById("rig-report")?.textContent ?? "(no report)";
    // TILE PROBE: every tile value/label must fit its box
    // whole — scrollWidth beyond clientWidth means a cut.
    const tiles = [];
    document.querySelectorAll(".office-deck__tile").forEach((t) => {
      const v = t.querySelector(".office-deck__tile-value");
      const l = t.querySelector(".office-deck__tile-label");
      tiles.push({
        label: l?.textContent ?? "?",
        value: v?.textContent ?? "?",
        valueFits: v ? v.scrollWidth <= v.clientWidth + 1 : null,
        labelFits: l ? l.scrollWidth <= l.clientWidth + 1 : null,
        valueW: v?.clientWidth ?? null,
        valueScrollW: v?.scrollWidth ?? null,
      });
    });
    // READABILITY PROBE: computed sizes of the panel text.
    const sizeOf = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      return parseFloat(getComputedStyle(el).fontSize);
    };
    const sizes = {
      note: sizeOf(".office-deck__note"),
      rowLabel: sizeOf(".office-deck__row-label"),
      rowValue: sizeOf(".office-deck__row-value"),
      rowNote: sizeOf(".office-deck__row-note"),
      tileLabel: sizeOf(".office-deck__tile-label"),
      tileValue: sizeOf(".office-deck__tile-value"),
      tileSub: sizeOf(".office-deck__tile-sub"),
      meterLabel: sizeOf(".office-deck__meter-label"),
      pathLabel: sizeOf(".office-deck__path-label"),
      shelfTitle: sizeOf(".office-deck__shelf-title"),
      barRow: sizeOf(".office-deck__bar-row"),
      heading: sizeOf(".office-deck__heading"),
      godRole: sizeOf(".office-deck__god-role"),
      seatPost: sizeOf(".office-deck__seat-post"),
    };
    // HORIZONTAL CLIP PROBE: no panel may overflow sideways.
    let panelClip = 0;
    document.querySelectorAll(".office-deck__panel").forEach((p) => {
      if (p.scrollWidth > p.clientWidth + 1) panelClip++;
    });
    return {
      viewport: { w: window.innerWidth, h: window.innerHeight },
      docScroll: { w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight },
      bodyScroll: { w: document.body.scrollWidth, h: document.body.scrollHeight },
      emblem, corner, figure, face, bar, cluster, topbar, stageTop, toast, dock, roster, frame, agamoss,
      overlaps: {
        emblem_x_bar: overlap(emblem, bar),
        figure_x_bar: overlap(figure, bar),
        agamoss_x_bar: overlap(agamoss, bar),
        agamoss_x_dock: overlap(agamoss, dock),
        figure_x_stageTop: overlap(figure, stageTop),
        corner_x_mode: overlap(corner, box(".office-deck__mode")),
        cluster_x_topbar: overlap(cluster, topbar),
        toast_x_topbar: overlap(toast, topbar),
        stageTop_x_topbar: overlap(stageTop, topbar),
        dock_x_roster: overlap(dock, roster),
        emblem_x_stageTop: overlap(emblem, stageTop),
      },
      tiles,
      sizes,
      panelClip,
      containment: report,
    };
  });
  console.log(`\n=== ${label} ${width}x${height} ===`);
  console.log(JSON.stringify(out, null, 1));
  await page.close();
}

await measure(1920, 611, "desktop");
await measure(390, 844, "phone");
await browser.close();
server.close();
