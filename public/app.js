// Shared helpers: translations, DOM building, API calls.

const dict = {
  en: {
    appTitle: "Secret Santa",
    tagline: "Draw names for the family gift exchange, and nobody can peek.",
    loading: "Loading…",
    copy: "Copy",
    copied: "Copied!",
    share: "Share",
    cancel: "Cancel",
    home: "Start a new Secret Santa",

    "create.heading": "Set up your gift exchange",
    "field.name": "Event name",
    "field.namePlaceholder": "Family Christmas 2026",
    "field.budget": "Gift budget (CHF)",
    "field.date": "Exchange date",
    "field.message": "Message for everyone (optional)",
    "field.messagePlaceholder": "e.g. We'll swap gifts after dinner on Christmas Eve!",
    "people.heading": "Who's taking part?",
    "people.hint": "Add everyone, including yourself. You need at least 3 people.",
    "people.placeholder": "Name",
    "people.add": "+ Add person",
    "people.remove": "Remove",
    "rules.heading": "Who shouldn't draw each other?",
    "rules.hint": "For example couples, or people who live together. Optional.",
    "rules.add": "+ Add rule",
    "rules.and": "and",
    "rules.choose": "Choose…",
    submit: "Draw names",
    drawing: "Drawing…",

    "created.heading": "Names drawn! 🎉",
    "created.share": "Share this link with the family",
    "created.shareHint":
      "Send it on WhatsApp or by email. Everyone picks their name, chooses a PIN and sees who they're buying for.",
    "created.admin": "Your organiser link",
    "created.adminHint":
      "Keep this one to yourself. It shows who has opened their match and lets you reset forgotten PINs. It never shows who drew whom.",
    "created.openAdmin": "Open organiser page",
    myEvents: "Events you've created on this device",

    "event.whoAreYou": "Who are you?",
    "event.pinSet": "PIN set",
    "event.choosePin": "Hi {name}! Choose a PIN",
    "event.choosePinHint":
      "4 to 8 digits. You'll need it to see your match again, so pick one you'll remember.",
    "event.pin": "PIN",
    "event.pinConfirm": "Repeat PIN",
    "event.setPin": "Save PIN and reveal",
    "event.enterPin": "Welcome back, {name}",
    "event.enterPinHint": "Enter your PIN to see your match again.",
    "event.reveal": "Show my match",
    "event.notYou": "← Not {name}?",
    "event.forgot": "Forgot your PIN? Ask the organiser to reset it.",
    "event.tapToOpen": "Tap to open",
    "event.youAreSanta": "{name}, you're the Secret Santa for",
    "event.budget": "Budget: CHF {amount}",
    "event.date": "Gift exchange: {date}",
    "event.keepSecret": "Shh! Keep it secret 🤫",
    "event.hide": "Hide and close",

    "wish.theirsHeading": "{name}'s gift hint",
    "wish.theirsEmpty": "{name} hasn't added a hint yet. Check back later. It'll show up here.",
    "wish.mineHeading": "Your gift hint",
    "wish.mineHint":
      "Your Secret Santa will see this, but you won't find out who they are. Ideas, sizes, hobbies, or things you'd rather not get. You can change it any time.",
    "wish.placeholder": "e.g. I love board games and dark chocolate. Shoe size 42. No more mugs please!",
    "wish.save": "Save my hint",
    "wish.saved": "Saved! Your Secret Santa can see it now.",

    "admin.heading": "Organiser page",
    "admin.privacy": "This page never shows who drew whom, so you can take part too.",
    "admin.shareLink": "Link for the family",
    "admin.progress": "{done} of {total} have seen their match",
    "admin.waiting": "Not opened yet",
    "admin.opened": "Opened {date}",
    "admin.stale": "Saw the old draw. Needs to look again",
    "admin.locked": "Locked (too many wrong PINs)",
    "admin.hasWish": "Gift hint added",
    "admin.reset": "Reset PIN",
    "admin.confirmReset": "Sure? Reset",
    "admin.resetDone": "PIN reset for {name}. They can now choose a new one.",
    "admin.redrawHeading": "Redraw names",
    "admin.redrawHint":
      "Draws new matches for everyone. Anyone who already saw their match will need to look again. Only use this if something went wrong.",
    "admin.redraw": "Redraw names",
    "admin.confirmRedraw": "Yes, redraw for everyone",
    "admin.redrawDone": "New names drawn. Tell everyone to check their match again.",
    "admin.noKey": "This organiser link is incomplete. Use the full link you saved when you created the event.",

    "error.invalid_name": "Please give the event a name.",
    "error.too_few": "You need at least 3 people.",
    "error.too_many": "The maximum is 50 people.",
    "error.duplicate_name": "Each name can only appear once: {name}",
    "error.invalid_participant": "Names can be up to 40 characters.",
    "error.invalid_budget": "The budget must be a number between 0 and 10,000.",
    "error.invalid_date": "Please enter a valid date.",
    "error.invalid_exclusion": "Please complete or remove the unfinished rule.",
    "error.impossible_draw": "No draw is possible with these rules. Try removing one.",
    "error.network": "Couldn't reach the server. Check your connection and try again.",
    "error.not_found": "This event doesn't exist. Please check the link.",
    "error.unknown_participant": "This name isn't part of the event any more. Reload the page.",
    "error.wrong_pin": "Wrong PIN. {attemptsLeft} attempts left.",
    "error.locked": "Too many wrong attempts. Ask the organiser to reset your PIN.",
    "error.already_claimed":
      "Someone has already set a PIN for this name. If that wasn't you, ask the organiser to reset it.",
    "error.not_claimed": "No PIN has been set for this name yet.",
    "error.invalid_pin": "The PIN must be 4 to 8 digits.",
    "error.pin_mismatch": "The PINs don't match.",
    "error.unauthorized": "This organiser link isn't valid.",
    "error.invalid_wish": "Please enter your hint as text.",
    "error.wish_too_long": "The hint can be up to {max} characters.",
    "error.generic": "Something went wrong. Please try again.",
  },
  // Swiss Standard German: "ss" instead of "ß".
  de: {
    appTitle: "Wichteln",
    tagline: "Namen fürs Familien-Wichteln ziehen, ohne dass jemand spicken kann.",
    loading: "Wird geladen…",
    copy: "Kopieren",
    copied: "Kopiert!",
    share: "Teilen",
    cancel: "Abbrechen",
    home: "Neues Wichteln starten",

    "create.heading": "Wichteln einrichten",
    "field.name": "Name des Anlasses",
    "field.namePlaceholder": "Familienweihnacht 2026",
    "field.budget": "Geschenkbudget (CHF)",
    "field.date": "Datum des Geschenkaustauschs",
    "field.message": "Nachricht an alle (optional)",
    "field.messagePlaceholder": "z. B. Wir tauschen die Geschenke an Heiligabend nach dem Essen aus!",
    "people.heading": "Wer macht mit?",
    "people.hint": "Alle eintragen, auch dich selbst. Es braucht mindestens 3 Personen.",
    "people.placeholder": "Name",
    "people.add": "+ Person hinzufügen",
    "people.remove": "Entfernen",
    "rules.heading": "Wer soll sich nicht gegenseitig ziehen?",
    "rules.hint": "Zum Beispiel Paare oder Personen, die zusammen wohnen. Optional.",
    "rules.add": "+ Regel hinzufügen",
    "rules.and": "und",
    "rules.choose": "Auswählen…",
    submit: "Namen ziehen",
    drawing: "Wird gezogen…",

    "created.heading": "Namen gezogen! 🎉",
    "created.share": "Diesen Link mit der Familie teilen",
    "created.shareHint":
      "Per WhatsApp oder E-Mail verschicken. Alle wählen ihren Namen, legen eine PIN fest und sehen, wen sie beschenken.",
    "created.admin": "Dein Organisations-Link",
    "created.adminHint":
      "Diesen Link behältst du für dich. Damit siehst du, wer schon nachgeschaut hat, und kannst vergessene PINs zurücksetzen. Wer wen gezogen hat, zeigt er nie an.",
    "created.openAdmin": "Organisationsseite öffnen",
    myEvents: "Deine Anlässe auf diesem Gerät",

    "event.whoAreYou": "Wer bist du?",
    "event.pinSet": "PIN festgelegt",
    "event.choosePin": "Hallo {name}! Wähle eine PIN",
    "event.choosePinHint":
      "4 bis 8 Ziffern. Du brauchst sie, um später nochmals nachzuschauen. Wähle also eine, die du dir merken kannst.",
    "event.pin": "PIN",
    "event.pinConfirm": "PIN wiederholen",
    "event.setPin": "PIN speichern und aufdecken",
    "event.enterPin": "Willkommen zurück, {name}",
    "event.enterPinHint": "Gib deine PIN ein, um nochmals nachzuschauen.",
    "event.reveal": "Zeigen, wen ich beschenke",
    "event.notYou": "← Nicht {name}?",
    "event.forgot": "PIN vergessen? Wer das Wichteln organisiert, kann sie zurücksetzen.",
    "event.tapToOpen": "Zum Öffnen tippen",
    "event.youAreSanta": "{name}, du beschenkst",
    "event.budget": "Budget: CHF {amount}",
    "event.date": "Geschenkaustausch: {date}",
    "event.keepSecret": "Pssst! Nichts verraten 🤫",
    "event.hide": "Verbergen und schliessen",

    "wish.theirsHeading": "Geschenktipp von {name}",
    "wish.theirsEmpty": "{name} hat noch keinen Tipp hinterlassen. Schau später nochmals vorbei, er erscheint dann hier.",
    "wish.mineHeading": "Dein Geschenktipp",
    "wish.mineHint":
      "Dein Wichtel sieht das, aber du erfährst nicht, wer es ist. Ideen, Grössen, Hobbys oder was du lieber nicht möchtest. Du kannst es jederzeit ändern.",
    "wish.placeholder": "z. B. Ich mag Brettspiele und dunkle Schokolade. Schuhgrösse 42. Bitte keine Tassen mehr!",
    "wish.save": "Tipp speichern",
    "wish.saved": "Gespeichert! Dein Wichtel sieht ihn jetzt.",

    "admin.heading": "Organisationsseite",
    "admin.privacy": "Diese Seite zeigt nie an, wer wen gezogen hat. Du kannst also selbst mitmachen.",
    "admin.shareLink": "Link für die Familie",
    "admin.progress": "{done} von {total} haben schon nachgeschaut",
    "admin.waiting": "Noch nicht geöffnet",
    "admin.opened": "Geöffnet am {date}",
    "admin.stale": "Hat die alte Ziehung gesehen. Muss nochmals nachschauen",
    "admin.locked": "Gesperrt (zu viele falsche PINs)",
    "admin.hasWish": "Geschenktipp hinterlassen",
    "admin.reset": "PIN zurücksetzen",
    "admin.confirmReset": "Sicher? Zurücksetzen",
    "admin.resetDone": "PIN für {name} zurückgesetzt. Jetzt kann eine neue gewählt werden.",
    "admin.redrawHeading": "Neu ziehen",
    "admin.redrawHint":
      "Zieht für alle neue Namen. Wer schon nachgeschaut hat, muss nochmals nachschauen. Nur verwenden, wenn etwas schiefgelaufen ist.",
    "admin.redraw": "Neu ziehen",
    "admin.confirmRedraw": "Ja, für alle neu ziehen",
    "admin.redrawDone": "Neue Namen gezogen. Sag allen, dass sie nochmals nachschauen sollen.",
    "admin.noKey":
      "Dieser Organisations-Link ist unvollständig. Verwende den vollständigen Link, den du beim Erstellen gespeichert hast.",

    "error.invalid_name": "Bitte gib dem Anlass einen Namen.",
    "error.too_few": "Es braucht mindestens 3 Personen.",
    "error.too_many": "Maximal 50 Personen sind möglich.",
    "error.duplicate_name": "Jeder Name darf nur einmal vorkommen: {name}",
    "error.invalid_participant": "Namen dürfen höchstens 40 Zeichen lang sein.",
    "error.invalid_budget": "Das Budget muss eine Zahl zwischen 0 und 10'000 sein.",
    "error.invalid_date": "Bitte ein gültiges Datum eingeben.",
    "error.invalid_exclusion": "Bitte die unvollständige Regel ergänzen oder entfernen.",
    "error.impossible_draw": "Mit diesen Regeln ist keine Ziehung möglich. Entferne eine Regel.",
    "error.network": "Server nicht erreichbar. Bitte Verbindung prüfen und nochmals versuchen.",
    "error.not_found": "Diesen Anlass gibt es nicht. Bitte den Link prüfen.",
    "error.unknown_participant": "Dieser Name gehört nicht mehr zum Anlass. Bitte Seite neu laden.",
    "error.wrong_pin": "Falsche PIN. Noch {attemptsLeft} Versuche.",
    "error.locked": "Zu viele falsche Versuche. Wer das Wichteln organisiert, kann deine PIN zurücksetzen.",
    "error.already_claimed":
      "Für diesen Namen wurde schon eine PIN festgelegt. Falls das nicht du warst, kann sie zurückgesetzt werden. Frag einfach, wer das Wichteln organisiert.",
    "error.not_claimed": "Für diesen Namen gibt es noch keine PIN.",
    "error.invalid_pin": "Die PIN muss 4 bis 8 Ziffern haben.",
    "error.pin_mismatch": "Die PINs stimmen nicht überein.",
    "error.unauthorized": "Dieser Organisations-Link ist ungültig.",
    "error.invalid_wish": "Bitte den Tipp als Text eingeben.",
    "error.wish_too_long": "Der Tipp darf höchstens {max} Zeichen lang sein.",
    "error.generic": "Etwas ist schiefgelaufen. Bitte nochmals versuchen.",
  },
};

