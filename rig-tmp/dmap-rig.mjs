// Security Defense Map rig driver: proves the map tiles from
// the real roads, zooms to the street layer's native max (19),
// pins by click, switches to satellite, audits the fit law, and
// takes the stills. Run against the built rig served locally.
import { chromium } from "playwright-core";
import { execFile } from "node:child_process";
const exe =
  process.env.HOME +
  "/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome";
const URL = "http://127.0.0.1:8981/dmap.html";
const browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });

// This sandbox's Chromium cannot CONNECT through the VM's
// egress proxy (ERR_TUNNEL_CONNECTION_FAILED on every external
// host) while curl through the same proxy answers 200. So the
// driver relays the page's external requests: the page still
// asks for the real tile roads by their real URLs, and the
// driver fetches the real bytes from those same roads with
// curl and fulfills them. What is measured — Leaflet standing
// the tiles up, zooming, pinning — is the app's own behavior.
function curlBytes(url) {
  return new Promise((resolve, reject) => {
    execFile(
      "curl",
      ["-s", "-L", "--max-time", "30", "-A", "augie-defense-map-rig", url],
      { encoding: "buffer", maxBuffer: 8 * 1024 * 1024 },
      (err, stdout) => (err ? reject(err) : resolve(stdout)),
    );
  });
}

async function relayRoutes(page) {
  const relay = (contentType) => async (route) => {
    try {
      const body = await curlBytes(route.request().url());
      await route.fulfill({ status: 200, contentType, body });
    } catch {
      await route.abort();
    }
  };
  await page.route("https://tile.openstreetmap.org/**", relay("image/png"));
  await page.route("https://server.arcgisonline.com/**", relay("image/jpeg"));
  await page.route("https://nominatim.openstreetmap.org/**", relay("application/json"));
}

async function tilesLoaded(page) {
  return page.evaluate(() => {
    const imgs = [...document.querySelectorAll(".leaflet-tile")];
    const loaded = imgs.filter((i) => i.complete && i.naturalWidth > 0);
    return { total: imgs.length, loaded: loaded.length, sample: loaded[0]?.src ?? null };
  });
}

async function readout(page) {
  return page.evaluate(() => {
    const el = document.querySelector(".dmap-readout");
    return el ? el.textContent.replace(/\s+/g, " ").trim() : null;
  });
}

async function probe(name, viewport) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
  await relayRoutes(page);
  await page.goto(URL, { waitUntil: "load", timeout: 60000 });
  // The record loads, then the map stands up and tiles arrive.
  await page.waitForSelector(".leaflet-container", { timeout: 30000 });
  await page.waitForFunction(
    () => [...document.querySelectorAll(".leaflet-tile")].some((i) => i.complete && i.naturalWidth > 0),
    undefined,
    { timeout: 45000 },
  );
  await page.waitForTimeout(1200);
  const t1 = await tilesLoaded(page);
  const r1 = await readout(page);

  // Pin by clicking the heart of the map.
  const box = await page.locator(".dmap-map").boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(300);
  const rCursor = await readout(page);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(400);
  const pin = await page.evaluate(() => {
    const el = document.querySelector(".dmap-pin-coords");
    return el ? el.textContent.trim() : null;
  });

  // Zoom to the street layer's native max, one honest click at a time.
  let zoomNow = 0;
  for (let i = 0; i < 12; i++) {
    const text = await readout(page);
    const m = /ZOOM (\d+)/.exec(text ?? "");
    zoomNow = m ? Number(m[1]) : 0;
    if (zoomNow >= 19) break;
    await page.click(".leaflet-control-zoom-in");
    await page.waitForTimeout(450);
  }
  await page.waitForFunction(
    () =>
      [...document.querySelectorAll(".leaflet-tile")].some(
        (i) => i.complete && i.naturalWidth > 0 && i.src.includes("/19/"),
      ),
    undefined,
    { timeout: 60000 },
  ).catch(() => undefined);
  await page.waitForTimeout(600);
  const t19 = await tilesLoaded(page);
  const r19 = await readout(page);
  const z19src = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll(".leaflet-tile")].filter(
      (i) => i.complete && i.naturalWidth > 0,
    );
    return imgs.map((i) => i.src).filter((s) => s.includes("/19/")).length;
  });
  await page.screenshot({ path: `${process.env.HOME}/workspace/defense-map-rig-${name}-zoom19.png` });

  // Satellite layer: Esri tiles answer.
  await page.click("text=Satellite");
  await page.waitForFunction(
    () =>
      [...document.querySelectorAll(".leaflet-tile")].some(
        (i) => i.complete && i.naturalWidth > 0 && i.src.includes("arcgisonline"),
      ),
    undefined,
    { timeout: 45000 },
  ).catch(() => undefined);
  await page.waitForTimeout(800);
  const tSat = await tilesLoaded(page);
  const satSrc = await page.evaluate(
    () =>
      [...document.querySelectorAll(".leaflet-tile")].filter(
        (i) => i.complete && i.naturalWidth > 0 && i.src.includes("arcgisonline"),
      ).length,
  );

  // Fit audit: no element inside the page (Leaflet's own panes
  // excluded — they are the map's machinery) may overflow
  // horizontally; the page itself shows no visible scroll bar.
  const fit = await page.evaluate(() => {
    const root = document.querySelector(".dmap");
    const overflow = [];
    if (root) {
      for (const el of root.querySelectorAll("*")) {
        if (el.closest(".leaflet-container")) continue;
        // A text field's inner scroll is the field's own
        // behavior, not a layout break; the box around it is
        // what the fit law measures.
        if (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT") continue;
        if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0) {
          overflow.push(`${el.tagName}.${el.className} ${el.clientWidth}->${el.scrollWidth}`);
        }
      }
    }
    return {
      pageScrollbar: root ? root.offsetWidth - root.clientWidth : null,
      overflow: overflow.slice(0, 8),
    };
  });

  await page.evaluate(() => {
    const root = document.querySelector(".dmap");
    if (root) root.scrollTop = 0;
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${process.env.HOME}/workspace/defense-map-rig-${name}.png` });
  console.log(
    name,
    JSON.stringify({ t1, r1, rCursor, pin, zoomNow, t19, z19src, r19, satTiles: satSrc, tSat, fit, errors: errors.slice(0, 3) }),
  );
  await page.close();
}

await probe("desktop", { width: 1440, height: 900 });
await probe("phone", { width: 390, height: 844 });
await browser.close();
