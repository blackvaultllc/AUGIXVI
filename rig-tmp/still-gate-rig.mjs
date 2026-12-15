import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2" };
const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p === "/") p = "/gate.html";
    const data = await readFile(join("/tmp/gate-rig", p));
    res.writeHead(200, { "content-type": MIME[extname(p)] ?? "application/octet-stream" });
    res.end(data);
  } catch { res.writeHead(404); res.end("nf"); }
});
await new Promise((r) => server.listen(8943, r));
const exe = process.env.HOME + "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.on("pageerror", (e) => console.log("PAGEERROR:", String(e).slice(0, 300)));
page.on("console", (m) => { if (m.type() === "error") console.log("CONSOLE:", m.text().slice(0, 200)); });
await page.goto("http://127.0.0.1:8943/gate.html", { waitUntil: "networkidle" }).catch(() => {});
page.on("pageerror", (e) => console.log("PAGEERROR:", String(e).slice(0,250)));
await page.waitForTimeout(2500);
console.log("bodytext:", await page.evaluate(() => document.body.innerText.replace(/\s+/g, " ").trim().slice(0, 200)));
const wall = await page.evaluate(() => !!document.querySelector('[data-testid="login-wall"]'));
console.log("wall:", wall);
if (wall) await page.click('[data-testid="login-wall"]');
await page.waitForTimeout(900);
const probe = await page.evaluate(() => {
  const input = document.querySelector(".login-door__box input");
  const gate = document.querySelector(".login-door__gate");
  return {
    boxOpen: !!input,
    placeholder: input?.getAttribute("placeholder") ?? null,
    gateSpeech: !!document.querySelector('[data-testid="gate-speech"]'),
    leafText: gate
      ? [...gate.querySelectorAll("*")].filter((el) => el.children.length === 0 && el.textContent.trim()).map((el) => el.textContent.trim())
      : [],
    emblem: !!document.querySelector('[data-testid="gate-king-emblem"]'),
  };
});
console.log(JSON.stringify(probe, null, 1));
await page.screenshot({ path: process.env.HOME + "/workspace/gate-voice-still-2026-12-14.png" });
await browser.close(); server.close();
