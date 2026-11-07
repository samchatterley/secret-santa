import { randomBytes, scrypt as scryptCb, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";
import { drawAssignments } from "./draw.mjs";

const scrypt = promisify(scryptCb);

export const MAX_FAILED_PINS = 5;
const MIN_PEOPLE = 3;
const MAX_PEOPLE = 50;
export const MAX_WISH_LENGTH = 500;

// ---------- storage adapters ----------
// Interface: get(key) -> object|null, set(key, obj), create(key, obj) -> bool (false if key exists), del(key)

export function blobAdapter(store) {
  return {
    get: (key) => store.get(key, { type: "json" }),
    set: (key, value) => store.setJSON(key, value),
    create: async (key, value) => (await store.setJSON(key, value, { onlyIfNew: true })).modified,
    del: (key) => store.delete(key),
  };
}

export function memoryAdapter() {
  const data = new Map();
  return {
    get: async (key) => (data.has(key) ? structuredClone(data.get(key)) : null),
    set: async (key, value) => void data.set(key, structuredClone(value)),
    create: async (key, value) => {
      if (data.has(key)) return false;
      data.set(key, structuredClone(value));
      return true;
    },
    del: async (key) => void data.delete(key),
  };
}

// ---------- helpers ----------

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
const fail = (status, error, extra = {}) => json(status, { error, ...extra });

const token = (bytes) => randomBytes(bytes).toString("base64url");
const sha256 = (s) => createHash("sha256").update(s).digest();
const now = () => new Date().toISOString();

const eventKey = (id) => `events/${id}`;
const claimKey = (id, pid) => `claims/${id}/${pid}`;
// Kept apart from the claim so a PIN reset or a redraw doesn't throw the hint away.
const wishKey = (id, pid) => `wishes/${id}/${pid}`;

async function hashPin(pin) {
  const salt = token(16);
  const hash = (await scrypt(pin, salt, 32)).toString("hex");
  return { salt, hash };
}

async function pinMatches(pin, { salt, hash }) {
  const candidate = await scrypt(pin, salt, 32);
  return timingSafeEqual(candidate, Buffer.from(hash, "hex"));
}

const validPin = (pin) => typeof pin === "string" && /^\d{4,8}$/.test(pin);

function forbiddenPairs(exclusions) {
  const set = new Set();
  for (const [a, b] of exclusions) {
    set.add(`${a}>${b}`);
    set.add(`${b}>${a}`);
  }
  return set;
}

class InputError extends Error {
  constructor(code, extra = {}) {
    super(code);
    this.code = code;
    this.extra = extra;
  }
}

function parseNewEvent(body) {
  if (!body || typeof body !== "object") throw new InputError("invalid_json");

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name || name.length > 80) throw new InputError("invalid_name");

  let budget = null;
  if (body.budget !== undefined && body.budget !== null && body.budget !== "") {
    budget = Number(body.budget);
    if (!Number.isFinite(budget) || budget < 0 || budget > 10_000) throw new InputError("invalid_budget");
  }

  let date = null;
  if (body.date) {
    if (typeof body.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(body.date) || isNaN(Date.parse(body.date))) {
      throw new InputError("invalid_date");
    }
    date = body.date;
  }

  const message = typeof body.message === "string" ? body.message.trim().slice(0, 500) : "";

  if (!Array.isArray(body.participants)) throw new InputError("too_few");
  const names = body.participants.map((n) => (typeof n === "string" ? n.trim() : ""));
  if (names.length < MIN_PEOPLE) throw new InputError("too_few");
  if (names.length > MAX_PEOPLE) throw new InputError("too_many");
  if (names.some((n) => !n || n.length > 40)) throw new InputError("invalid_participant");
  const seen = new Set();
  for (const n of names) {
    const k = n.toLocaleLowerCase();
    if (seen.has(k)) throw new InputError("duplicate_name", { name: n });
    seen.add(k);
  }

  const participants = names.map((n) => ({ id: token(6), name: n }));

  const rawExclusions = body.exclusions ?? [];
  if (!Array.isArray(rawExclusions) || rawExclusions.length > 200) throw new InputError("invalid_exclusion");
  const exclusions = rawExclusions.map((pair) => {
    if (!Array.isArray(pair) || pair.length !== 2) throw new InputError("invalid_exclusion");
    const [i, j] = pair;
    if (!Number.isInteger(i) || !Number.isInteger(j) || i === j || !participants[i] || !participants[j]) {
      throw new InputError("invalid_exclusion");
    }
    return [participants[i].id, participants[j].id];
  });

  return { name, budget, date, message, participants, exclusions };
}

