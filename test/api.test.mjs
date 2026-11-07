import { test } from "node:test";
import assert from "node:assert/strict";
import { createApi, memoryAdapter, MAX_FAILED_PINS } from "../lib/api.mjs";

function client() {
  const api = createApi(memoryAdapter());
  return async (method, path, body, adminKey) => {
    const headers = { "content-type": "application/json" };
    if (adminKey) headers["x-admin-key"] = adminKey;
    const res = await api(
      new Request(`http://test/api/${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined }),
    );
    return { status: res.status, body: await res.json() };
  };
}

const newEvent = {
  name: "Christmas 2026",
  budget: 50,
  date: "2026-12-24",
  participants: ["Anna", "Ben", "Clara", "Dario"],
  exclusions: [[0, 1]],
};

test("full flow: create, claim, reveal, admin", async () => {
  const call = client();
  const created = await call("POST", "events", newEvent);
  assert.equal(created.status, 201);
  const { id, adminKey } = created.body;

  const event = await call("GET", `events/${id}`);
  assert.equal(event.status, 200);
  assert.equal(event.body.participants.length, 4);
  assert.equal(JSON.stringify(event.body).includes("assignments"), false);
  const [anna, ben] = event.body.participants;

  const claimed = await call("POST", `events/${id}/claim`, { pid: anna.id, pin: "1234" });
  assert.equal(claimed.status, 200);
  assert.equal(claimed.body.you, "Anna");
  assert.notEqual(claimed.body.receiver, "Anna");
  assert.notEqual(claimed.body.receiver, "Ben"); // excluded couple

  // Someone else cannot take over Anna's name.
  assert.equal((await call("POST", `events/${id}/claim`, { pid: anna.id, pin: "9999" })).status, 409);

  const again = await call("POST", `events/${id}/reveal`, { pid: anna.id, pin: "1234" });
  assert.equal(again.body.receiver, claimed.body.receiver);

  const wrong = await call("POST", `events/${id}/reveal`, { pid: anna.id, pin: "0000" });
  assert.equal(wrong.status, 401);
  assert.equal(wrong.body.attemptsLeft, MAX_FAILED_PINS - 1);

  assert.equal((await call("POST", `events/${id}/reveal`, { pid: ben.id, pin: "1234" })).status, 404);

  // Admin sees status, not matches.
  assert.equal((await call("GET", `events/${id}/admin`, null, "nope")).status, 403);
  const status = await call("GET", `events/${id}/admin`, null, adminKey);
  assert.equal(status.status, 200);
  assert.equal(status.body.participants.find((p) => p.name === "Anna").claimed, true);
  assert.equal("assignments" in status.body, false);
  assert.ok(status.body.participants.every((p) => !("receiver" in p)));
});

test("locks after too many wrong PINs and admin can reset", async () => {
  const call = client();
  const { id, adminKey } = (await call("POST", "events", newEvent)).body;
  const pid = (await call("GET", `events/${id}`)).body.participants[0].id;
  await call("POST", `events/${id}/claim`, { pid, pin: "1234" });

  for (let i = 0; i < MAX_FAILED_PINS; i++) await call("POST", `events/${id}/reveal`, { pid, pin: "0000" });
  assert.equal((await call("POST", `events/${id}/reveal`, { pid, pin: "1234" })).status, 423);
  assert.equal((await call("GET", `events/${id}/admin`, null, adminKey)).body.participants[0].locked, true);

  assert.equal((await call("POST", `events/${id}/admin/reset`, { pid }, adminKey)).status, 200);
  assert.equal((await call("POST", `events/${id}/claim`, { pid, pin: "5678" })).status, 200);
});

test("redraw marks earlier reveals as stale", async () => {
  const call = client();
  const { id, adminKey } = (await call("POST", "events", newEvent)).body;
  const pid = (await call("GET", `events/${id}`)).body.participants[0].id;
  await call("POST", `events/${id}/claim`, { pid, pin: "1234" });
  await new Promise((r) => setTimeout(r, 5));
  assert.equal((await call("POST", `events/${id}/admin/redraw`, {}, adminKey)).status, 200);
  assert.equal((await call("GET", `events/${id}/admin`, null, adminKey)).body.participants[0].stale, true);
});

test("validates input", async () => {
  const call = client();
  const cases = [
    [{ ...newEvent, name: "" }, "invalid_name"],
    [{ ...newEvent, participants: ["A", "B"] }, "too_few"],
    [{ ...newEvent, participants: ["Anna", "anna", "Ben"] }, "duplicate_name"],
    [{ ...newEvent, budget: -5 }, "invalid_budget"],
    [{ ...newEvent, date: "christmas" }, "invalid_date"],
    [{ ...newEvent, exclusions: [[0, 0]] }, "invalid_exclusion"],
  ];
  for (const [body, error] of cases) {
    const res = await call("POST", "events", body);
    assert.equal(res.status, 400, error);
    assert.equal(res.body.error, error);
  }
  const impossible = await call("POST", "events", { ...newEvent, participants: ["A", "B", "C"], exclusions: [[0, 1]] });
  assert.equal(impossible.status, 422);
  assert.equal((await call("POST", "events/abcdefgh/claim", { pid: "x", pin: "1234" })).status, 404);
});

test("gift hints: saved with PIN, shown to the Santa, kept across PIN reset", async () => {
  const call = client();
  const { id, adminKey } = (await call("POST", "events", { ...newEvent, exclusions: [] })).body;
  const people = (await call("GET", `events/${id}`)).body.participants;
  const pins = {};
  const reveals = {};
  for (const [i, p] of people.entries()) {
    pins[p.id] = `100${i}`;
    reveals[p.id] = (await call("POST", `events/${id}/claim`, { pid: p.id, pin: pins[p.id] })).body;
    assert.equal(reveals[p.id].myWish, "");
    assert.equal(reveals[p.id].receiverWish, "");
  }
  const anna = people[0];
  const santa = people.find((p) => reveals[p.id].receiver === "Anna");

  // Needs the right PIN, and counts wrong tries.
  const wrong = await call("POST", `events/${id}/wish`, { pid: anna.id, pin: "9999", wish: "x" });
  assert.equal(wrong.status, 401);
  assert.equal((await call("POST", `events/${id}/wish`, { pid: anna.id, pin: pins[anna.id], wish: 5 })).status, 400);
  const tooLong = await call("POST", `events/${id}/wish`, { pid: anna.id, pin: pins[anna.id], wish: "a".repeat(501) });
  assert.equal(tooLong.body.error, "wish_too_long");

  const saved = await call("POST", `events/${id}/wish`, { pid: anna.id, pin: pins[anna.id], wish: "  Books please  " });
  assert.equal(saved.status, 200);
  assert.equal(saved.body.wish, "Books please");

  const santaView = await call("POST", `events/${id}/reveal`, { pid: santa.id, pin: pins[santa.id] });
  assert.equal(santaView.body.receiverWish, "Books please");
  const annaView = await call("POST", `events/${id}/reveal`, { pid: anna.id, pin: pins[anna.id] });
  assert.equal(annaView.body.myWish, "Books please");

  // Nobody else's hint leaks into the public event data, and the organiser only sees that one exists.
  assert.equal(JSON.stringify((await call("GET", `events/${id}`)).body).includes("Books"), false);
  const status = await call("GET", `events/${id}/admin`, null, adminKey);
  assert.equal(JSON.stringify(status.body).includes("Books"), false);
  assert.equal(status.body.participants.find((p) => p.id === anna.id).hasWish, true);

  // Survives a PIN reset; an empty hint removes it.
  await call("POST", `events/${id}/admin/reset`, { pid: anna.id }, adminKey);
  const reclaimed = await call("POST", `events/${id}/claim`, { pid: anna.id, pin: "4321" });
  assert.equal(reclaimed.body.myWish, "Books please");
  await call("POST", `events/${id}/wish`, { pid: anna.id, pin: "4321", wish: "   " });
  assert.equal((await call("POST", `events/${id}/reveal`, { pid: santa.id, pin: pins[santa.id] })).body.receiverWish, "");
});
