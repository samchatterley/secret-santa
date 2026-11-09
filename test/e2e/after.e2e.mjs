// Live updates, the big reveal, thank-yous, past years on the dashboard, offline copies and hint tracking.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startApp, waitText, hasText, click, clickName, signUp, createEvent, guestClaim, sleep } from "./helpers.mjs";

let app;
before(async () => (app = await startApp()));
after(async () => app.stop());

// Everyone joins as a guest and opens their present. Returns pages by name and who each one drew.
async function everyoneJoins(base, path, names) {
  const pages = {};
  const receiverOf = {};
  for (const n of names) {
    pages[n] = await app.person();
    await guestClaim(pages[n], base, path, n);
    await pages[n].click(".gift");
    await sleep(150);
    receiverOf[n] = await pages[n].$eval(".gift-back .receiver", (e) => e.textContent);
  }
  const santaOf = (name) => Object.keys(receiverOf).find((n) => receiverOf[n] === name);
  return { pages, receiverOf, santaOf };
}

// The reveal page checks for news when it becomes visible again; fire that instead of waiting 20s.
const nudge = (page) => page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));

test("new messages appear without reloading, and don't disturb someone typing", async () => {
  const { base, person } = app;
  const org = await person();
  await signUp(org, base, "Ines");
  const path = await createEvent(org, base, { name: "Live", people: ["Ines", "Jon", "Kim"] });
  const { pages, santaOf } = await everyoneJoins(base, path, ["Ines", "Jon", "Kim"]);

  const jon = pages.Jon;
  await jon.type("#msg-santa", "Half-written repl");
  const santa = pages[santaOf("Jon")];
  await santa.type("#msg-recipient", "Socks or a scarf?");
  await santa.locator("#receiver-section .composer button").click();
  await santa.waitForFunction(() => document.querySelector(".thread")?.innerText.includes("Socks or a scarf?"));

  await nudge(jon);
  await waitText(jon, "Socks or a scarf?");
  // Still typing in the same box, with nothing lost.
  assert.equal(await jon.evaluate(() => document.activeElement?.id), "msg-santa");
  await jon.keyboard.type("y");
  assert.equal(await jon.$eval("#msg-santa", (el) => el.value), "Half-written reply");
});

test("organiser hints tracker, then the big reveal for everyone", async () => {
  const { base, person } = app;
  const org = await person();
  await signUp(org, base, "Lena");
  const path = await createEvent(org, base, { name: "Reveal", people: ["Lena", "Max", "Nia"] });
  const { pages, santaOf } = await everyoneJoins(base, path, ["Lena", "Max", "Nia"]);
  await pages.Max.type("#wish", "A good book");
  await click(pages.Max, "Save my hint");
  await waitText(pages.Max, "Saved");

  await org.goto(base + path + "/admin");
  await waitText(org, "1 of 3 have left a gift hint");
  assert.ok(await hasText(org, "Lena, Nia, please add a gift hint"));

  await click(org, "Reveal who had whom");
  await click(org, "Yes, show everyone");
  await waitText(org, "Everyone can see who had whom.");

  // Anyone with the link can look, behind a button.
  const visitor = await person();
  await visitor.goto(base + path);
  await waitText(visitor, "The big reveal");
  assert.ok(!(await hasText(visitor, "→")));
  await click(visitor, "Show who had whom");
  await waitText(visitor, "→");

  // Max now sees who his Santa was.
  await nudge(pages.Max);
  await waitText(pages.Max, "Your Secret Santa was");
  assert.equal(await pages.Max.$eval(".your-santa .receiver", (e) => e.textContent), santaOf("Max"));
});