const publicDetails = (event) => ({
  id: event.id,
  name: event.name,
  budget: event.budget,
  date: event.date,
  message: event.message,
});

const loadClaims = (store, event) =>
  Promise.all(event.participants.map((p) => store.get(claimKey(event.id, p.id))));

async function revealPayload(store, event, person) {
  const receiver = event.participants.find((p) => p.id === event.assignments[person.id]);
  const [mine, theirs] = await Promise.all([
    store.get(wishKey(event.id, person.id)),
    store.get(wishKey(event.id, receiver.id)),
  ]);
  return {
    you: person.name,
    receiver: receiver.name,
    myWish: mine?.text ?? "",
    receiverWish: theirs?.text ?? "",
    ...publicDetails(event),
  };
}

async function readBody(req) {
  try {
    return await req.json();
  } catch {
    throw new InputError("invalid_json");
  }
}

function isAdmin(req, event) {
  const key = req.headers.get("x-admin-key");
  if (!key) return false;
  return timingSafeEqual(sha256(key), Buffer.from(event.adminHash, "hex"));
}

// ---------- handlers ----------

async function createEvent(store, req) {
  const input = parseNewEvent(await readBody(req));
  const assignments = drawAssignments(
    input.participants.map((p) => p.id),
    forbiddenPairs(input.exclusions),
  );
  if (!assignments) return fail(422, "impossible_draw");

  const id = token(9);
  const adminKey = token(24);
  const event = {
    ...input,
    id,
    adminHash: sha256(adminKey).toString("hex"),
    assignments,
    createdAt: now(),
    drawnAt: now(),
  };
  await store.set(eventKey(id), event);
  return json(201, { id, adminKey });
}

async function getEvent(store, event) {
  const claims = await loadClaims(store, event);
  return json(200, {
    ...publicDetails(event),
    participants: event.participants.map((p, i) => ({ id: p.id, name: p.name, claimed: Boolean(claims[i]) })),
  });
}

async function claim(store, req, event) {
  const { pid, pin } = await readBody(req);
  const person = event.participants.find((p) => p.id === pid);
  if (!person) return fail(404, "unknown_participant");
  if (!validPin(pin)) return fail(400, "invalid_pin");

  const t = now();
  const created = await store.create(claimKey(event.id, pid), {
    ...(await hashPin(pin)),
    failed: 0,
    claimedAt: t,
    lastRevealAt: t,
  });
  if (!created) return fail(409, "already_claimed");
  return json(200, await revealPayload(store, event, person));
}

// Checks pid + PIN against the stored claim. Returns { person, body } or { error: Response }.
async function authenticate(store, req, event, { markRevealed }) {
  const body = await readBody(req);
  const { pid, pin } = body;
  const person = event.participants.find((p) => p.id === pid);
  if (!person) return { error: fail(404, "unknown_participant") };
  if (typeof pin !== "string") return { error: fail(400, "invalid_pin") };

  const key = claimKey(event.id, pid);
  const c = await store.get(key);
  if (!c) return { error: fail(404, "not_claimed") };
  if (c.failed >= MAX_FAILED_PINS) return { error: fail(423, "locked") };

  if (!(await pinMatches(pin, c))) {
    c.failed += 1;
    await store.set(key, c);
    if (c.failed >= MAX_FAILED_PINS) return { error: fail(423, "locked") };
    return { error: fail(401, "wrong_pin", { attemptsLeft: MAX_FAILED_PINS - c.failed }) };
  }

  if (c.failed !== 0 || markRevealed) {
    c.failed = 0;
    if (markRevealed) c.lastRevealAt = now();
    await store.set(key, c);
  }
  return { person, body };
}

