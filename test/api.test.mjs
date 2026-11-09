import { test } from "node:test";
import assert from "node:assert/strict";
import { createApi, memoryAdapter, MAX_FAILED_PINS, MAX_FAILED_LOGINS } from "../lib/api.mjs";
import { IdeasError } from "../lib/ideas.mjs";

// One shared server; each browser() keeps its own session cookie.
function server(options) {
  const api = createApi(memoryAdapter(), options);
  const browser = () => {
    let cookie = "";
    const call = async (method, path, body, { headers = {} } = {}) => {
      const h = { "content-type": "application/json", ...headers };
      if (cookie) h.cookie = cookie;
      const res = await api(
        new Request(`https://test.example/api/${path}`, { method, headers: h, body: body ? JSON.stringify(body) : undefined }),
      );
      const set = res.headers.get("set-cookie");
      if (set) cookie = set.split(";")[0].endsWith("=") ? "" : set.split(";")[0];
      return { status: res.status, body: await res.json(), setCookie: set };
    };
    call.signup = async (name, email = `${name.toLowerCase()}@example.com`, password = "correct horse") => {
      const res = await call("POST", "auth/signup", { name, email, password });
      assert.equal(res.status, 201, JSON.stringify(res.body));
      return res.body;
    };
    return call;
  };
  return { browser };
}

const newEvent = {
  name: "Christmas 2026",
  budget: 50,
  date: "2026-12-24",
  participants: ["Anna", "Ben", "Clara", "Dario"],
  exclusions: [[0, 1]],
};

async function setup(eventBody = newEvent) {
  const { browser } = server();
  const organiser = browser();
  await organiser.signup("Olivia");
  const { id } = (await organiser("POST", "events", eventBody)).body;
  const people = (await organiser("GET", `events/${id}`)).body.participants;
  return { browser, organiser, id, people };
}

// ---------- accounts ----------

test("signup, login, logout and session cookie", async () => {
  const { browser } = server();
  const b = browser();
  assert.deepEqual((await b("GET", "me")).body, { user: null, features: { ideas: false } });

  const res = await b("POST", "auth/signup", { name: "Sam", email: " Sam@Example.com ", password: "correct horse" });
  assert.equal(res.status, 201);
  assert.equal(res.body.user.email, "sam@example.com");
  assert.match(res.body.recoveryCode, /^[A-Z2-9]{4}(-[A-Z2-9]{4}){3}$/);
  assert.match(res.setCookie, /HttpOnly/);
  assert.match(res.setCookie, /SameSite=Lax/);
  assert.match(res.setCookie, /Secure/);
  assert.equal((await b("GET", "me")).body.user.name, "Sam");

  assert.equal((await browser()("POST", "auth/signup", { name: "X", email: "SAM@example.com", password: "whatever12" })).body.error, "email_taken");

  await b("POST", "auth/logout", {});
  assert.equal((await b("GET", "me")).body.user, null);

  assert.equal((await b("POST", "auth/login", { email: "sam@example.com", password: "nope nope" })).status, 401);
  assert.equal((await b("POST", "auth/login", { email: "nobody@example.com", password: "nope nope" })).body.error, "bad_credentials");
  assert.equal((await b("POST", "auth/login", { email: "SAM@example.com", password: "correct horse" })).status, 200);
  assert.equal((await b("GET", "me")).body.user.name, "Sam");
});

test("signup validation", async () => {
  const b = server().browser();
  const cases = [
    [{ name: "", email: "a@b.co", password: "12345678" }, "invalid_display_name"],
    [{ name: "A", email: "not-an-email", password: "12345678" }, "invalid_email"],
    [{ name: "A", email: "a@b.co", password: "short" }, "weak_password"],
  ];
  for (const [body, error] of cases) assert.equal((await b("POST", "auth/signup", body)).body.error, error);
});

test("login locks after too many wrong passwords", async () => {
  const { browser } = server();
  await browser().signup("Sam");
  const b = browser();
  for (let i = 0; i < MAX_FAILED_LOGINS; i++) await b("POST", "auth/login", { email: "sam@example.com", password: "wrong pass" });
  const res = await b("POST", "auth/login", { email: "sam@example.com", password: "correct horse" });
  assert.equal(res.status, 429);
  assert.equal(res.body.error, "too_many_attempts");
});

test("recovery code resets the password and signs out other sessions", async () => {
  const { browser } = server();
  const laptop = browser();
  const { recoveryCode } = await laptop.signup("Sam");
  const phone = browser();

  assert.equal((await phone("POST", "auth/recover", { email: "sam@example.com", code: "AAAA-BBBB-CCCC-DDDD", password: "new password" })).body.error, "bad_recovery");
  const res = await phone("POST", "auth/recover", { email: "sam@example.com", code: recoveryCode.toLowerCase(), password: "new password" });
  assert.equal(res.status, 200);
  assert.notEqual(res.body.recoveryCode, recoveryCode);

  assert.equal((await laptop("GET", "me")).body.user, null); // signed out
  assert.equal((await phone("GET", "me")).body.user.name, "Sam");
  assert.equal((await browser()("POST", "auth/login", { email: "sam@example.com", password: "correct horse" })).status, 401);
  assert.equal((await browser()("POST", "auth/login", { email: "sam@example.com", password: "new password" })).status, 200);
  // The old code is used up.
  assert.equal((await browser()("POST", "auth/recover", { email: "sam@example.com", code: recoveryCode, password: "another one" })).status, 401);
});

