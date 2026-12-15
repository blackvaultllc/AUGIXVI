// Gate fix rig (owner orders 2026-12-14 15:51 + 15:53 CST):
// measure the LIVE gate at phone (390x844) and desktop
// (1920x611): one screen, no medallion, emblem + bubble
// compose with no overlap and no cut text, bubble carries
// the new gate word. Phone still saved for the owner.
import { chromium } from "playwright-core";

const exe =
  process.env.HOME +
  "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: exe });

const EXPECTED_GREETING =
  "The assistant watches this gate, under the name of Chukwu, who is named first in all things. To sign in, speak the name of Chukwu first, then your name and your password.";

async function measure(width, height, label, stillPath) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto("http://127.0.0.1:8939/avatar", { waitUntil: "networkidle" }).catch(() => {});
  await page.waitForSelector('[data-testid="gate-speech"]', { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(1200);
  const m = await page.evaluate(() => {
    const box = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom };
    };
    const speech = document.querySelector('[data-testid="gate-speech"]');
    const gate = document.querySelector(".login-door__gate");
    return {
      docScrollW: document.documentElement.scrollWidth,
      docScrollH: document.documentElement.scrollHeight,
      medallion: document.querySelector('[data-testid="gate-amadioha"]') !== null,
      watcherClass: document.querySelector(".login-door__watcher") !== null,
      emblem: box('[data-testid="gate-king-emblem"]'),
      speech: box('[data-testid="gate-speech"]'),
      speechText: speech ? speech.textContent.replace(/\s+/g, " ").trim() : null,
      gateChildren: gate ? [...gate.children].map((c) => c.className || c.tagName) : null,
    };
  });
  const overlap = (a, b) =>
    a && b
      ? Math.max(0, Math.min(a.right, b.right) - Math.max(a.x, b.x)) *
        Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y))
      : null;
  console.log(
    JSON.stringify(
      {
        label,
        viewport: `${width}x${height}`,
        oneScreen:
          m.docScrollW <= width && m.docScrollH <= height,
        docScroll: `${m.docScrollW}x${m.docScrollH}`,
        medallionPresent: m.medallion,
        watcherClassPresent: m.watcherClass,
        emblem: m.emblem,
        speech: m.speech,
        emblemSpeechOverlapPx2: overlap(m.emblem, m.speech),
        greetingExact: m.speechText !== null && m.speechText.includes(EXPECTED_GREETING),
        speechText: m.speechText,
        gateChildren: m.gateChildren,
      },
      null,
      1,
    ),
  );
  if (stillPath) await page.screenshot({ path: stillPath });
  await page.close();
}

await measure(390, 844, "phone", process.env.HOME + "/workspace/gate-fixed-still-2026-12-14.png");
await measure(1920, 611, "desktop", null);
await browser.close();
console.log("rig done");
