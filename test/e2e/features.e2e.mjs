// Editing, next year, sharing, anonymous messages, the bought tick box, calendar, deleting an account.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startApp, waitText, hasText, click, clickName, signUp, createEvent, guestClaim, sleep } from "./helpers.mjs";

let app;
before(async () => (app = await startApp()));
after(async () => app.stop());

test("edit: rename without redraw, add a person with confirmation", async () => {
  const { base, person } = app;
  const org = await person();
  await signUp(org, base, "Olivia");
  const path = await createEvent(org, base, { name: "Family 2026", people: ["Olivia", "Mum", "Dad"], date: "2026-12-24" });

  await org.goto(base + path + "/admin");
  await click(org, "Edit details and people");
  await waitText(org, "Edit Family 2026");
  await org.$eval("#budget", (el) => (el.value = "40"));
  await org.click("#submit");
  await waitText(org, "Changes saved.");
  await waitText(org, "CHF 40");

  await click(org, "Edit details and people");
  await org.waitForSelector("#people input");
  await org.click("#add-person");
  const inputs = await org.$$("#people input");
  await inputs[inputs.length - 1].type("Grandma");
  await org.click("#submit");
  await waitText(org, "This needs a new draw");
  await waitText(org, "Adding: Grandma.");
  await click(org, "Save and redraw");
  await waitText(org, "Changes saved and names redrawn");
  await waitText(org, "Grandma");
});

test("copy for next year opens the copy for editing", async () => {
  const { base, person } = app;
  const org = await person();
  await signUp(org, base, "Peter");
  const path = await createEvent(org, base, { name: "Xmas 2026", people: ["Peter", "Ann", "Bob", "Cat"], date: "2026-12-24" });
  await org.goto(base + path + "/admin");
  await click(org, "Copy for next year");
  await waitText(org, "Edit Xmas 2027");
  assert.equal(await org.$eval("#date", (el) => el.value), "2027-12-24");
  await org.click("#submit");
  await waitText(org, "This draw avoids last year's pairs.");
});

test("share box: WhatsApp link and QR code; reminder lists who hasn't looked", async () => {
  const { base, person } = app;
  const org = await person();
  await signUp(org, base, "Quinn");
  const path = await createEvent(org, base, { name: "Office", people: ["Quinn", "Ray", "Sue"] });
  const wa = await org.$eval('a[href^="https://wa.me/"]', (a) => decodeURIComponent(a.href));
  assert.match(wa, /Office/);
  assert.ok(wa.includes(path));
  await click(org, "QR code");
  await org.waitForSelector(".qr svg");

  await org.goto(base + path + "/admin");
  await waitText(org, "Send a reminder");
  assert.ok(await hasText(org, "Quinn, Ray, Sue, please open the link"));
});

test("anonymous questions, bought tick box and calendar", async () => {
  const { base, person } = app;
  const org = await person();
  await signUp(org, base, "Uma");
  const path = await createEvent(org, base, { name: "Trio", people: ["Uma", "Vic", "Wes"], date: "2026-12-24" });

  // Everyone joins as a guest so we can find who has whom.
  const pages = {};
  for (const n of ["Uma", "Vic", "Wes"]) {
    pages[n] = await person();
    await guestClaim(pages[n], base, path, n);
    await pages[n].click(".gift");
    await sleep(200);
  }
  const receiverOf = {};
  for (const n of Object.keys(pages)) receiverOf[n] = await pages[n].$eval(".gift-back .receiver", (e) => e.textContent);
  const santaOfVic = Object.keys(receiverOf).find((n) => receiverOf[n] === "Vic");

  const santa = pages[santaOfVic];
  await santa.type(".composer textarea", "What size are you?");
  await santa.locator("#receiver-section .composer button").click();
  await santa.waitForFunction(() => document.querySelector(".thread")?.innerText.includes("What size are you?"));

  // Vic sees it from "your Secret Santa" and answers. Reload to pick up the message.
  const vic = pages.Vic;
  await vic.goto(base + path);
  await clickName(vic, "Vic");
  await vic.waitForSelector("#pin");
  await vic.type("#pin", "1234");
  await vic.click("button[type=submit]");
  await waitText(vic, "What size are you?");
  assert.ok(!(await hasText(vic, `${santaOfVic.toLowerCase()}: what size`)));
  const replyBox = await vic.$$(".composer textarea");
  await replyBox[replyBox.length - 1].type("Medium, thanks!");
  const sendButtons = await vic.$$(".composer button");
  await sendButtons[sendButtons.length - 1].click();
  await waitText(vic, "Medium, thanks!");

  // Bought tick box persists.
  await santa.click(".check input");
  await sleep(300);
  await santa.reload();
  await clickName(santa, santaOfVic);
  await santa.waitForSelector("#pin");
  await santa.type("#pin", "1234");
  await santa.click("button[type=submit]");
  await santa.waitForSelector(".gift.open");
  assert.equal(await santa.$eval(".check input", (i) => i.checked), true);
  await waitText(santa, "Medium, thanks!");

  // Calendar button exists for dated events.
  assert.ok(await hasText(santa, "Add to calendar"));
});

test("delete account from the account page", async () => {
  const { base, person } = app;
  const p = await person();
  await signUp(p, base, "Zoe");
  await p.goto(base + "/account");
  await p.locator(".danger-zone button").click();
  await p.waitForSelector("#current3");
  await p.type("#current3", "correct horse");
  await click(p, "Yes, delete everything");
  await waitText(p, "Create an account");
});

test("privacy page in both languages", async () => {
  const { base, person } = app;
  const p = await person();
  await p.goto(base + "/");
  await click(p, "Privacy");
  await waitText(p, "What's stored");
  await p.click('[data-lang="de"]');
  await waitText(p, "Was gspeicheret wird");
});

test("no script errors on any page", () => {
  assert.deepEqual(app.errors, []);
});