test("change password and new recovery code need the current password", async () => {
  const { browser } = server();
  const b = browser();
  await b.signup("Sam");
  assert.equal((await b("POST", "auth/change", { current: "wrong", password: "new password" })).body.error, "bad_password");
  assert.equal((await b("POST", "auth/change", { current: "correct horse", password: "new password" })).status, 200);
  const res = await b("POST", "auth/change", { current: "new password", newRecoveryCode: true });
  assert.match(res.body.recoveryCode, /^[A-Z2-9-]{19}$/);
  assert.equal((await browser()("POST", "auth/login", { email: "sam@example.com", password: "new password" })).status, 200);
  assert.equal((await browser()("POST", "auth/change", { current: "x" })).status, 401);
});

test("rejects cross-site writes", async () => {
  const b = server().browser();
  const res = await b("POST", "auth/login", { email: "a@b.co", password: "x" }, { headers: { origin: "https://evil.example" } });
  assert.equal(res.status, 403);
});

// ---------- events ----------

test("creating an event needs an account", async () => {
  const b = server().browser();
  assert.equal((await b("POST", "events", newEvent)).body.error, "sign_in_required");
});

test("guest flow: claim with PIN, reveal, lockout, organiser reset", async () => {
  const { browser, organiser, id, people } = await setup();
  const guest = browser();
  const [anna, ben] = people;

  const event = await guest("GET", `events/${id}`);
  assert.equal(event.status, 200);
  assert.equal(event.body.me, null);
  assert.equal(JSON.stringify(event.body).includes("assignments"), false);
  assert.equal(JSON.stringify(event.body).includes("ownerId"), false);

  const claimed = await guest("POST", `events/${id}/claim`, { pid: anna.id, pin: "1234" });
  assert.equal(claimed.status, 200);
  assert.equal(claimed.body.you, "Anna");
  assert.equal(claimed.body.account, false);
  assert.notEqual(claimed.body.receiver, "Anna");
  assert.notEqual(claimed.body.receiver, "Ben"); // excluded couple

  assert.equal((await guest("POST", `events/${id}/claim`, { pid: anna.id, pin: "9999" })).status, 409);
  assert.equal((await guest("POST", `events/${id}/reveal`, { pid: anna.id, pin: "1234" })).body.receiver, claimed.body.receiver);
  assert.equal((await guest("POST", `events/${id}/reveal`, { pid: ben.id, pin: "1234" })).status, 404);

  const wrong = await guest("POST", `events/${id}/reveal`, { pid: anna.id, pin: "0000" });
  assert.equal(wrong.status, 401);
  assert.equal(wrong.body.attemptsLeft, MAX_FAILED_PINS - 1);
  for (let i = 1; i < MAX_FAILED_PINS; i++) await guest("POST", `events/${id}/reveal`, { pid: anna.id, pin: "0000" });
  assert.equal((await guest("POST", `events/${id}/reveal`, { pid: anna.id, pin: "1234" })).status, 423);
  assert.equal((await organiser("GET", `events/${id}/admin`)).body.participants[0].locked, true);

  assert.equal((await organiser("POST", `events/${id}/admin/reset`, { pid: anna.id })).status, 200);
  assert.equal((await guest("POST", `events/${id}/claim`, { pid: anna.id, pin: "5678" })).status, 200);
});

test("account flow: join without PIN, see it on the dashboard, one name per account", async () => {
  const { browser, id, people } = await setup();
  const ben = browser();
  await ben.signup("Ben");
  const [anna, benP] = people;

  const joined = await ben("POST", `events/${id}/claim`, { pid: benP.id });
  assert.equal(joined.status, 200);
  assert.equal(joined.body.account, true);
  assert.equal((await ben("POST", `events/${id}/claim`, { pid: anna.id })).body.error, "already_joined");

  const ev = (await ben("GET", `events/${id}`)).body;
  assert.equal(ev.me.pid, benP.id);
  assert.equal(ev.participants[1].account, true);

  // Reveal works with just the session; nobody else can open it.
  assert.equal((await ben("POST", `events/${id}/reveal`, { pid: benP.id })).body.receiver, joined.body.receiver);
  assert.equal((await browser()("POST", `events/${id}/reveal`, { pid: benP.id, pin: "1234" })).body.error, "account_claim");
  const other = browser();
  await other.signup("Mallory");
  assert.equal((await other("POST", `events/${id}/reveal`, { pid: benP.id })).status, 403);

  const dash = (await ben("GET", "me")).body;
  assert.equal(dash.events.length, 1);
  assert.equal(dash.events[0].participantName, "Ben");
  assert.equal(dash.events[0].organiser, false);
  assert.equal(JSON.stringify(dash).includes(joined.body.receiver), false, "dashboard must not reveal the match");

  // Unclaimed name without PIN or account.
  assert.equal((await browser()("POST", `events/${id}/claim`, { pid: anna.id })).body.error, "sign_in_required");
});

test("one account across two Secret Santas", async () => {
  const { browser } = server();
  const sam = browser();
  await sam.signup("Sam");
  const family = (await sam("POST", "events", { ...newEvent, name: "Family", participants: ["Sam", "Mum", "Dad"], exclusions: [] })).body.id;
  const friends = (await sam("POST", "events", { ...newEvent, name: "Friends", currency: "GBP", participants: ["Sam", "Alex", "Jo", "Kim"], exclusions: [] })).body.id;
  await sam("POST", `events/${family}/claim`, { pid: (await sam("GET", `events/${family}`)).body.participants[0].id });

  const { events } = (await sam("GET", "me")).body;
  assert.deepEqual(events.map((e) => [e.name, e.organiser, e.participantName]).sort(), [
    ["Family", true, "Sam"],
    ["Friends", true, null],
  ]);
  assert.equal(events.find((e) => e.id === friends).currency, "GBP");
});

