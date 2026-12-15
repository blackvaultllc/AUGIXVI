import { chromium } from "playwright-core";
const exe =
  process.env.HOME +
  "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const proxyUrl = new URL(process.env.HTTPS_PROXY || process.env.https_proxy);
const browser = await chromium.launch({
  executablePath: exe,
  proxy: {
    server: proxyUrl.protocol + "//" + proxyUrl.host,
    username: decodeURIComponent(proxyUrl.username),
    password: decodeURIComponent(proxyUrl.password),
  },
});
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.on("console", (msg) => console.log("CONSOLE:", msg.type(), msg.text().slice(0, 200)));
page.on("pageerror", (err) => console.log("PAGEERROR:", String(err).slice(0, 300)));
await page.goto("https://augi.space/avatar", { waitUntil: "load" }).catch((e) => console.log("goto err", String(e).slice(0, 200)));
await page.waitForTimeout(9000);
const info = await page.evaluate(() => ({
  url: location.href,
  title: document.title,
  bodyText: document.body ? document.body.innerText.replace(/\s+/g, " ").slice(0, 600) : null,
  testids: [...document.querySelectorAll("[data-testid]")].map((e) => e.getAttribute("data-testid")),
  rootChildren: document.getElementById("root")?.children.length ?? null,
}));
console.log(JSON.stringify(info, null, 1));
await page.screenshot({ path: "/tmp/gate-debug.png" });
await browser.close();
