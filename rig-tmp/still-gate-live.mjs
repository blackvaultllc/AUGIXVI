import { chromium } from "playwright-core";
const exe = process.env.HOME + "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: exe, args: ["--no-proxy-server"] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto("https://augixvi.blackhatterxvi.workers.dev/avatar", { waitUntil: "networkidle" }).catch(() => {});
page.on("pageerror", (e) => console.log("PAGEERROR:", String(e).slice(0, 250)));
await page.waitForTimeout(30000);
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
await browser.close();