test("guest can move their name to an account", async () => {
  const { browser, organiser, id, people } = await setup();
  const b = browser();
  const anna = people[0];
  const first = (await b("POST", `events/${id}/claim`, { pid: anna.id, pin: "1234" })).body;

  assert.equal((await b("POST", `events/${id}/link`, { pid: anna.id, pin: "1234" })).body.error, "sign_in_required");
  await b.signup("Anna");
  assert.equal((await b("POST", `events/${id}/link`, { pid: anna.id, pin: "0000" })).status, 401);
  const linked = await b("POST", `events/${id}/link`, { pid: anna.id, pin: "1234" });
  assert.equal(linked.status, 200);
  assert.equal(linked.body.account, true);
  assert.equal(linked.body.receiver, first.receiver);

  assert.equal((await b("GET", "me")).body.events[0].participantName, "Anna");
  assert.equal((await browser()("POST", `events/${id}/reveal`, { pid: anna.id, pin: "1234" })).body.error, "account_claim");
  assert.equal((await organiser("GET", `events/${id}/admin`)).body.participants[0].account, true);

  // Organiser reset unlinks it and drops it from the dashboard.
  await organiser("POST", `events/${id}/admin/reset`, { pid: anna.id });
  assert.equal((await b("GET", "me")).body.events.length, 0);
});

test("organiser page needs the owner's account and never shows matches", async () => {
  const { browser, organiser, id } = await setup();
  assert.equal((await browser()("GET", `events/${id}/admin`)).body.error, "sign_in_required");
  const other = browser();
  await other.signup("Mallory");
  assert.equal((await other("GET", `events/${id}/admin`)).status, 403);
  assert.equal((await other("POST", `events/${id}/admin/redraw`, {})).status, 403);

  const status = await organiser("GET", `events/${id}/admin`);
  assert.equal(status.status, 200);
  assert.equal("assignments" in status.body, false);
  assert.ok(status.body.participants.every((p) => !("receiver" in p)));
});

test("redraw marks earlier reveals as stale", async () => {
  const { browser, organiser, id, people } = await setup();
  await browser()("POST", `events/${id}/claim`, { pid: people[0].id, pin: "1234" });
  await new Promise((r) => setTimeout(r, 5));
  assert.equal((await organiser("POST", `events/${id}/admin/redraw`, {})).status, 200);
  assert.equal((await organiser("GET", `events/${id}/admin`)).body.participants[0].stale, true);
});

test("deleting an event removes it everywhere", async () => {
  const { browser, organiser, id, people } = await setup();
  const ben = browser();
  await ben.signup("Ben");
  await ben("POST", `events/${id}/claim`, { pid: people[1].id });
  assert.equal((await organiser("POST", `events/${id}/admin/delete`, {})).status, 200);
  assert.equal((await ben("GET", `events/${id}`)).status, 404);
  assert.equal((await ben("GET", "me")).body.events.length, 0);
  assert.equal((await organiser("GET", "me")).body.events.length, 0);
});

test("validates new events", async () => {
  const { browser } = server();
  const b = browser();
  await b.signup("Sam");
  const cases = [
    [{ ...newEvent, name: "" }, "invalid_name"],
    [{ ...newEvent, participants: ["A", "B"] }, "too_few"],
    [{ ...newEvent, participants: ["Anna", "anna", "Ben"] }, "duplicate_name"],
    [{ ...newEvent, budget: -5 }, "invalid_budget"],
    [{ ...newEvent, date: "christmas" }, "invalid_date"],
    [{ ...newEvent, exclusions: [[0, 0]] }, "invalid_exclusion"],
    [{ ...newEvent, currency: "XYZ" }, "invalid_currency"],
  ];
  for (const [body, error] of cases) {
    const res = await b("POST", "events", body);
    assert.equal(res.status, 400, error);
    assert.equal(res.body.error, error);
  }
  const impossible = await b("POST", "events", { ...newEvent, participants: ["A", "B", "C"], exclusions: [[0, 1]] });
  assert.equal(impossible.status, 422);
  assert.equal((await b("POST", "events/abcdefgh/claim", { pid: "x", pin: "1234" })).status, 404);
});

test("currency defaults to CHF", async () => {
  const { organiser, id } = await setup();
  assert.equal((await organiser("GET", `events/${id}`)).body.currency, "CHF");
});

