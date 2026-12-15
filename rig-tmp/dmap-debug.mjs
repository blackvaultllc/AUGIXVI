import { chromium } from "playwright-core";
const exe =
  process.env.HOME +
  "/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome";
const proxyUrl = new globalThis.URL(process.env.HTTPS_PROXY ?? "");
const browser = await chromium.launch({
  executablePath: exe,
  args: ["--no-sandbox"],
  proxy: {
    server: `${proxyUrl.protocol}//${proxyUrl.host}`,
    username: decodeURIComponent(proxyUrl.username),
    password: decodeURIComponent(proxyUrl.password),
    bypass: "127.0.0.1,localhost",
  },
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("pageerror", (e) => console.log("PAGEERROR:", String(e).slice(0, 300)));
page.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning") console.log("CONSOLE", m.type(), m.text().slice(0, 200));
});
page.on("requestfailed", (r) => console.log("REQFAIL:", r.url().slice(0, 110), r.failure()?.errorText));
await page.goto("http://127.0.0.1:8981/dmap.html", { waitUntil: "load", timeout: 60000 });
await page.waitForTimeout(9000);
const state = await page.evaluate(() => {
  const dmap = document.querySelector(".dmap");
  return {
    dmapText: dmap ? dmap.textContent.replace(/\s+/g, " ").slice(0, 400) : null,
    leaflet: !!document.querySelector(".leaflet-container"),
    tiles: [...document.querySelectorAll(".leaflet-tile")].map((i) => ({
      src: i.src.slice(0, 80),
      ok: i.complete && i.naturalWidth > 0,
    })),
    lsKeys: Object.keys(localStorage),
  };
});
console.log(JSON.stringify(state, null, 1));
await page.screenshot({ path: "/tmp/dmap-debug.png" });
await browser.close();
