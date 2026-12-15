// Gate still from the REAL production build (.output),
// served locally: phone form, tap the wall, the plain box
// opens — emblem + field, no text anywhere on the face.
import { chromium } from "playwright-core";
const exe = process.env.HOME + "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto("http://127.0.0.1:8939/avatar", { waitUntil: "networkidle" }).catch(() => {});
await page.waitForTimeout(1800);
const before = await page.evaluate(() => ({
  emblem: !!document.querySelector('[data-testid="gate-king-emblem"]'),
  bodyText: document.body.innerText.replace(/\s+/g, " ").trim().slice(0, 200),
}));
await page.click('[data-testid="login-wall"]');
await page.waitForTimeout(700);
const after = await page.evaluate(() => {
  const input = document.querySelector(".login-door__box input");
  return {
    boxOpen: !!input,
    placeholder: input?.getAttribute("placeholder"),
    visibleText: [...document.querySelectorAll(".login-door__gate *")]
      .filter((el) => el.children.length === 0 && el.textContent.trim().length > 0)
      .map((el) => el.textContent.trim()),
  };
});
console.log(JSON.stringify({ before, after }, null, 1));
await page.screenshot({ path: process.env.HOME + "/workspace/gate-voice-still-2026-12-14.png" });
await browser.close();
