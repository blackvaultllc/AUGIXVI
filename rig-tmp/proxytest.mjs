import { chromium } from "playwright-core";
const exe = process.env.HOME + "/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell";
const u = new URL(process.env.HTTPS_PROXY);
const browser = await chromium.launch({ executablePath: exe, proxy: { server: u.protocol + "//" + u.host, username: decodeURIComponent(u.username), password: decodeURIComponent(u.password) } });
for (const target of ["https://example.com/", "https://augixvi.blackhatterxvi.workers.dev/avatar"]) {
  const page = await browser.newPage();
  try { const r = await page.goto(target, { waitUntil: "load", timeout: 20000 }); console.log(target, "->", r && r.status()); }
  catch (e) { console.log(target, "ERR", String(e).split("\n")[0]); }
  await page.close();
}
await browser.close();
