// Main journeys in a real browser: accounts, guests, the present, the organiser page, languages.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startApp, waitText, hasText, click, clickName, signUp, createEvent, guestClaim, visibleText, email, sleep } from "./helpers.mjs";

let app;
before(async () => (app = await startApp()));
after(async () => app.stop());

test("organiser signs up, creates, joins with their account and leaves a hint", async () => {
  const { base, person } = app;
  const sam = await person();
  await sam.goto(base + "/");
  await waitText(sam, "Create an account");
  await signUp(sam, base, "Sam");

  const path = await createEvent(sam, base, { name: "Friends Christmas", people: ["Sam", "Alex", "Jo"], budget: 30, currency: "GBP" });
  await click(sam, "Pick my name");
  await clickName(sam, "Sam");
  await click(sam, "Join as Sam");
  await sam.waitForSelector(".gift");

  // Nothing names the receiver until the present is opened.
  assert.doesNotMatch(await visibleText(sam), /Alex|Jo\b/);
  await sam.click(".gift");
  await sam.waitForFunction(() => !document.querySelector("#receiver-section").hidden);
  assert.match(await visibleText(sam), /(Alex|Jo)'s gift hint/);

  await sam.type("#wish", "Board games please! https://www.galaxus.ch/en/s1/product/123");
  await click(sam, "Save my hint");
  await waitText(sam, "Saved! Your Secret Santa can see it now.");

  await sam.goto(base + "/");
  await waitText(sam, "You're Sam");
  await waitText(sam, "£30");

  // Coming back: straight to the match, present already open.
  await sam.goto(base + path);
  await sam.waitForSelector(".gift.open");
});

test("guest with a PIN, then moves the name to a new account", async () => {
  const { base, person } = app;
  const org = await person();
  await signUp(org, base, "Olivia");
  const path = await createEvent(org, base, { name: "Family", people: ["Olivia", "Mum", "Dad"] });

  const mum = await person();
  await guestClaim(mum, base, path, "Mum");
  assert.equal(await mum.$eval(".gift", (g) => g.classList.contains("open")), false);
  await mum.click(".gift");
  await sleep(300);

  await mum.goto(`${base}/login?mode=signup&next=${encodeURIComponent(path)}`);
  await mum.waitForSelector("#name");
  await mum.type("#name", "Mum");
  await mum.type("#email", email("mum"));
  await mum.type("#password", "another password");
  await mum.click("button[type=submit]");
  await waitText(mum, "Save your recovery code");
  await click(mum, "I've saved it, continue");
  await waitText(mum, "Who are you?");
  await clickName(mum, "Mum");
  await mum.waitForSelector("#pin");
  await mum.type("#pin", "1234");
  await mum.click("button[type=submit]");
  await mum.waitForSelector(".gift.open"); // remembered from the first visit
  await click(mum, "Save to my account");
  await waitText(mum, "Saved! You'll find this on your dashboard.");

  // Someone else picking Mum is told it's an account.
  const other = await person();
  await other.goto(base + path);
  await clickName(other, "Mum");
  await waitText(other, "Mum has joined with an account");

  // The organiser sees it; others can't open the organiser page.
  await org.goto(base + path + "/admin");
  await waitText(org, "Joined with an account");
  await mum.goto(base + path + "/admin");
  await waitText(mum, "Only the organiser can open this page.");
});

test("language switch, sign out and sign in again", async () => {
  const { base, person } = app;
  const p = await person();
  const address = await signUp(p, base, "Lena");
  await p.goto(base + "/account");
  await waitText(p, "Your account");
  await p.click('[data-lang="de"]');
  await waitText(p, "Dis Konto");
  assert.equal(await p.evaluate(() => document.documentElement.lang), "gsw-CH");
  await click(p, "Abmälde");
  await waitText(p, "Konto erstelle");
  await p.click('[data-lang="en"]');

  await p.goto(base + "/login");
  await p.type("#email", address.toUpperCase());
  await p.type("#password", "wrong password");
  await p.click("button[type=submit]");
  await waitText(p, "Wrong email or password.");
  await p.$eval("#password", (el) => (el.value = ""));
  await p.type("#password", "correct horse");
  await p.click("button[type=submit]");
  await waitText(p, "Hi Lena");
  assert.ok(await hasText(p, "sleep"), "shows the Christmas countdown");
});

test("no script errors on any page", () => {
  assert.deepEqual(app.errors, []);
});