test("gift hints: saved with PIN or account, shown to the Santa, kept across PIN reset", async () => {
  const { browser, organiser, id, people } = await setup({ ...newEvent, exclusions: [] });
  const guests = {};
  const reveals = {};
  for (const [i, p] of people.entries()) {
    guests[p.id] = { b: browser(), pin: `100${i}` };
    reveals[p.id] = (await guests[p.id].b("POST", `events/${id}/claim`, { pid: p.id, pin: guests[p.id].pin })).body;
    assert.equal(reveals[p.id].receiverWish, "");
  }
  const anna = people[0];
  const santa = people.find((p) => reveals[p.id].receiver === "Anna");
  const wish = (pid, pin, text) => guests[pid].b("POST", `events/${id}/wish`, { pid, pin, wish: text });

  assert.equal((await wish(anna.id, "9999", "x")).status, 401);
  assert.equal((await wish(anna.id, guests[anna.id].pin, 5)).status, 400);
  assert.equal((await wish(anna.id, guests[anna.id].pin, "a".repeat(501))).body.error, "wish_too_long");
  assert.equal((await wish(anna.id, guests[anna.id].pin, "  Books please  ")).body.wish, "Books please");

  const santaView = await guests[santa.id].b("POST", `events/${id}/reveal`, { pid: santa.id, pin: guests[santa.id].pin });
  assert.equal(santaView.body.receiverWish, "Books please");

  assert.equal(JSON.stringify((await browser()("GET", `events/${id}`)).body).includes("Books"), false);
  const status = await organiser("GET", `events/${id}/admin`);
  assert.equal(JSON.stringify(status.body).includes("Books"), false);
  assert.equal(status.body.participants[0].hasWish, true);

  // Survives a PIN reset, then the account takes over and can edit without a PIN.
  await organiser("POST", `events/${id}/admin/reset`, { pid: anna.id });
  const annaB = guests[anna.id].b;
  await annaB.signup("Anna");
  const rejoined = await annaB("POST", `events/${id}/claim`, { pid: anna.id });
  assert.equal(rejoined.body.myWish, "Books please");
  assert.equal((await annaB("POST", `events/${id}/wish`, { pid: anna.id, wish: "   " })).status, 200);
  assert.equal((await guests[santa.id].b("POST", `events/${id}/reveal`, { pid: santa.id, pin: guests[santa.id].pin })).body.receiverWish, "");
});

test("site admin sees every event and account, and the full draw", async () => {
  const { browser } = server({ adminEmails: [" Boss@Example.com "] });
  const boss = browser();
  await boss.signup("Boss", "boss@example.com");
  const olivia = browser();
  await olivia.signup("Olivia");
  const { id } = (await olivia("POST", "events", newEvent)).body;
  const people = (await olivia("GET", `events/${id}`)).body.participants;
  const anna = browser();
  await anna("POST", `events/${id}/claim`, { pid: people[0].id, pin: "1234" });
  await anna("POST", `events/${id}/wish`, { pid: people[0].id, pin: "1234", wish: "Socks" });

  assert.equal((await boss("GET", "me")).body.user.admin, true);
  assert.equal((await olivia("GET", "me")).body.user.admin, false);

  const overview = await boss("GET", "site-admin");
  assert.equal(overview.status, 200);
  assert.equal(overview.body.events.length, 1);
  assert.deepEqual(overview.body.events[0].owner, { name: "Olivia", email: "olivia@example.com" });
  assert.equal(overview.body.events[0].joined, 1);
  assert.deepEqual(overview.body.users.map((u) => u.email).sort(), ["boss@example.com", "olivia@example.com"]);
  assert.equal(JSON.stringify(overview.body).includes("password"), false);
  assert.equal(JSON.stringify(overview.body).includes("salt"), false);

  // Can open someone else's organiser page and the draw.
  const status = await boss("GET", `events/${id}/admin`);
  assert.equal(status.body.canSeeDraw, true);
  assert.equal(status.body.owner.email, "olivia@example.com");
  const draw = await boss("GET", `events/${id}/admin/draw`);
  assert.equal(draw.body.matches.length, 4);
  // The hint belongs to the receiver, so it shows next to whoever is buying for Anna.
  assert.equal(draw.body.matches.find((m) => m.receiver === "Anna").hint, "Socks");
  assert.equal(draw.body.matches.find((m) => m.giver === "Anna").hint, "");
  const receivers = draw.body.matches.map((m) => m.receiver).sort();
  assert.deepEqual(receivers, ["Anna", "Ben", "Clara", "Dario"]);

  // The organiser still can't see the draw; others can't see anything.
  assert.equal((await olivia("GET", `events/${id}/admin`)).body.canSeeDraw, false);
  assert.equal((await olivia("GET", `events/${id}/admin/draw`)).status, 403);
  assert.equal((await olivia("GET", "site-admin")).status, 403);
  assert.equal((await browser()("GET", "site-admin")).status, 401);
});

test("opening the present is remembered until a redraw", async () => {
  const { browser, organiser, id, people } = await setup();
  const ben = browser();
  await ben.signup("Ben");
  const pid = people[1].id;
  assert.equal((await ben("POST", `events/${id}/claim`, { pid })).body.opened, false);
  assert.equal((await ben("POST", `events/${id}/opened`, { pid })).status, 200);
  assert.equal((await ben("POST", `events/${id}/reveal`, { pid })).body.opened, true);
  assert.equal((await browser()("POST", `events/${id}/opened`, { pid })).status, 401);

  // Guests need their PIN; opened survives moving the name to an account.
  const guest = browser();
  const apid = people[0].id;
  await guest("POST", `events/${id}/claim`, { pid: apid, pin: "1234" });
  assert.equal((await guest("POST", `events/${id}/opened`, { pid: apid, pin: "0000" })).status, 401);
  await guest("POST", `events/${id}/opened`, { pid: apid, pin: "1234" });
  await guest.signup("Anna");
  assert.equal((await guest("POST", `events/${id}/link`, { pid: apid, pin: "1234" })).body.opened, true);

  await new Promise((r) => setTimeout(r, 5));
  await organiser("POST", `events/${id}/admin/redraw`, {});
  assert.equal((await ben("POST", `events/${id}/reveal`, { pid })).body.opened, false);
});

// ---------- editing, next year, bought, messages, deletion, limits, backups ----------