// ---------- storage (best effort: private browsing can block it) ----------

export const local = {
  get(key, fallback = null) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  },
};

// ---------- i18n ----------

let lang = local.get("ss:lang") ?? (navigator.language?.toLowerCase().startsWith("de") ? "de" : "en");
const listeners = [];

export function t(key, vars = {}) {
  const s = dict[lang][key] ?? dict.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
}

export const getLang = () => lang;
export const onLangChange = (fn) => listeners.push(fn);

function setLang(next) {
  lang = next;
  local.set("ss:lang", next);
  applyLang();
  listeners.forEach((fn) => fn());
}

function applyLang() {
  document.documentElement.lang = lang === "de" ? "de-CH" : "en";
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => (el.placeholder = t(el.dataset.i18nPlaceholder)));
  document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  const title = document.querySelector("[data-title]");
  document.title = title ? `${t(title.dataset.title)} · ${t("appTitle")}` : t("appTitle");
}

export function initPage() {
  document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
  applyLang();
}

// ---------- DOM ----------

const PROPS = new Set(["value", "checked", "disabled", "selected", "textContent"]);

export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (PROPS.has(k)) el[k] = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : String(c));
  }
  return el;
}

export function formatDate(iso, withTime = false) {
  if (!iso) return "";
  // Plain dates ("2026-12-24") are calendar days; parse them as local, not UTC.
  const d = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? new Date(`${iso}T12:00:00`) : new Date(iso);
  const opts = withTime
    ? { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }
    : { weekday: "long", day: "numeric", month: "long", year: "numeric" };
  return d.toLocaleString(lang === "de" ? "de-CH" : "en-GB", opts);
}