async function reveal(store, req, event) {
  const auth = await authenticate(store, req, event, { markRevealed: true });
  if (auth.error) return auth.error;
  return json(200, await revealPayload(store, event, auth.person));
}

async function saveWish(store, req, event) {
  const auth = await authenticate(store, req, event, { markRevealed: false });
  if (auth.error) return auth.error;
  const { wish } = auth.body;
  if (typeof wish !== "string") return fail(400, "invalid_wish");
  const text = wish.trim();
  if (text.length > MAX_WISH_LENGTH) return fail(400, "wish_too_long", { max: MAX_WISH_LENGTH });

  const key = wishKey(event.id, auth.person.id);
  if (text) await store.set(key, { text, updatedAt: now() });
  else await store.del(key);
  return json(200, { wish: text });
}

async function adminStatus(store, event) {
  const [claims, wishes] = await Promise.all([
    loadClaims(store, event),
    Promise.all(event.participants.map((p) => store.get(wishKey(event.id, p.id)))),
  ]);
  return json(200, {
    ...publicDetails(event),
    createdAt: event.createdAt,
    drawnAt: event.drawnAt,
    participants: event.participants.map((p, i) => {
      const c = claims[i];
      return {
        id: p.id,
        name: p.name,
        claimed: Boolean(c),
        locked: Boolean(c && c.failed >= MAX_FAILED_PINS),
        lastRevealAt: c?.lastRevealAt ?? null,
        hasWish: Boolean(wishes[i]),
        // Saw a match from a draw that has since been replaced.
        stale: Boolean(c && c.lastRevealAt < event.drawnAt),
      };
    }),
  });
}

async function adminReset(store, req, event) {
  const { pid } = await readBody(req);
  if (!event.participants.some((p) => p.id === pid)) return fail(404, "unknown_participant");
  await store.del(claimKey(event.id, pid));
  return json(200, { ok: true });
}

async function adminRedraw(store, event) {
  const assignments = drawAssignments(
    event.participants.map((p) => p.id),
    forbiddenPairs(event.exclusions),
  );
  if (!assignments) return fail(422, "impossible_draw");
  await store.set(eventKey(event.id), { ...event, assignments, drawnAt: now() });
  return json(200, { ok: true });
}

// ---------- router ----------

export function createApi(store) {
  return async function handle(req) {
    try {
      const segments = new URL(req.url).pathname.replace(/^\/api\/?/, "").split("/").filter(Boolean);
      const method = req.method;

      if (segments[0] !== "events") return fail(404, "not_found");

      if (segments.length === 1) {
        return method === "POST" ? await createEvent(store, req) : fail(405, "method_not_allowed");
      }

      const id = segments[1];
      if (!/^[A-Za-z0-9_-]{6,32}$/.test(id)) return fail(404, "not_found");
      const event = await store.get(eventKey(id));
      if (!event) return fail(404, "not_found");

      const route = `${method} ${segments.slice(2).join("/")}`;
      switch (route) {
        case "GET ":
          return await getEvent(store, event);
        case "POST claim":
          return await claim(store, req, event);
        case "POST reveal":
          return await reveal(store, req, event);
        case "POST wish":
          return await saveWish(store, req, event);
      }

      if (segments[2] === "admin") {
        if (!isAdmin(req, event)) return fail(403, "unauthorized");
        switch (route) {
          case "GET admin":
            return await adminStatus(store, event);
          case "POST admin/reset":
            return await adminReset(store, req, event);
          case "POST admin/redraw":
            return await adminRedraw(store, event);
        }
      }

      return fail(404, "not_found");
    } catch (err) {
      if (err instanceof InputError) return fail(400, err.code, err.extra);
      console.error(err);
      return fail(500, "generic");
    }
  };
}