test("editing details doesn't redraw; changing people needs confirmation", async () => {
  const { browser, organiser, id, people } = await setup({ ...newEvent, exclusions: [] });
  const guest = browser();
  await guest("POST", `events/${id}/claim`, { pid: people[0].id, pin: "1234" });
  const before = (await guest("POST", `events/${id}/reveal`, { pid: people[0].id, pin: "1234" })).body.receiver;

  const keep = people.map((p) => ({ id: p.id, name: p.name }));
  keep[3].name = "Dario M."; // rename only
  const edited = await organiser("POST", `events/${id}/admin/edit`, { name: "Xmas", budget: 80, currency: "EUR", date: "2026-12-25", message: "Hi", participants: keep, exclusions: [] });
  assert.equal(edited.status, 200);
  assert.equal(edited.body.redrawn, false);
  const ev = (await guest("GET", `events/${id}`)).body;
  assert.deepEqual([ev.name, ev.budget, ev.currency, ev.date, ev.participants[3].name], ["Xmas", 80, "EUR", "2026-12-25", "Dario M."]);
  assert.equal((await guest("POST", `events/${id}/reveal`, { pid: people[0].id, pin: "1234" })).body.receiver.replace(" M.", ""), before.replace(" M.", ""));

  // Add Eve, remove Ben: needs confirmation, then redraws and drops Ben's data.
  const changed = [...keep.filter((p) => p.name !== "Ben"), { name: "Eve" }];
  const ask = await organiser("POST", `events/${id}/admin/edit`, { name: "Xmas", participants: changed, exclusions: [] });
  assert.equal(ask.status, 409);
  assert.deepEqual([ask.body.added, ask.body.removed], [["Eve"], ["Ben"]]);
  await new Promise((r) => setTimeout(r, 5)); // so the redraw is later than Anna's last look
  const done = await organiser("POST", `events/${id}/admin/edit`, { name: "Xmas", participants: changed, exclusions: [], confirmRedraw: true });
  assert.equal(done.body.redrawn, true);
  const after = (await guest("GET", `events/${id}`)).body.participants.map((p) => p.name);
  assert.deepEqual(after, ["Anna", "Clara", "Dario M.", "Eve"]);
  assert.equal((await organiser("GET", `events/${id}/admin`)).body.participants[0].stale, true);

  // Changing rules alone also needs a redraw; only the organiser can edit.
  const rules = await organiser("POST", `events/${id}/admin/edit`, { name: "Xmas", participants: changed, exclusions: [[0, 1]] });
  assert.equal(rules.body.error, "redraw_required");
  assert.equal((await browser()("POST", `events/${id}/admin/edit`, { name: "x", participants: changed })).status, 401);
});

test("copy for next year bumps the year and avoids last year's pairs", async () => {
  const { organiser, id } = await setup({ ...newEvent, name: "Christmas 2026", participants: ["A", "B", "C", "D", "E"], exclusions: [] });
  const original = await organiser("GET", `events/${id}/admin`);
  const { id: copyId } = (await organiser("POST", `events/${id}/admin/copy`, {})).body;
  const copy = (await organiser("GET", `events/${copyId}/admin`)).body;
  assert.equal(copy.name, "Christmas 2027");
  assert.equal(copy.date, "2027-12-24");
  assert.equal(copy.avoidsLastYear, true);
  assert.deepEqual(copy.participants.map((p) => p.name), original.body.participants.map((p) => p.name));
  assert.equal((await organiser("GET", "me")).body.events.length, 2);

  // Check pairs via the API as each person (guests with PINs).
  const pairs = async (eventId, people) => {
    const out = {};
    for (const p of people) {
      const c = (await organiser("POST", `events/${eventId}/claim`, { pid: p.id, pin: "1234" })).body;
      out[c.you] = c.receiver;
    }
    return out;
  };
  const last = await pairs(id, original.body.participants);
  const next = await pairs(copyId, copy.participants);
  for (const giver of Object.keys(last)) assert.notEqual(next[giver], last[giver], `${giver} drew the same person`);
});

test("bought tick box is private and resets on redraw", async () => {
  const { browser, organiser, id, people } = await setup();
  const ben = browser();
  await ben.signup("Ben");
  const pid = people[1].id;
  assert.equal((await ben("POST", `events/${id}/claim`, { pid })).body.bought, false);
  await ben("POST", `events/${id}/bought`, { pid, bought: true });
  assert.equal((await ben("POST", `events/${id}/reveal`, { pid })).body.bought, true);
  assert.equal((await ben("GET", "me")).body.events[0].bought, true);
  assert.equal(JSON.stringify((await organiser("GET", `events/${id}/admin`)).body).includes("bought"), false);
  await new Promise((r) => setTimeout(r, 5));
  await organiser("POST", `events/${id}/admin/redraw`, {});
  assert.equal((await ben("POST", `events/${id}/reveal`, { pid })).body.bought, false);
});

