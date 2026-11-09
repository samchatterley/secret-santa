import { randomBytes, scrypt as scryptCb, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";
import { drawAssignments } from "./draw.mjs";
import { COUNTRIES, countryFor, IdeasError } from "./ideas.mjs";

const scrypt = promisify(scryptCb);

export const MAX_FAILED_PINS = 5;
export const MAX_FAILED_LOGINS = 10; // per account and network, per 15 minutes
export const MAX_FAILED_LOGINS_TOTAL = 50; // per account from anywhere, per 15 minutes
export const LOGIN_LOCK_MS = 15 * 60 * 1000;
export const MAX_MESSAGE_LENGTH = 500;
const MAX_THREAD = 100;
const HOUR = 60 * 60 * 1000;
// [bucket]: [limit, window]
const LIMITS = {
  signup: [10, HOUR], // per network
  recover: [20, HOUR], // per network
  create: [30, 24 * HOUR], // per account
  message: [60, HOUR], // per name in an event
  ideas: [3, 24 * HOUR], // gift-idea searches, per Santa
};
const DEFAULT_IDEAS_MONTHLY = 200; // gift-idea searches for the whole site, per 30 days
export const SESSION_MS = 60 * 24 * 60 * 60 * 1000; // 60 days
export const SESSION_COOKIE = "ss_session";
export const MAX_WISH_LENGTH = 500;
export const CURRENCIES = ["CHF", "EUR", "GBP", "USD", "CAD", "AUD", "NZD", "SEK", "NOK", "DKK", "PLN", "CZK", "JPY", "INR", "ZAR"];
const DEFAULT_CURRENCY = "CHF";
const MIN_PEOPLE = 3;
const MAX_PEOPLE = 50;
const MIN_PASSWORD = 8;

// ---------- storage adapters ----------
// Interface: get(key) -> object|null, set(key, obj), create(key, obj) -> bool (false if key exists),
// del(key), list(prefix) -> string[] of keys.

export function blobAdapter(store) {
  return {
    get: (key) => store.get(key, { type: "json" }),
    set: (key, value) => store.setJSON(key, value),
    create: async (key, value) => (await store.setJSON(key, value, { onlyIfNew: true })).modified,
    del: (key) => store.delete(key),
    list: async (prefix) => (await store.list(prefix ? { prefix } : {})).blobs.map((b) => b.key),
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
    list: async (prefix) => [...data.keys()].filter((k) => k.startsWith(prefix)),
  };
}

// ---------- helpers ----------

const json = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });
const fail = (status, error, extra = {}) => json(status, { error, ...extra });

const token = (bytes) => randomBytes(bytes).toString("base64url");
const sha256hex = (s) => createHash("sha256").update(s).digest("hex");
const now = () => new Date().toISOString();

const eventKey = (id) => `events/${id}`;
const claimKey = (id, pid) => `claims/${id}/${pid}`;
// Kept apart from the claim so a PIN reset or a redraw doesn't throw the hint away.
const wishKey = (id, pid) => `wishes/${id}/${pid}`;
const userKey = (uid) => `users/${uid}`;
const emailKey = (email) => `emails/${sha256hex(email)}`;
const sessionPrefix = (uid) => `sessions/${uid}/`;
const sessionKey = (uid, secret) => `${sessionPrefix(uid)}${sha256hex(secret)}`;
// One per (user, event): { eventId, organiser, pid }. Powers the dashboard.
const membershipPrefix = (uid) => `memberships/${uid}/`;
const membershipKey = (uid, eventId) => `${membershipPrefix(uid)}${eventId}`;
// Anonymous messages between a person and their Secret Santa, keyed by the person receiving the gift.
const threadKey = (id, receiverPid) => `messages/${id}/${receiverPid}`;
// A thank-you note from the person who received a gift to their Secret Santa, keyed by the sender.
const thanksKey = (id, senderPid) => `thanks/${id}/${senderPid}`;
const rateKey = (bucket, key) => `ratelimit/${bucket}/${sha256hex(key)}`;
// The last gift ideas found for a person's hint (a cache, so asking again costs nothing).
const ideasKey = (id, receiverPid) => `ideas/${id}/${receiverPid}`;

async function hashSecret(secret) {
  const salt = token(16);
  const hash = (await scrypt(secret, salt, 32)).toString("hex");
  return { salt, hash };
}

