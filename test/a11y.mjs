// Lighthouse accessibility audit of the main pages, in English and Züritüütsch, on a phone-sized screen.
// Fails if any page scores below MIN_SCORE. Run with: npm run test:a11y
import lighthouse from "lighthouse";
import { startApp, waitText, click, clickName, signUp, createEvent, guestClaim, sleep } from "./e2e/helpers.mjs";

const MIN_SCORE = 100;
const app = await startApp();
const { base, person } = app;
const results = [];

async function audit(page, name, url) {
  const { lhr } = await lighthouse(url, {
    output: "json",
    logLevel: "error",
    onlyCategories: ["accessibility"],
    formFactor: "mobile",
    screenEmulation: { mobile: true, width: 390, height: 844, deviceScaleFactor: 2, disabled: false },
  }, undefined, page);
  const score = Math.round(lhr.categories.accessibility.score * 100);
  const failing = Object.values(lhr.audits)
    .filter((a) => a.score !== null && a.score < 1 && a.scoreDisplayMode === "binary")
    .map((a) => {
      const items = (a.details?.items ?? []).map((i) => `\n          ${i.node?.snippet ?? ""} ${i.node?.explanation?.split("\n")[1] ?? ""}`.trimEnd());
      return `${a.id}: ${a.title}${[...new Set(items)].slice(0, 6).join("")}`;
    });
  results.push({ name, score, failing });
}

let exitCode = 0;
try {
  const visitor = await person();
  await audit(visitor, "landing", `${base}/`);
  await audit(visitor, "sign in", `${base}/login`);
  await audit(visitor, "privacy", `${base}/privacy`);

  const org = await person();
  await signUp(org, base, "Ada");
  const path = await createEvent(org, base, { name: "Audit", people: ["Ada", "Bea", "Cy"], budget: 40, date: "2099-12-24" });
  // Gift ideas on (canned search in tests), so the reveal page is audited with the ideas card filled in.
  await org.goto(`${base}/new?edit=${path.split("/")[2]}`);
  await org.waitForSelector("#ideas-card:not([hidden])");
  await org.click("#ideas");
  await org.click("#submit");
  await waitText(org, "Changes saved");
  for (const name of ["Bea", "Cy"]) {
    const p = await person();
    await guestClaim(p, base, path, name);
    await p.click(".gift");
    await sleep(200);
    await p.type("#wish", "Something for the garden");
    await click(p, "Save my hint");
    await waitText(p, "Saved");
  }

  await audit(org, "dashboard", `${base}/`);
  await audit(org, "set up", `${base}/new`);
  await audit(org, "organiser", `${base}${path}/admin`);
  await audit(visitor, "pick your name", `${base}${path}`);

  // The reveal page needs the account, so join first; Lighthouse then reloads it.
  await org.goto(base + path);
  await clickName(org, "Ada");
  await click(org, "Join as Ada");
  await org.waitForSelector(".gift");
  await org.click(".gift");
  await sleep(200);
  await click(org, "Send the elves shopping");
  await org.waitForSelector(".idea");
  await audit(org, "reveal", `${base}${path}`);

  // The same in Züritüütsch (the choice is remembered on the device).
  await org.click('[data-lang="de"]');
  await waitText(org, "Wichtle");
  await audit(org, "reveal (CH)", `${base}${path}`);
  await audit(org, "dashboard (CH)", `${base}/`);

  for (const r of results) {
    const ok = r.score >= MIN_SCORE;
    if (!ok) exitCode = 1;
    console.log(`${ok ? "ok" : "FAIL"}  ${String(r.score).padStart(3)}  ${r.name}`);
    for (const f of r.failing) console.log(`        ${f}`);
  }
  if (app.errors.length) {
    console.log("script errors:", app.errors);
    exitCode = 1;
  }
} finally {
  await app.stop();
}
process.exit(exitCode);