test("anonymous messages between Santa and recipient", async () => {
  const { browser, organiser, id, people } = await setup({ ...newEvent, exclusions: [] });
  const b = {};
  const r = {};
  for (const p of people) {
    b[p.id] = browser();
    r[p.id] = (await b[p.id]("POST", `events/${id}/claim`, { pid: p.id, pin: "1234" })).body;
  }
  const santa = people[0];
  const recipient = people.find((p) => p.name === r[santa.id].receiver);
  const msg = (pid, to, text) => b[pid]("POST", `events/${id}/message`, { pid, pin: "1234", to, text });

  assert.equal((await msg(santa.id, "recipient", "")).body.error, "invalid_message");
  assert.equal((await msg(santa.id, "recipient", "x".repeat(501))).body.error, "message_too_long");
  await msg(santa.id, "recipient", "What size are you?");
  await msg(recipient.id, "santa", "Medium!");

  const santaView = (await b[santa.id]("POST", `events/${id}/reveal`, { pid: santa.id, pin: "1234" })).body;
  assert.deepEqual(santaView.withRecipient.map((m) => [m.from, m.text]), [["santa", "What size are you?"], ["recipient", "Medium!"]]);
  const recipientView = (await b[recipient.id]("POST", `events/${id}/reveal`, { pid: recipient.id, pin: "1234" })).body;
  assert.deepEqual(recipientView.withSanta.map((m) => m.text), ["What size are you?", "Medium!"]);
  assert.equal(JSON.stringify(recipientView.withSanta).includes(santa.name), false); // stays anonymous

  // Nobody else sees it, and a redraw starts afresh.
  assert.equal(JSON.stringify((await organiser("GET", `events/${id}/admin`)).body).includes("Medium"), false);
  await new Promise((res) => setTimeout(res, 5));
  await organiser("POST", `events/${id}/admin/redraw`, {});
  const fresh = (await b[recipient.id]("POST", `events/${id}/reveal`, { pid: recipient.id, pin: "1234" })).body;
  assert.equal(fresh.withSanta.length, 0);
});

test("deleting an account removes its data and its Secret Santas", async () => {
  const { browser, organiser, id, people } = await setup();
  const ben = browser();
  await ben.signup("Ben");
  await ben("POST", `events/${id}/claim`, { pid: people[1].id });
  await ben("POST", `events/${id}/wish`, { pid: people[1].id, wish: "Socks" });
  const own = (await ben("POST", "events", { ...newEvent, name: "Ben's" })).body.id;

  assert.equal((await ben("POST", "auth/delete", { current: "wrong" })).body.error, "bad_password");
  const res = await ben("POST", "auth/delete", { current: "correct horse" });
  assert.equal(res.status, 200);
  assert.equal((await ben("GET", "me")).body.user, null);
  assert.equal((await browser()("POST", "auth/login", { email: "ben@example.com", password: "correct horse" })).status, 401);
  assert.equal((await organiser("GET", `events/${own}`)).status, 404);
  const status = (await organiser("GET", `events/${id}/admin`)).body.participants[1];
  assert.deepEqual([status.claimed, status.hasWish], [false, false]);
  // The email can be used again.
  assert.equal((await browser()("POST", "auth/signup", { name: "Ben", email: "ben@example.com", password: "new password" })).status, 201);
});

test("wrong passwords from one network don't lock the account elsewhere", async () => {
  const { browser } = server();
  await browser().signup("Sam");
  const attacker = browser();
  const from = (ip) => ({ headers: { "x-nf-client-connection-ip": ip } });
  for (let i = 0; i < MAX_FAILED_LOGINS; i++) {
    await attacker("POST", "auth/login", { email: "sam@example.com", password: "guess guess" }, from("6.6.6.6"));
  }
  assert.equal((await attacker("POST", "auth/login", { email: "sam@example.com", password: "correct horse" }, from("6.6.6.6"))).status, 429);
  assert.equal((await browser()("POST", "auth/login", { email: "sam@example.com", password: "correct horse" }, from("1.2.3.4"))).status, 200);
});

test("sign-ups are limited per network", async () => {
  const { browser } = server();
  const b = browser();
  const from = { headers: { "x-nf-client-connection-ip": "9.9.9.9" } };
  for (let i = 0; i < 10; i++) {
    assert.equal((await b("POST", "auth/signup", { name: "X", email: `x${i}@example.com`, password: "password1" }, from)).status, 201);
  }
  assert.equal((await b("POST", "auth/signup", { name: "X", email: "x99@example.com", password: "password1" }, from)).body.error, "too_many_requests");
});

test("site admin backup and restore", async () => {
  const { browser } = server({ adminEmails: ["boss@example.com"] });
  const boss = browser();
  await boss.signup("Boss", "boss@example.com");
  const { id } = (await boss("POST", "events", newEvent)).body;
  const backup = (await boss("GET", "site-admin/export")).body;
  assert.equal(backup.format, "secret-santa-backup");
  assert.ok(backup.data[`events/${id}`]);
  assert.ok(Object.keys(backup.data).every((k) => !k.startsWith("sessions/") && !k.startsWith("ratelimit/")));

  await boss("POST", `events/${id}/admin/delete`, {});
  assert.equal((await boss("GET", `events/${id}`)).status, 404);
  assert.equal((await boss("POST", "site-admin/import", { format: "nope" })).body.error, "invalid_backup");
  assert.equal((await boss("POST", "site-admin/import", { ...backup, data: { "sessions/x": {} } })).body.error, "invalid_backup");
  assert.equal((await boss("POST", "site-admin/import", backup)).status, 200);
  assert.equal((await boss("GET", `events/${id}`)).status, 200);

  const other = browser();
  await other.signup("Olivia");
  assert.equal((await other("GET", "site-admin/export")).status, 403);
});

// ---------- after the exchange ----------

async function joinAll(eventBody) {
  const s = await setup(eventBody);
  const b = {}, r = {};
  for (const p of s.people) {
    b[p.id] = s.browser();
    r[p.id] = (await b[p.id]("POST", `events/${s.id}/claim`, { pid: p.id, pin: "1234" })).body;
  }
  const call = (pid, path, extra = {}) => b[pid]("POST", `events/${s.id}/${path}`, { pid, pin: "1234", ...extra });
  return { ...s, b, r, call };
}

