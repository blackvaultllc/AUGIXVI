import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2" };
const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p === "/") p = "/win.html";
    const data = await readFile(join("/tmp/win-rig", p));
    res.writeHead(200, { "content-type": MIME[extname(p)] ?? "application/octet-stream" });
    res.end(data);
  } catch { res.writeHead(404); res.end("nf"); }
});
await new Promise((r) => server.listen(8942, r));
const exe = process.env.HOME + "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width: 1920, height: 611 } });
page.on("console", (m) => { if (m.type() === "error") console.log("CONSOLE:", m.text().slice(0, 250)); });
page.on("pageerror", (e) => console.log("PAGEERROR:", String(e).slice(0, 250)));
page.on("requestfailed", (r) => console.log("REQFAIL:", r.url().slice(-60)));
await page.goto("http://127.0.0.1:8942/win.html", { waitUntil: "networkidle" }).catch(() => {});
await page.waitForTimeout(2000);
console.log("root children:", await page.evaluate(() => document.getElementById("root")?.childElementCount));
console.log("windows:", await page.evaluate(() => document.querySelectorAll(".floating-window").length));
await browser.close(); server.close();