export const formatBudget = (n) => n.toLocaleString("de-CH", { maximumFractionDigits: 2 });

export function copyField(text) {
  const input = h("input", { type: "text", readonly: true, value: text, onfocus: (e) => e.target.select() });
  const btn = h("button", {
    type: "button",
    class: "btn secondary",
    onclick: async () => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        input.select();
        document.execCommand("copy");
      }
      btn.textContent = t("copied");
      setTimeout(() => (btn.textContent = t("copy")), 1800);
    },
  }, t("copy"));
  const buttons = [btn];
  if (navigator.share) {
    buttons.push(h("button", {
      type: "button",
      class: "btn secondary",
      onclick: () => navigator.share({ url: text }).catch(() => {}),
    }, t("share")));
  }
  return h("div", { class: "copy-field" }, input, ...buttons);
}

// ---------- API ----------

export class ApiError extends Error {
  constructor(code, data = {}) {
    super(code);
    this.code = code;
    this.data = data;
  }
}

export async function api(path, { method = "GET", body, adminKey } = {}) {
  const headers = {};
  if (body) headers["content-type"] = "application/json";
  if (adminKey) headers["x-admin-key"] = adminKey;
  let res;
  try {
    res = await fetch(`/api/${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError("network");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error ?? "generic", data);
  return data;
}

export const errorText = (err) =>
  err instanceof ApiError ? t(`error.${err.code}`, err.data) : t("error.generic");

export const eventIdFromPath = () => location.pathname.match(/^\/e\/([A-Za-z0-9_-]+)/)?.[1] ?? null;