test("big reveal: hidden until the organiser switches it on, and off again after a redraw", async () => {
  const { organiser, browser, id, people, r, call } = await joinAll({ ...newEvent, exclusions: [] });
  const stranger = browser();
  assert.equal((await stranger("GET", `events/${id}`)).body.matches, null);
  const before = (await call(people[0].id, "updates")).body;
  assert.equal(before.santa, null);
  assert.equal(before.bigReveal, false);

  // Only the organiser can switch it on.
  assert.equal((await stranger("POST", `events/${id}/admin/big-reveal`, { on: true })).status, 401);
  assert.equal((await organiser("POST", `events/${id}/admin/big-reveal`, { on: true })).status, 200);

  const matches = (await stranger("GET", `events/${id}`)).body.matches;
  assert.equal(matches.length, 4);
  for (const p of people) assert.equal(matches.find((m) => m.giver === p.name).receiver, r[p.id].receiver);
  const santaOfFirst = people.find((p) => r[p.id].receiver === people[0].name);
  assert.equal((await call(people[0].id, "updates")).body.santa, santaOfFirst.name);
  assert.equal((await organiser("GET", `events/${id}/admin`)).body.bigReveal, true);

  await new Promise((res) => setTimeout(res, 5));
  await organiser("POST", `events/${id}/admin/redraw`, {});
  assert.equal((await stranger("GET", `events/${id}`)).body.matches, null);
});

test("thank-yous: only after the exchange, seen by your Santa, never naming them", async () => {
  const { organiser, id, people, r, call } = await joinAll({ ...newEvent, date: "2099-12-24", exclusions: [] });
  const recipient = people[1];
  const santa = people.find((p) => r[p.id].receiver === recipient.name);
  assert.equal((await call(recipient.id, "thanks", { text: "Thank you!" })).body.error, "too_early");

  // Moving the date into the past ends the exchange.
  const status = (await organiser("GET", `events/${id}/admin`)).body;
  const edit = { name: status.name, budget: status.budget, currency: status.currency, date: "2025-12-24", message: "",
    participants: status.participants.map((p) => ({ id: p.id, name: p.name })), exclusions: [] };
  assert.equal((await organiser("POST", `events/${id}/admin/edit`, edit)).status, 200);

  assert.equal((await call(recipient.id, "thanks", { text: "x".repeat(501) })).body.error, "message_too_long");
  assert.equal((await call(recipient.id, "thanks", { text: "  Thank you, I love it!  " })).body.myThanks, "Thank you, I love it!");
  const santaView = (await call(santa.id, "updates")).body;
  assert.equal(santaView.done, true);
  assert.equal(santaView.thanksFromRecipient, "Thank you, I love it!");
  const recipientView = (await call(recipient.id, "updates")).body;
  assert.equal(recipientView.myThanks, "Thank you, I love it!");
  assert.equal(recipientView.santa, null); // still anonymous without the big reveal
  // Their Santa's name only appears if it's also the person they're buying for.
  assert.equal(JSON.stringify(recipientView).includes(`"${santa.name}"`), recipientView.receiver === santa.name);

  // Empty text takes it back.
  await call(recipient.id, "thanks", { text: "" });
  assert.equal((await call(santa.id, "updates")).body.thanksFromRecipient, "");
});

test("updates needs the PIN and doesn't count as a fresh look", async () => {
  const { organiser, id, people, call, b } = await joinAll(newEvent);
  const p = people[0];
  const seen = (await organiser("GET", `events/${id}/admin`)).body.participants[0].lastRevealAt;
  await new Promise((res) => setTimeout(res, 5));
  assert.equal((await b[p.id]("POST", `events/${id}/updates`, { pid: p.id, pin: "9999" })).status, 401);
  assert.equal((await call(p.id, "updates")).status, 200);
  assert.equal((await organiser("GET", `events/${id}/admin`)).body.participants[0].lastRevealAt, seen);
});

test("dashboard: past Secret Santas say who you bought for, and your Santa after the reveal", async () => {
  const { browser } = server();
  const org = browser();
  await org.signup("Olivia");
  const past = (await org("POST", "events", { name: "Christmas 2025", date: "2025-12-24", participants: ["Olivia", "Ben", "Clara"] })).body.id;
  const soon = (await org("POST", "events", { name: "Christmas 2099", date: "2099-12-24", participants: ["Olivia", "Ben", "Clara"] })).body.id;
  for (const id of [past, soon]) {
    const pid = (await org("GET", `events/${id}`)).body.participants[0].id;
    await org("POST", `events/${id}/claim`, { pid });
  }
  let events = (await org("GET", "me")).body.events;
  assert.deepEqual(events.map((e) => [e.name, e.past]), [["Christmas 2099", false], ["Christmas 2025", true]]);
  assert.equal(events[0].gaveTo, null); // no spoilers before the exchange
  assert.ok(["Ben", "Clara"].includes(events[1].gaveTo));
  assert.equal(events[1].gotFrom, null);

  await org("POST", `events/${past}/admin/big-reveal`, { on: true });
  events = (await org("GET", "me")).body.events;
  assert.ok(["Ben", "Clara"].includes(events[1].gotFrom));
});

// ---------- gift ideas ----------

