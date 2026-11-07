// Site admin: overview, any organiser page, the full draw, backups.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startApp, waitText, hasText, click, signUp, createEvent, guestClaim, email } from "./helpers.mjs";

let app;
const bossEmail = email("boss");
before(async () => (app = await startApp({ adminEmails: bossEmail })));
after(async () => app.stop());

test("normal organisers get no admin tools; the site admin sees everything", async () => {
  const { base, person } = app;
  const alex = await person();
  await signUp(alex, base, "Alex");
  assert.equal(await hasText(alex, "Site admin"), false);
  const path = await createEvent(alex, base, { name: "Alex's Family", people: ["Alex", "Mum", "Dad"] });
  await alex.goto(base + path + "/admin");
  await waitText(alex, "never shows who drew whom");
  assert.equal(await hasText(alex, "Show all matches"), false);
  await alex.goto(base + "/site-admin");
  await waitText(alex, "Only the organiser can open this page.");

  const mum = await person();
  await guestClaim(mum, base, path, "Mum");
  await mum.type("#wish", "Gardening gloves");
  await click(mum, "Save my hint");
  await waitText(mum, "Saved!");

  const boss = await person();
  await signUp(boss, base, "Boss", bossEmail);
  await click(boss, "Site admin");
  await waitText(boss, "Secret Santas (1)");
  await waitText(boss, "Accounts (2)");
  await boss.type("input[type=text]", "zzz");
  await waitText(boss, "Secret Santas (0)");
  await boss.$eval("input[type=text]", (el) => (el.value = ""));
  await boss.type("input[type=text]", "alex");
  await waitText(boss, "Secret Santas (1)");
  await waitText(boss, "Download backup");

  await click(boss, "Open");
  await waitText(boss, "Organised by Alex");
  await click(boss, "Show all matches");
  await waitText(boss, "Gardening gloves");
  assert.equal((await boss.$$(".admin-item strong")).length, 6);
});

test("no script errors on any page", () => {
  assert.deepEqual(app.errors, []);
});