async function secretMatches(secret, { salt, hash }) {
  const candidate = await scrypt(secret, salt, 32);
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

async function readBody(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    throw new InputError("invalid_json");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new InputError("invalid_json");
  return body;
}

// ---------- rate limits ----------

// Netlify puts the visitor's address in x-nf-client-connection-ip.
const clientIp = (req) =>
  req.headers.get("x-nf-client-connection-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";

async function countIn(store, bucket, key) {
  const r = await store.get(rateKey(bucket, key));
  return r && r.resetAt > Date.now() ? r.count : 0;
}

async function bump(store, bucket, key, windowMs) {
  const k = rateKey(bucket, key);
  const r = await store.get(k);
  const rec = r && r.resetAt > Date.now() ? r : { count: 0, resetAt: Date.now() + windowMs };
  rec.count += 1;
  await store.set(k, rec);
  return rec.count;
}

// Counts this request against a LIMITS bucket; true once it's over the limit.
async function overLimit(store, bucket, key, [limit, windowMs] = LIMITS[bucket]) {
  return (await bump(store, bucket, key, windowMs)) > limit;
}

// Wrong passwords are counted per account *and network*, so someone else can't lock you out by
// guessing from their own connection, plus a high per-account cap against spread-out guessing.
const failKeys = (req, user) => [`${user.id}|${clientIp(req)}`, user.id];

async function loginBlocked(store, req, user) {
  const [local, total] = failKeys(req, user);
  return (await countIn(store, "login-fail", local)) >= MAX_FAILED_LOGINS
    || (await countIn(store, "login-fail-total", total)) >= MAX_FAILED_LOGINS_TOTAL;
}

async function recordFailedLogin(store, req, user) {
  const [local, total] = failKeys(req, user);
  await bump(store, "login-fail", local, LOGIN_LOCK_MS);
  await bump(store, "login-fail-total", total, LOGIN_LOCK_MS);
}

const clearFailedLogins = (store, req, user) => store.del(rateKey("login-fail", failKeys(req, user)[0]));

// ---------- accounts ----------

const normalizeEmail = (email) => (typeof email === "string" ? email.trim().toLowerCase() : "");
const validEmail = (email) => email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validPassword = (pw) => typeof pw === "string" && pw.length >= MIN_PASSWORD && pw.length <= 200;

// "ABCD-EFGH-JKLM-NPQR": no 0/O/1/I so it can be copied from paper.
// 32 symbols divide 256 evenly, so taking b % 32 is unbiased.
function newRecoveryCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const chars = [...randomBytes(16)].map((b) => alphabet[b % alphabet.length]).join("");
  return chars.match(/.{4}/g).join("-");
}
const normalizeRecoveryCode = (code) => (typeof code === "string" ? code.toUpperCase().replace(/[^A-Z0-9]/g, "") : "");

const publicUser = (u) => ({ id: u.id, email: u.email, name: u.name });

function parseCookies(req) {
  const out = {};
  for (const part of (req.headers.get("cookie") ?? "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}

function sessionCookie(req, value, maxAgeSeconds) {
  const secure = new URL(req.url).protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`;
}

const parseSessionCookie = (req) => parseCookies(req)[SESSION_COOKIE]?.match(/^([A-Za-z0-9_-]{6,32})\.([A-Za-z0-9_-]{20,64})$/);

async function startSession(store, req, user) {
  const secret = token(32);
  await store.set(sessionKey(user.id, secret), { createdAt: now(), expiresAt: Date.now() + SESSION_MS });
  return { "set-cookie": sessionCookie(req, `${user.id}.${secret}`, SESSION_MS / 1000) };
}

async function currentUser(store, req) {
  const m = parseSessionCookie(req);
  if (!m) return null;
  const [, uid, secret] = m;
  const session = await store.get(sessionKey(uid, secret));
  if (!session || session.expiresAt < Date.now()) return null;
  return store.get(userKey(uid));
}

async function endAllSessions(store, uid) {
  for (const key of await store.list(sessionPrefix(uid))) await store.del(key);
}

async function updateMembership(store, uid, eventId, patch) {
  const key = membershipKey(uid, eventId);
  const m = { eventId, organiser: false, pid: null, ...(await store.get(key)), ...patch, updatedAt: now() };
  if (m.organiser || m.pid) await store.set(key, m);
  else await store.del(key);
}

// Looks up the account for an email. Unknown emails still pay for one scrypt so they take about as
// long as known ones.
async function findUser(store, email) {
  const ref = validEmail(email) ? await store.get(emailKey(email)) : null;
  const user = ref ? await store.get(userKey(ref.userId)) : null;
  if (!user) await scrypt("not-a-password", "not-a-real-salt", 32);
  return user;
}

async function signup(store, req) {
  if (await overLimit(store, "signup", clientIp(req))) return fail(429, "too_many_requests");
  const body = await readBody(req);
  const email = normalizeEmail(body.email);
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name || name.length > 40) return fail(400, "invalid_display_name");
  if (!validEmail(email)) return fail(400, "invalid_email");
  if (!validPassword(body.password)) return fail(400, "weak_password", { min: MIN_PASSWORD });

  const id = token(9);
  if (!(await store.create(emailKey(email), { userId: id }))) return fail(409, "email_taken");

  const recoveryCode = newRecoveryCode();
  const user = {
    id,
    email,
    name,
    password: await hashSecret(body.password),
    recovery: await hashSecret(normalizeRecoveryCode(recoveryCode)),
    createdAt: now(),
  };
  await store.set(userKey(id), user);
  return json(201, { user: publicUser(user), recoveryCode }, await startSession(store, req, user));
}

async function login(store, req) {
  const body = await readBody(req);
  const user = await findUser(store, normalizeEmail(body.email));
  if (!user) return fail(401, "bad_credentials");
  if (await loginBlocked(store, req, user)) return fail(429, "too_many_attempts");
  if (typeof body.password !== "string" || !(await secretMatches(body.password, user.password))) {
    await recordFailedLogin(store, req, user);
    return fail(401, "bad_credentials");
  }
  await clearFailedLogins(store, req, user);
  return json(200, { user: publicUser(user) }, await startSession(store, req, user));
}

async function recover(store, req) {
  const body = await readBody(req);
  if (!validPassword(body.password)) return fail(400, "weak_password", { min: MIN_PASSWORD });
  if (await overLimit(store, "recover", clientIp(req))) return fail(429, "too_many_attempts");
  const user = await findUser(store, normalizeEmail(body.email));
  if (!user) return fail(401, "bad_recovery");
  if (await loginBlocked(store, req, user)) return fail(429, "too_many_attempts");
  if (!(await secretMatches(normalizeRecoveryCode(body.code), user.recovery))) {
    await recordFailedLogin(store, req, user);
    return fail(401, "bad_recovery");
  }
  const recoveryCode = newRecoveryCode();
  user.password = await hashSecret(body.password);
  user.recovery = await hashSecret(normalizeRecoveryCode(recoveryCode));
  await store.set(userKey(user.id), user);
  await clearFailedLogins(store, req, user);
  await endAllSessions(store, user.id); // sign out everywhere else
  return json(200, { user: publicUser(user), recoveryCode }, await startSession(store, req, user));
}

async function logout(store, req) {
  const m = parseSessionCookie(req);
  if (m) await store.del(sessionKey(m[1], m[2]));
  return json(200, { ok: true }, { "set-cookie": sessionCookie(req, "", 0) });
}

// Signed-in changes that need the current password: a new password and/or a new recovery code.
async function checkCurrentPassword(store, req, user, body) {
  if (await loginBlocked(store, req, user)) return fail(429, "too_many_attempts");
  if (typeof body.current !== "string" || !(await secretMatches(body.current, user.password))) {
    await recordFailedLogin(store, req, user);
    return fail(401, "bad_password");
  }
  return null;
}

async function changeSecrets(store, req, user) {
  const body = await readBody(req);
  const bad = await checkCurrentPassword(store, req, user, body);
  if (bad) return bad;
  const out = {};
  if (body.password !== undefined) {
    if (!validPassword(body.password)) return fail(400, "weak_password", { min: MIN_PASSWORD });
    user.password = await hashSecret(body.password);
  }
  if (body.newRecoveryCode) {
    out.recoveryCode = newRecoveryCode();
    user.recovery = await hashSecret(normalizeRecoveryCode(out.recoveryCode));
  }
  await store.set(userKey(user.id), user);
  return json(200, { ok: true, ...out });
}

// Removes the account and everything tied to it: Secret Santas it organises (for everyone), its names
// in other Secret Santas (with their hints and messages), sessions and the email.
async function deleteAccount(store, req, user) {
  const body = await readBody(req);
  const bad = await checkCurrentPassword(store, req, user, body);
  if (bad) return bad;

  for (const key of await store.list(membershipPrefix(user.id))) {
    const m = await store.get(key);
    const event = m && (await store.get(eventKey(m.eventId)));
    if (event?.ownerId === user.id) await deleteEventData(store, event);
    else if (event) {
      for (const p of event.participants) {
        const c = await store.get(claimKey(event.id, p.id));
        if (c?.userId === user.id) await removePersonData(store, event, p.id);
      }
    }
    await store.del(key);
  }
  await endAllSessions(store, user.id);
  await store.del(emailKey(user.email));
  await store.del(userKey(user.id));
  return json(200, { ok: true }, { "set-cookie": sessionCookie(req, "", 0) });
}

async function me(store, user, isSiteAdmin) {
  if (!user) return json(200, { user: null });
  const keys = await store.list(membershipPrefix(user.id));
  const memberships = await Promise.all(keys.map((k) => store.get(k)));
  const events = [];
  for (const m of memberships) {
    if (!m) continue;
    const event = await store.get(eventKey(m.eventId));
    if (!event) {
      await store.del(membershipKey(user.id, m.eventId)); // the event was deleted
      continue;
    }
    const claimRec = m.pid ? await store.get(claimKey(event.id, m.pid)) : null;
    const done = exchangeDone(event);
    const nameOf = (pid) => event.participants.find((p) => p.id === pid)?.name ?? null;
    const santaOf = (pid) => Object.keys(event.assignments).find((g) => event.assignments[g] === pid);
    events.push({
      ...publicDetails(event),
      createdAt: event.createdAt,
      organiser: event.ownerId === user.id,
      participantName: nameOf(m.pid),
      bought: Boolean(claimRec && isCurrent(claimRec.boughtAt, event)),
      past: done,
      // Once the exchange is over it's safe to name who you bought for; your own Santa only after the big reveal.
      gaveTo: done && m.pid ? nameOf(event.assignments[m.pid]) : null,
      gotFrom: bigRevealOn(event) && m.pid ? nameOf(santaOf(m.pid)) : null,
    });
  }
  // Coming up: soonest first, undated last. Past: most recent first.
  events.sort((a, b) =>
    a.past !== b.past ? (a.past ? 1 : -1)
      : a.past ? (b.date ?? "").localeCompare(a.date ?? "") || b.createdAt.localeCompare(a.createdAt)
      : (a.date ?? "9999").localeCompare(b.date ?? "9999") || b.createdAt.localeCompare(a.createdAt));
  return json(200, { user: { ...publicUser(user), admin: isSiteAdmin(user) }, events });
}

// ---------- events ----------

function parseDetails(body) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name || name.length > 80) throw new InputError("invalid_name");

  let budget = null;
  if (body.budget !== undefined && body.budget !== null && body.budget !== "") {
    budget = Number(body.budget);
    if (!Number.isFinite(budget) || budget < 0 || budget > 10_000) throw new InputError("invalid_budget");
  }

  const currency = body.currency ?? DEFAULT_CURRENCY;
  if (!CURRENCIES.includes(currency)) throw new InputError("invalid_currency");

  let date = null;
  if (body.date) {
    if (typeof body.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(body.date) || isNaN(Date.parse(body.date))) {
      throw new InputError("invalid_date");
    }
    date = body.date;
  }

  const message = typeof body.message === "string" ? body.message.trim().slice(0, 500) : "";

  // Gift ideas are off unless the organiser switches them on. The country picks local shops.
  const ideas = body.ideas === true;
  const country = body.country === undefined || body.country === null || body.country === "" ? null : body.country;
  if (country !== null && !COUNTRIES.includes(country)) throw new InputError("invalid_country");
  return { name, budget, currency, date, message, ideas, country };
}

// participants: names, or { id, name } to keep an existing person (ids not in keepIds get a new one).
// exclusions: pairs of indexes into participants.
function parsePeople(body, keepIds = new Set()) {
  if (!Array.isArray(body.participants)) throw new InputError("too_few");
  const entries = body.participants.map((e) =>
    typeof e === "string" ? { id: null, name: e.trim() } : { id: typeof e?.id === "string" ? e.id : null, name: typeof e?.name === "string" ? e.name.trim() : "" },
  );
  if (entries.length < MIN_PEOPLE) throw new InputError("too_few");
  if (entries.length > MAX_PEOPLE) throw new InputError("too_many");
  if (entries.some((e) => !e.name || e.name.length > 40)) throw new InputError("invalid_participant");
  const seen = new Set();
  for (const { name } of entries) {
    const k = name.toLocaleLowerCase();
    if (seen.has(k)) throw new InputError("duplicate_name", { name });
    seen.add(k);
  }
  const usedIds = new Set();
  const participants = entries.map(({ id, name }) => {
    const keep = id && keepIds.has(id) && !usedIds.has(id);
    if (keep) usedIds.add(id);
    return { id: keep ? id : token(6), name };
  });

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
  return { participants, exclusions };
}

// Exclusions are hard rules. "avoid" (last year's pairs) is honoured when a draw is still possible.
function drawFor({ participants, exclusions, avoid = [] }) {
  const ids = participants.map((p) => p.id);
  const hard = forbiddenPairs(exclusions);
  if (avoid.length) {
    const soft = new Set(hard);
    for (const [giver, receiver] of avoid) soft.add(`${giver}>${receiver}`);
    const preferred = drawAssignments(ids, soft);
    if (preferred) return preferred;
  }
  return drawAssignments(ids, hard);
}

// Timestamps such as "opened" and "bought" only count for the current draw.
const isCurrent = (at, event) => Boolean(at && at >= event.drawnAt);

// The organiser has shown everyone who had whom (for the current draw).
const bigRevealOn = (event) => isCurrent(event.revealedAt, event);
// The exchange date has passed (in UTC), or the organiser has done the big reveal.
const exchangeDone = (event) => bigRevealOn(event) || Boolean(event.date && now().slice(0, 10) > event.date);

const allMatches = (event) =>
  event.participants.map((p) => ({ giver: p.name, receiver: event.participants.find((r) => r.id === event.assignments[p.id])?.name }));

const publicDetails = (event) => ({
  id: event.id,
  name: event.name,
  budget: event.budget,
  currency: event.currency ?? DEFAULT_CURRENCY,
  date: event.date,
  message: event.message,
  ideas: Boolean(event.ideas),
  country: countryFor(event),
});

const loadClaims = (store, event) =>
  Promise.all(event.participants.map((p) => store.get(claimKey(event.id, p.id))));

async function loadThread(store, event, receiverPid) {
  const t = await store.get(threadKey(event.id, receiverPid));
  return t && t.drawnAt === event.drawnAt ? t.items : []; // a redraw starts a fresh conversation
}

async function loadThanks(store, event, senderPid) {
  const t = await store.get(thanksKey(event.id, senderPid));
  return t && t.drawnAt === event.drawnAt ? t.text : "";
}

async function revealPayload(store, event, person, claim) {
  const receiver = event.participants.find((p) => p.id === event.assignments[person.id]);
  const santaPid = Object.keys(event.assignments).find((g) => event.assignments[g] === person.id);
  const [mine, theirs, withRecipient, withSanta, thanksFromRecipient, myThanks] = await Promise.all([
    store.get(wishKey(event.id, person.id)),
    store.get(wishKey(event.id, receiver.id)),
    loadThread(store, event, receiver.id),
    loadThread(store, event, person.id),
    loadThanks(store, event, receiver.id),
    loadThanks(store, event, person.id),
  ]);
  const revealed = bigRevealOn(event);
  const savedIdeas = event.ideas && theirs ? await loadIdeas(store, event, receiver.id, theirs.text) : null;
  return {
    pid: person.id,
    you: person.name,
    receiver: receiver.name,
    myWish: mine?.text ?? "",
    receiverWish: theirs?.text ?? "",
    account: Boolean(claim.userId),
    // Opened the present for the current draw (a redraw closes it again).
    opened: isCurrent(claim.openedAt, event),
    bought: isCurrent(claim.boughtAt, event),
    // You (as Santa) and the person you're buying for; you and your own Santa. Never says who anyone is.
    withRecipient,
    withSanta,
    // After the exchange: thank-you notes. Your own Santa is only named after the big reveal.
    done: exchangeDone(event),
    bigReveal: revealed,
    santa: revealed ? event.participants.find((p) => p.id === santaPid)?.name ?? null : null,
    thanksFromRecipient,
    myThanks,
    matches: revealed ? allMatches(event) : null,
    savedIdeas,
    shareUrlPath: `/e/${event.id}`,
    ...publicDetails(event),
  };
}

async function createEvent(store, req, user) {
  if (!user) return fail(401, "sign_in_required");
  if (await overLimit(store, "create", user.id)) return fail(429, "too_many_requests");
  const body = await readBody(req);
  const input = { ...parseDetails(body), ...parsePeople(body) };
  const assignments = drawFor(input);
  if (!assignments) return fail(422, "impossible_draw");

  const id = token(9);
  const event = { ...input, id, ownerId: user.id, assignments, createdAt: now(), drawnAt: now() };
  await store.set(eventKey(id), event);
  await updateMembership(store, user.id, id, { organiser: true });
  return json(201, { id });
}

async function userPidIn(store, event, uid) {
  const claims = await loadClaims(store, event);
  return event.participants.find((p, i) => claims[i]?.userId === uid)?.id ?? null;
}

async function getEvent(store, event, user) {
  const claims = await loadClaims(store, event);
  const mine = user ? event.participants.find((p, i) => claims[i]?.userId === user.id) : null;
  return json(200, {
    ...publicDetails(event),
    participants: event.participants.map((p, i) => ({
      id: p.id,
      name: p.name,
      claimed: Boolean(claims[i]),
      account: Boolean(claims[i]?.userId),
    })),
    me: user ? { ...publicUser(user), pid: mine?.id ?? null, organiser: event.ownerId === user.id } : null,
    // The big reveal: everyone can see who had whom once the organiser switches it on.
    matches: bigRevealOn(event) ? allMatches(event) : null,
  });
}

// With a PIN: a guest claim. Without one: a claim for the signed-in account.
async function claim(store, req, event, user) {
  const { pid, pin } = await readBody(req);
  const person = event.participants.find((p) => p.id === pid);
  if (!person) return fail(404, "unknown_participant");

  const t = now();
  /** @type {{ userId?: string, claimedAt: string, lastRevealAt: string, [k: string]: any }} */
  let record;
  if (pin === undefined || pin === null) {
    if (!user) return fail(401, "sign_in_required");
    if (await userPidIn(store, event, user.id)) return fail(409, "already_joined");
    record = { userId: user.id, claimedAt: t, lastRevealAt: t };
  } else {
    if (!validPin(pin)) return fail(400, "invalid_pin");
    record = { ...(await hashSecret(pin)), failed: 0, claimedAt: t, lastRevealAt: t };
  }

  if (!(await store.create(claimKey(event.id, pid), record))) return fail(409, "already_claimed");
  if (record.userId) await updateMembership(store, user.id, event.id, { pid });
  return json(200, await revealPayload(store, event, person, record));
}

// Proves the caller owns a name: the signed-in account for account claims, the PIN otherwise.
// Returns { person, claim, body } or { error: Response }.
async function authenticate(store, req, event, user, { markRevealed }) {
  const body = await readBody(req);
  const { pid, pin } = body;
  const person = event.participants.find((p) => p.id === pid);
  if (!person) return { error: fail(404, "unknown_participant") };

  const key = claimKey(event.id, pid);
  const c = await store.get(key);
  if (!c) return { error: fail(404, "not_claimed") };

  if (c.userId) {
    if (!user) return { error: fail(401, "account_claim") };
    if (user.id !== c.userId) return { error: fail(403, "account_claim") };
  } else {
    if (typeof pin !== "string") return { error: fail(400, "invalid_pin") };
    if (c.failed >= MAX_FAILED_PINS) return { error: fail(423, "locked") };
    if (!(await secretMatches(pin, c))) {
      c.failed += 1;
      await store.set(key, c);
      if (c.failed >= MAX_FAILED_PINS) return { error: fail(423, "locked") };
      return { error: fail(401, "wrong_pin", { attemptsLeft: MAX_FAILED_PINS - c.failed }) };
    }
  }

  const dirty = markRevealed || c.failed;
  if (!c.userId) c.failed = 0;
  if (markRevealed) c.lastRevealAt = now();
  if (dirty) await store.set(key, c);
  return { person, claim: c, body };
}

async function reveal(store, req, event, user) {
  const auth = await authenticate(store, req, event, user, { markRevealed: true });
  if (auth.error) return auth.error;
  return json(200, await revealPayload(store, event, auth.person, auth.claim));
}

async function saveWish(store, req, event, user) {
  const auth = await authenticate(store, req, event, user, { markRevealed: false });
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

async function markOpened(store, req, event, user) {
  const auth = await authenticate(store, req, event, user, { markRevealed: false });
  if (auth.error) return auth.error;
  const key = claimKey(event.id, auth.person.id);
  const c = await store.get(key);
  c.openedAt = now();
  await store.set(key, c);
  return json(200, { ok: true });
}

async function markBought(store, req, event, user) {
  const auth = await authenticate(store, req, event, user, { markRevealed: false });
  if (auth.error) return auth.error;
  const key = claimKey(event.id, auth.person.id);
  const c = await store.get(key);
  c.boughtAt = auth.body.bought ? now() : null;
  await store.set(key, c);
  return json(200, { bought: Boolean(auth.body.bought) });
}

// to: "recipient" (you, as Santa, write to the person you're buying for) or "santa" (you reply to yours).
async function postMessage(store, req, event, user) {
  const auth = await authenticate(store, req, event, user, { markRevealed: false });
  if (auth.error) return auth.error;
  const { to, text } = auth.body;
  if (to !== "recipient" && to !== "santa") return fail(400, "invalid_message");
  if (typeof text !== "string" || !text.trim()) return fail(400, "invalid_message");
  if (text.trim().length > MAX_MESSAGE_LENGTH) return fail(400, "message_too_long", { max: MAX_MESSAGE_LENGTH });
  if (await overLimit(store, "message", `${event.id}|${auth.person.id}`)) return fail(429, "too_many_requests");

  const receiverPid = to === "recipient" ? event.assignments[auth.person.id] : auth.person.id;
  const items = await loadThread(store, event, receiverPid);
  items.push({ from: to === "recipient" ? "santa" : "recipient", text: text.trim(), at: now() });
  await store.set(threadKey(event.id, receiverPid), { drawnAt: event.drawnAt, items: items.slice(-MAX_THREAD) });
  return json(200, { items: items.slice(-MAX_THREAD) });
}

// ---------- gift ideas ----------

// The search depends on the hint, budget, currency and country; any change means a fresh search.
const ideasFingerprint = (event, hint) => sha256hex(JSON.stringify([hint, event.budget, event.currency, countryFor(event)]));

async function loadIdeas(store, event, receiverPid, hint) {
  const saved = await store.get(ideasKey(event.id, receiverPid));
  return saved && saved.drawnAt === event.drawnAt && saved.fingerprint === ideasFingerprint(event, hint)
    ? { items: saved.items, at: saved.at }
    : null;
}

// The Santa asks for ideas for the person they drew. Only the hint, budget, currency, country and
// language are sent to the search, never anyone's name.
async function giftIdeas(store, req, event, user, findIdeas, monthlyCap) {
  const auth = await authenticate(store, req, event, user, { markRevealed: false });
  if (auth.error) return auth.error;
  if (!event.ideas) return fail(403, "ideas_off");
  if (!findIdeas) return fail(503, "ideas_unavailable");
  const receiverPid = event.assignments[auth.person.id];
  const wish = await store.get(wishKey(event.id, receiverPid));
  if (!wish?.text) return fail(409, "no_hint");

  const saved = await loadIdeas(store, event, receiverPid, wish.text);
  if (saved) return json(200, { ...saved, cached: true });

  if (await overLimit(store, "ideas", `${event.id}|${auth.person.id}`)) return fail(429, "ideas_limit");
  if (await overLimit(store, "ideas-site", "all", [monthlyCap, 30 * 24 * HOUR])) return fail(429, "ideas_busy");

  let items;
  try {
    items = await findIdeas({
      hint: wish.text,
      budget: event.budget,
      currency: event.currency ?? DEFAULT_CURRENCY,
      country: countryFor(event),
      lang: auth.body.lang === "de" ? "de" : "en",
    });
  } catch (err) {
    if (err instanceof IdeasError) return fail(502, err.code);
    console.error(err);
    return fail(502, "ideas_failed");
  }
  const record = { drawnAt: event.drawnAt, fingerprint: ideasFingerprint(event, wish.text), items, at: now() };
  await store.set(ideasKey(event.id, receiverPid), record);
  return json(200, { items, at: record.at, cached: false });
}

// A thank-you to your own Secret Santa, once the exchange is over. Empty text removes it.
async function saveThanks(store, req, event, user) {
  const auth = await authenticate(store, req, event, user, { markRevealed: false });
  if (auth.error) return auth.error;
  if (!exchangeDone(event)) return fail(409, "too_early");
  const { text } = auth.body;
  if (typeof text !== "string") return fail(400, "invalid_message");
  const clean = text.trim();
  if (clean.length > MAX_MESSAGE_LENGTH) return fail(400, "message_too_long", { max: MAX_MESSAGE_LENGTH });
  if (await overLimit(store, "message", `${event.id}|${auth.person.id}`)) return fail(429, "too_many_requests");
  const key = thanksKey(event.id, auth.person.id);
  if (clean) await store.set(key, { drawnAt: event.drawnAt, text: clean, at: now() });
  else await store.del(key);
  return json(200, { myThanks: clean });
}

// The reveal page asks for this every so often to pick up new messages, hints and thank-yous.
async function updates(store, req, event, user) {
  const auth = await authenticate(store, req, event, user, { markRevealed: false });
  if (auth.error) return auth.error;
  return json(200, await revealPayload(store, event, auth.person, auth.claim));
}

// Moves a guest (PIN) claim over to the signed-in account. The PIN stops working afterwards.
async function linkToAccount(store, req, event, user) {
  if (!user) return fail(401, "sign_in_required");
  const auth = await authenticate(store, req, event, user, { markRevealed: false });
  if (auth.error) return auth.error;
  if (auth.claim.userId) return json(200, await revealPayload(store, event, auth.person, auth.claim));
  if (await userPidIn(store, event, user.id)) return fail(409, "already_joined");

  const { claimedAt, lastRevealAt, openedAt, boughtAt } = auth.claim;
  const record = { userId: user.id, claimedAt, lastRevealAt, ...(openedAt && { openedAt }), ...(boughtAt && { boughtAt }) };
  await store.set(claimKey(event.id, auth.person.id), record);
  await updateMembership(store, user.id, event.id, { pid: auth.person.id });
  return json(200, await revealPayload(store, event, auth.person, record));
}

// ---------- site admin ----------

async function loadAll(store, prefix) {
  const keys = await store.list(prefix);
  return (await Promise.all(keys.map((k) => store.get(k)))).filter(Boolean);
}

async function siteOverview(store) {
  const [events, users] = await Promise.all([loadAll(store, "events/"), loadAll(store, "users/")]);
  const byId = new Map(users.map((u) => [u.id, u]));
  const eventRows = await Promise.all(
    events.map(async (event) => {
      const claims = await loadClaims(store, event);
      const owner = byId.get(event.ownerId);
      return {
        ...publicDetails(event),
        createdAt: event.createdAt,
        owner: owner ? { name: owner.name, email: owner.email } : null,
        people: event.participants.length,
        joined: claims.filter(Boolean).length,
      };
    }),
  );
  eventRows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const ownedCount = (uid) => events.filter((e) => e.ownerId === uid).length;
  const userRows = users
    .map((u) => ({ id: u.id, name: u.name, email: u.email, createdAt: u.createdAt, organising: ownedCount(u.id) }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return json(200, { events: eventRows, users: userRows });
}

// Everything except sessions and rate-limit counters, as one JSON file.
async function exportAll(store) {
  const keys = (await store.list("")).filter((k) => !k.startsWith("sessions/") && !k.startsWith("ratelimit/"));
  const data = {};
  for (const k of keys.sort()) data[k] = await store.get(k);
  return json(200, { format: "secret-santa-backup", version: 1, exportedAt: now(), data }, {
    "content-disposition": `attachment; filename="secret-santa-backup-${now().slice(0, 10)}.json"`,
  });
}

// Writes every record from a backup back (newer records not in the backup are left alone).
async function importAll(store, req) {
  const body = await readBody(req);
  if (body.format !== "secret-santa-backup" || !body.data || typeof body.data !== "object") return fail(400, "invalid_backup");
  const allowed = /^(events|claims|wishes|users|emails|memberships|messages|thanks)\/[A-Za-z0-9_\/-]+$/;
  const entries = Object.entries(body.data);
  if (entries.some(([k, v]) => !allowed.test(k) || !v || typeof v !== "object")) return fail(400, "invalid_backup");
  for (const [k, v] of entries) await store.set(k, v);
  return json(200, { ok: true, restored: entries.length });
}

// The full draw with everyone's hints. Site admins only.
async function adminDraw(store, event) {
  const wishes = await Promise.all(event.participants.map((p) => store.get(wishKey(event.id, p.id))));
  const nameOf = new Map(event.participants.map((p) => [p.id, p.name]));
  const hintOf = new Map(event.participants.map((p, i) => [p.id, wishes[i]?.text ?? ""]));
  return json(200, {
    drawnAt: event.drawnAt,
    // The hint shown is the receiver's: what the giver should buy.
    matches: event.participants.map((p) => ({
      giver: p.name,
      receiver: nameOf.get(event.assignments[p.id]),
      hint: hintOf.get(event.assignments[p.id]) ?? "",
    })),
  });
}

// ---------- organiser ----------

async function adminStatus(store, event, user, isSiteAdmin) {
  const [claims, wishes] = await Promise.all([
    loadClaims(store, event),
    Promise.all(event.participants.map((p) => store.get(wishKey(event.id, p.id)))),
  ]);
  const siteAdmin = isSiteAdmin(user);
  const owner = siteAdmin && event.ownerId !== user.id ? await store.get(userKey(event.ownerId)) : null;
  return json(200, {
    ...publicDetails(event),
    createdAt: event.createdAt,
    drawnAt: event.drawnAt,
    canSeeDraw: siteAdmin,
    bigReveal: bigRevealOn(event),
    done: exchangeDone(event),
    exclusions: event.exclusions,
    avoidsLastYear: Boolean(event.avoid?.length),
    // Shown to a site admin looking at someone else's Secret Santa.
    owner: owner ? { name: owner.name, email: owner.email } : null,
    participants: event.participants.map((p, i) => {
      const c = claims[i];
      return {
        id: p.id,
        name: p.name,
        claimed: Boolean(c),
        account: Boolean(c?.userId),
        locked: Boolean(c && !c.userId && c.failed >= MAX_FAILED_PINS),
        lastRevealAt: c?.lastRevealAt ?? null,
        hasWish: Boolean(wishes[i]),
        // Saw a match from a draw that has since been replaced.
        stale: Boolean(c && c.lastRevealAt < event.drawnAt),
      };
    }),
  });
}

// Removes one person's claim, hint and messages (their account keeps working elsewhere).
async function removePersonData(store, event, pid) {
  const c = await store.get(claimKey(event.id, pid));
  if (c?.userId) await updateMembership(store, c.userId, event.id, { pid: null });
  await store.del(claimKey(event.id, pid));
  await store.del(wishKey(event.id, pid));
  await store.del(threadKey(event.id, pid));
  await store.del(thanksKey(event.id, pid));
  await store.del(ideasKey(event.id, pid));
}

async function deleteEventData(store, event) {
  const claims = await loadClaims(store, event);
  for (const [i, p] of event.participants.entries()) {
    if (claims[i]?.userId) await store.del(membershipKey(claims[i].userId, event.id));
    await store.del(claimKey(event.id, p.id));
    await store.del(wishKey(event.id, p.id));
    await store.del(threadKey(event.id, p.id));
    await store.del(thanksKey(event.id, p.id));
    await store.del(ideasKey(event.id, p.id));
  }
  await store.del(membershipKey(event.ownerId, event.id));
  await store.del(eventKey(event.id));
}

// Change details freely. Adding or removing people, or changing the rules, needs a new draw, which
// the organiser has to confirm (everyone who already looked will need to look again).
async function adminEdit(store, req, event) {
  const body = await readBody(req);
  const details = parseDetails(body);
  const { participants, exclusions } = parsePeople(body, new Set(event.participants.map((p) => p.id)));

  const newIds = new Set(participants.map((p) => p.id));
  const removed = event.participants.filter((p) => !newIds.has(p.id));
  const added = participants.filter((p) => !event.participants.some((o) => o.id === p.id));
  const rules = (list) => new Set(list.map(([a, b]) => [a, b].sort().join("|")));
  const before = rules(event.exclusions), after = rules(exclusions);
  const rulesChanged = before.size !== after.size || [...after].some((r) => !before.has(r));
  const needsRedraw = removed.length > 0 || added.length > 0 || rulesChanged;

  if (needsRedraw && body.confirmRedraw !== true) {
    return fail(409, "redraw_required", { added: added.map((p) => p.name), removed: removed.map((p) => p.name) });
  }

  const next = { ...event, ...details, participants, exclusions, updatedAt: now() };
  if (needsRedraw) {
    const assignments = drawFor(next);
    if (!assignments) return fail(422, "impossible_draw");
    next.assignments = assignments;
    next.drawnAt = now();
  }
  for (const p of removed) await removePersonData(store, event, p.id);
  await store.set(eventKey(event.id), next);
  return json(200, { ok: true, redrawn: needsRedraw });
}

// "Same again next year": same people and rules, a year later, avoiding this year's pairs.
async function adminCopy(store, event, user) {
  const year = (event.date ? Number(event.date.slice(0, 4)) : new Date().getFullYear()) + 1;
  const name = /\b20\d{2}\b/.test(event.name)
    ? event.name.replace(/\b(20\d{2})\b/, (y) => String(Number(y) + 1))
    : `${event.name} ${year}`;
  const newId = new Map(event.participants.map((p) => [p.id, token(6)]));
  const participants = event.participants.map((p) => ({ id: newId.get(p.id), name: p.name }));
  const exclusions = event.exclusions.map(([a, b]) => [newId.get(a), newId.get(b)]);
  const avoid = Object.entries(event.assignments).map(([g, r]) => [newId.get(g), newId.get(r)]);

  const copy = {
    id: token(9),
    name: name.slice(0, 80),
    budget: event.budget,
    currency: event.currency ?? DEFAULT_CURRENCY,
    date: event.date ? `${year}${event.date.slice(4)}` : null,
    message: event.message,
    ideas: Boolean(event.ideas),
    country: event.country ?? null,
    participants,
    exclusions,
    avoid,
    ownerId: user.id,
    createdAt: now(),
    drawnAt: now(),
  };
  copy.assignments = drawFor(copy);
  if (!copy.assignments) return fail(422, "impossible_draw");
  await store.set(eventKey(copy.id), copy);
  await updateMembership(store, user.id, copy.id, { organiser: true });
  return json(201, { id: copy.id });
}

async function adminReset(store, req, event) {
  const { pid } = await readBody(req);
  if (!event.participants.some((p) => p.id === pid)) return fail(404, "unknown_participant");
  const c = await store.get(claimKey(event.id, pid));
  if (c?.userId) await updateMembership(store, c.userId, event.id, { pid: null });
  await store.del(claimKey(event.id, pid));
  return json(200, { ok: true });
}

async function adminRedraw(store, event) {
  const assignments = drawFor(event);
  if (!assignments) return fail(422, "impossible_draw");
  await store.set(eventKey(event.id), { ...event, assignments, drawnAt: now() });
  return json(200, { ok: true });
}

// on: show everyone who had whom (the matches go on the event page for all to see), or hide it again.
async function adminBigReveal(store, req, event) {
  const { on } = await readBody(req);
  await store.set(eventKey(event.id), { ...event, revealedAt: on ? now() : null });
  return json(200, { bigReveal: Boolean(on) });
}

async function adminDelete(store, event) {
  await deleteEventData(store, event);
  return json(200, { ok: true });
}

// ---------- router ----------

// Browsers send Origin on cross-site POSTs. Compare hosts only, since a proxy may change the scheme.
function sameSite(req, url) {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const host = new URL(origin).host;
    return host === url.host || host === req.headers.get("host");
  } catch {
    return false;
  }
}

// adminEmails: accounts with these emails are site admins (all events, all accounts, full draws).
// findIdeas: the gift-idea search (lib/ideas.mjs), or null when no API key is set up.
export function createApi(store, { adminEmails = [], findIdeas = null, ideasMonthlyCap = DEFAULT_IDEAS_MONTHLY } = {}) {
  const admins = new Set(adminEmails.map((e) => e.trim().toLowerCase()).filter(Boolean));
  const isSiteAdmin = (user) => Boolean(user && admins.has(user.email));

  return async function handle(req) {
    try {
      const url = new URL(req.url);
      const segments = url.pathname.replace(/^\/api\/?/, "").split("/").filter(Boolean);
      const method = req.method;

      // Sessions are cookies, so refuse cross-site writes (belt and braces on top of SameSite=Lax).
      if (method !== "GET" && !sameSite(req, url)) return fail(403, "bad_origin");

      const user = await currentUser(store, req);

      if (segments.length === 1 && segments[0] === "me") {
        if (method !== "GET") return fail(405, "method_not_allowed");
        const res = await me(store, user, isSiteAdmin);
        const body = await res.json();
        return json(200, { ...body, features: { ideas: Boolean(findIdeas) } });
      }

      if (segments[0] === "site-admin" && segments.length <= 2) {
        if (!user) return fail(401, "sign_in_required");
        if (!isSiteAdmin(user)) return fail(403, "unauthorized");
        const route = `${method} ${segments[1] ?? ""}`;
        if (route === "GET ") return await siteOverview(store);
        if (route === "GET export") return await exportAll(store);
        if (route === "POST import") return await importAll(store, req);
        return fail(404, "not_found");
      }

      if (segments.length === 2 && segments[0] === "auth" && method === "POST") {
        switch (segments[1]) {
          case "signup":
            return await signup(store, req);
          case "login":
            return await login(store, req);
          case "recover":
            return await recover(store, req);
          case "logout":
            return await logout(store, req);
          case "change":
            return user ? await changeSecrets(store, req, user) : fail(401, "sign_in_required");
          case "delete":
            return user ? await deleteAccount(store, req, user) : fail(401, "sign_in_required");
        }
      }

      if (segments[0] !== "events") return fail(404, "not_found");

      if (segments.length === 1) {
        return method === "POST" ? await createEvent(store, req, user) : fail(405, "method_not_allowed");
      }

      const id = segments[1];
      if (!/^[A-Za-z0-9_-]{6,32}$/.test(id)) return fail(404, "not_found");
      const event = await store.get(eventKey(id));
      if (!event) return fail(404, "not_found");

      const route = `${method} ${segments.slice(2).join("/")}`;
      switch (route) {
        case "GET ":
          return await getEvent(store, event, user);
        case "POST claim":
          return await claim(store, req, event, user);
        case "POST reveal":
          return await reveal(store, req, event, user);
        case "POST wish":
          return await saveWish(store, req, event, user);
        case "POST bought":
          return await markBought(store, req, event, user);
        case "POST message":
          return await postMessage(store, req, event, user);
        case "POST opened":
          return await markOpened(store, req, event, user);
        case "POST link":
          return await linkToAccount(store, req, event, user);
        case "POST thanks":
          return await saveThanks(store, req, event, user);
        case "POST updates":
          return await updates(store, req, event, user);
        case "POST ideas":
          return await giftIdeas(store, req, event, user, findIdeas, ideasMonthlyCap);
      }

      if (segments[2] === "admin") {
        if (!user) return fail(401, "sign_in_required");
        if (user.id !== event.ownerId && !isSiteAdmin(user)) return fail(403, "unauthorized");
        switch (route) {
          case "GET admin":
            return await adminStatus(store, event, user, isSiteAdmin);
          case "GET admin/draw":
            return isSiteAdmin(user) ? await adminDraw(store, event) : fail(403, "unauthorized");
          case "POST admin/reset":
            return await adminReset(store, req, event);
          case "POST admin/redraw":
            return await adminRedraw(store, event);
          case "POST admin/delete":
            return await adminDelete(store, event);
          case "POST admin/edit":
            return await adminEdit(store, req, event);
          case "POST admin/copy":
            return await adminCopy(store, event, user);
          case "POST admin/big-reveal":
            return await adminBigReveal(store, req, event);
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