test("gift ideas: opt-in, only for your own match, cached, limited, and never sent names", async () => {
  const calls = [];
  const findIdeas = async (input) => {
    calls.push(input);
    return [{ name: "Gloves", shop: "Jumbo", url: "https://www.jumbo.ch/p/1", price: "CHF 20", why: "Garden" }];
  };
  const api = createApi(memoryAdapter(), { findIdeas, ideasMonthlyCap: 100 });
  const browser = () => {
    let cookie = "";
    return async (method, path, body) => {
      const headers = { "content-type": "application/json", ...(cookie && { cookie }) };
      const res = await api(new Request(`https://test.example/api/${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined }));
      const set = res.headers.get("set-cookie");
      if (set) cookie = set.split(";")[0];
      return { status: res.status, body: await res.json() };
    };
  };
  const org = browser();
  await org("POST", "auth/signup", { name: "Olivia", email: "olivia@example.com", password: "correct horse" });
  assert.equal((await org("GET", "me")).body.features.ideas, true);
  const base = { name: "Ideas", budget: 40, currency: "CHF", participants: ["Anna", "Ben", "Clara"] };
  const off = (await org("POST", "events", base)).body.id;
  const on = (await org("POST", "events", { ...base, ideas: true })).body.id;
  assert.equal((await org("POST", "events", { ...base, country: "XX" })).body.error, "invalid_country");

  const join = async (id) => {
    const people = (await org("GET", `events/${id}`)).body.participants;
    const b = {}, r = {};
    for (const p of people) {
      b[p.name] = browser();
      r[p.name] = (await b[p.name]("POST", `events/${id}/claim`, { pid: p.id, pin: "1234" })).body;
    }
    return { people, b, r };
  };

  const o = await join(off);
  assert.equal((await o.b.Anna("POST", `events/${off}/ideas`, { pid: o.r.Anna.pid, pin: "1234" })).body.error, "ideas_off");

  const { b, r } = await join(on);
  assert.equal(r.Anna.ideas, true);
  assert.equal(r.Anna.country, "CH"); // guessed from CHF
  const santa = "Anna";
  const receiver = r.Anna.receiver;
  const ask = () => b[santa]("POST", `events/${on}/ideas`, { pid: r[santa].pid, pin: "1234", lang: "de" });
  assert.equal((await ask()).body.error, "no_hint");
  await b[receiver]("POST", `events/${on}/wish`, { pid: r[receiver].pid, pin: "1234", wish: "Anything for the garden" });
  assert.equal((await b[santa]("POST", `events/${on}/ideas`, { pid: r[santa].pid, pin: "0000" })).status, 401);

  const first = await ask();
  assert.equal(first.status, 200);
  assert.equal(first.body.cached, false);
  assert.equal(first.body.items[0].name, "Gloves");
  assert.deepEqual(calls[0], { hint: "Anything for the garden", budget: 40, currency: "CHF", country: "CH", lang: "de" });
  assert.equal(JSON.stringify(calls).includes(receiver), false);

  // Asking again is free; the saved ideas also come with the reveal page.
  assert.equal((await ask()).body.cached, true);
  assert.equal(calls.length, 1);
  const page = (await b[santa]("POST", `events/${on}/updates`, { pid: r[santa].pid, pin: "1234" })).body;
  assert.equal(page.savedIdeas.items.length, 1);

  // A new hint means a new search, up to 3 a day.
  for (const n of [2, 3]) {
    await b[receiver]("POST", `events/${on}/wish`, { pid: r[receiver].pid, pin: "1234", wish: `Garden thing ${n}` });
    assert.equal((await ask()).status, 200);
  }
  await b[receiver]("POST", `events/${on}/wish`, { pid: r[receiver].pid, pin: "1234", wish: "Garden thing 4" });
  assert.equal((await ask()).body.error, "ideas_limit");
  assert.equal(calls.length, 3);
});

test("gift ideas: unavailable without a search set up, and failures don't leak", async () => {
  const { browser, organiser } = await (async () => {
    const s = server();
    const organiser = s.browser();
    await organiser.signup("Olivia");
    return { browser: s.browser, organiser };
  })();
  const id = (await organiser("POST", "events", { ...newEvent, ideas: true, exclusions: [] })).body.id;
  const people = (await organiser("GET", `events/${id}`)).body.participants;
  const b = browser();
  await b("POST", `events/${id}/claim`, { pid: people[0].id, pin: "1234" });
  assert.equal((await b("POST", `events/${id}/ideas`, { pid: people[0].id, pin: "1234" })).body.error, "ideas_unavailable");

  // A failed search reports a reason, not the error itself.
  const failing = createApi(memoryAdapter(), { findIdeas: async () => { throw new IdeasError("ideas_timeout"); } });
  const call = async (api, cookie, method, path, body) => {
    const res = await api(new Request(`https://test.example/api/${path}`, { method, headers: { "content-type": "application/json", ...(cookie.v && { cookie: cookie.v }) }, body: body ? JSON.stringify(body) : undefined }));
    const set = res.headers.get("set-cookie");
    if (set) cookie.v = set.split(";")[0];
    return { status: res.status, body: await res.json() };
  };
  const c = { v: "" };
  await call(failing, c, "POST", "auth/signup", { name: "O", email: "o@example.com", password: "correct horse" });
  const fid = (await call(failing, c, "POST", "events", { name: "F", ideas: true, participants: ["A", "B", "C"] })).body.id;
  const fp = (await call(failing, c, "GET", `events/${fid}`)).body.participants;
  const g = {};
  for (const p of fp) { g[p.name] = { v: "" }; await call(failing, g[p.name], "POST", `events/${fid}/claim`, { pid: p.id, pin: "1234" }); }
  for (const p of fp) await call(failing, g[p.name], "POST", `events/${fid}/wish`, { pid: p.id, pin: "1234", wish: "Socks" });
  const res = await call(failing, g.A, "POST", `events/${fid}/ideas`, { pid: fp[0].id, pin: "1234" });
  assert.deepEqual([res.status, res.body], [502, { error: "ideas_timeout" }]);
});