test("thank-yous after the exchange, and past years on the dashboard", async () => {
  const { base, person } = app;
  const org = await person();
  await signUp(org, base, "Omar");
  const path = await createEvent(org, base, { name: "Last Christmas", people: ["Omar", "Pia", "Rui"], date: "2025-12-24" });
  const { pages, santaOf, receiverOf } = await everyoneJoins(base, path, ["Pia", "Rui"]);

  // Omar joins with his account too.
  await org.goto(base + path);
  await clickName(org, "Omar");
  await click(org, "Join as Omar");
  await org.waitForSelector(".gift");
  await org.click(".gift");
  await sleep(150);
  receiverOf.Omar = await org.$eval(".gift-back .receiver", (e) => e.textContent);
  pages.Omar = org;

  const pia = pages.Pia;
  await waitText(pia, "Say thank you to your Secret Santa");
  await pia.type("#thanks", "Thank you, I love it!");
  await click(pia, "Send thank-you");
  await waitText(pia, "Sent. You can change it");

  const santa = pages[santaOf("Pia")];
  await nudge(santa);
  await waitText(santa, "A thank-you from Pia");
  await waitText(santa, "Thank you, I love it!");

  await org.goto(base + "/");
  await waitText(org, "Past years");
  await waitText(org, `You bought for ${receiverOf.Omar}`);
});

test("a signed-in person can see their match offline", async () => {
  const { base, person } = app;
  const p = await person();
  await signUp(p, base, "Sara");
  const path = await createEvent(p, base, { name: "Offline", people: ["Sara", "Tom", "Una"] });
  await p.goto(base + path);
  await clickName(p, "Sara");
  await click(p, "Join as Sara");
  await p.waitForSelector(".gift");
  await p.click(".gift");
  await sleep(200);
  const receiver = await p.$eval(".gift-back .receiver", (e) => e.textContent);
  await p.evaluate(() => navigator.serviceWorker.ready);

  await p.setOfflineMode(true);
  await p.reload();
  await waitText(p, "You're offline");
  assert.equal(await p.$eval(".gift-back .receiver", (e) => e.textContent), receiver);
  await p.setOfflineMode(false);

  // Signing out removes the copy.
  await p.goto(base + "/account");
  await click(p, "Sign out");
  await waitText(p, "Create an account");
  assert.equal(await p.evaluate(() => Object.keys(localStorage).some((k) => k.startsWith("ss:saved:"))), false);
});

test("gift ideas: switched on by the organiser, found from the hint (canned search in tests)", async () => {
  const { base, person } = app;
  const org = await person();
  await signUp(org, base, "Vera");
  const path = await createEvent(org, base, { name: "Ideas", people: ["Vera", "Wim", "Xia"], budget: 40 });

  // Off by default: the Santa sees no ideas card.
  const { pages, santaOf } = await everyoneJoins(base, path, ["Vera", "Wim", "Xia"]);
  assert.equal(await pages.Wim.$(".ideas-card"), null);

  await org.goto(`${base}/new?edit=${path.split("/")[2]}`);
  await org.waitForSelector("#ideas-card:not([hidden])");
  assert.equal(await org.$eval("#country", (el) => el.value), "CH"); // from CHF
  await org.click("#ideas");
  await org.click("#submit");
  await waitText(org, "Changes saved");

  await pages.Wim.type("#wish", "Anything for my balcony herbs");
  await click(pages.Wim, "Save my hint");
  await waitText(pages.Wim, "Saved");

  const santa = pages[santaOf("Wim")];
  await nudge(santa);
  await waitText(santa, "Stuck on what to get Wim?");
  await click(santa, "Send the elves shopping");
  await waitText(santa, "Gardening gloves");
  const link = await santa.$eval(".idea-name", (a) => [a.href, a.rel]);
  assert.match(link[0], /^https:\/\/www\.jumbo\.ch\//);
  assert.match(link[1], /noopener/);
  assert.ok(await hasText(santa, "Found by the elves (well, an AI)"));
  assert.ok(await hasText(santa, "the shops in Switzerland"));
});

test("no script errors on any page", () => {
  assert.deepEqual(app.errors, []);
});
