// Browser test helpers: start the dev server on a free port, drive Chrome with puppeteer-core.
// Chrome is found via CHROME_PATH, or the normal install location on macOS/Linux.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const root = fileURLToPath(new URL("../..", import.meta.url));

function chromePath() {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  const found = candidates.find((p) => existsSync(p));
  if (!found) throw new Error("Chrome not found. Set CHROME_PATH to run the browser tests.");
  return found;
}

const freePort = () =>
  new Promise((resolve) => {
    const s = createServer();
    s.listen(0, () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });

export async function startApp({ adminEmails = "" } = {}) {
  const port = await freePort();
  const server = spawn(process.execPath, ["dev-server.mjs"], {
    cwd: root,
    // Canned gift ideas, so the tests never call the real search.
    env: { ...process.env, PORT: String(port), ADMIN_EMAILS: adminEmails, IDEAS_FAKE: "1", ANTHROPIC_API_KEY: "" },
    stdio: ["ignore", "pipe", "inherit"],
  });
  await new Promise((resolve, reject) => {
    server.stdout.on("data", (d) => String(d).includes("running") && resolve());
    server.on("exit", (code) => reject(new Error(`dev server exited (${code})`)));
  });
  const browser = await puppeteer.launch({
    executablePath: chromePath(),
    headless: true,
    args: process.env.CI ? ["--no-sandbox"] : [],
  });
  const errors = [];
  const base = `http://localhost:${port}`;

  // A fresh browser profile = a different person.
  async function person({ width = 390, height = 844 } = {}) {
    const page = await (await browser.createBrowserContext()).newPage();
    await page.setViewport({ width, height });
    page.setDefaultTimeout(8000);
    page.on("pageerror", (e) => errors.push(e.message));
    return page;
  }

  async function stop() {
    await browser.close();
    server.kill();
  }

  return { base, person, stop, errors };
}

// Lower-cased, with non-breaking spaces (used in "CHF 40") turned into normal ones.
const text = (page) => page.evaluate(() => document.body.innerText.toLowerCase().replace(/\u00a0/g, " "));

export const waitText = (page, t) =>
  page.waitForFunction(
    (s) => document.body.innerText.toLowerCase().replace(/\u00a0/g, " ").includes(s),
    {},
    t.toLowerCase(),
  );

export async function hasText(page, t) {
  return (await text(page)).includes(t.toLowerCase());
}

export const click = (page, label) => page.locator(`::-p-text(${label})`).click();
export const clickName = (page, name) => page.locator(`.name-btn ::-p-text(${name})`).click();
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let n = 0;
export const email = (name) => `${name.toLowerCase()}.${Date.now()}.${n++}@example.com`;

export async function signUp(page, base, name, address = email(name)) {
  await page.goto(`${base}/login?mode=signup`);
  await page.waitForSelector("#name");
  await page.type("#name", name);
  await page.type("#email", address);
  await page.type("#password", "correct horse");
  await page.click("button[type=submit]");
  await waitText(page, "Save your recovery code");
  await click(page, "I've saved it, continue");
  await waitText(page, `Hi ${name}`);
  return address;
}

// Creates a Secret Santa through the form and returns its path (/e/<id>).
export async function createEvent(page, base, { name, people, budget, currency, date }) {
  await page.goto(`${base}/new`);
  await page.waitForSelector("#setup:not([hidden])");
  await page.type("#name", name);
  if (currency) await page.select("#currency", currency);
  if (budget) await page.type("#budget", String(budget));
  if (date) await page.$eval("#date", (el, v) => (el.value = v), date);
  while ((await page.$$("#people input")).length < people.length) await page.click("#add-person");
  const inputs = await page.$$("#people input");
  for (const [i, n] of people.entries()) await inputs[i].type(n);
  await page.click("#submit");
  await waitText(page, "Names drawn");
  return new URL(await page.$eval(".copy-field input", (el) => el.value)).pathname;
}

export async function guestClaim(page, base, path, name, pin = "1234") {
  await page.goto(base + path);
  await clickName(page, name);
  await page.waitForSelector("#pin2");
  await page.type("#pin", pin);
  await page.type("#pin2", pin);
  await page.click("button[type=submit]");
  await page.waitForSelector(".gift");
}

// Visible text without the (hidden) back of the present or hidden sections.
export const visibleText = (page) =>
  page.evaluate(() => {
    const c = document.body.cloneNode(true);
    c.querySelector(".gift")?.remove();
    c.querySelectorAll("[hidden]").forEach((e) => e.remove());
    return c.textContent;
  });
