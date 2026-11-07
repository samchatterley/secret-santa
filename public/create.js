import {
  t, h, api, errorText, initPage, onLangChange, copyField, local, ApiError, CURRENCIES, currencyName, getMe, loginUrl,
} from "./app.js";

const $ = (id) => document.getElementById(id);
const peopleEl = $("people");
const rulesEl = $("rules");
const errorEl = $("form-error");

let seq = 0;
const people = [];
const rules = []; // { key, a, b } where a/b are person keys (or "")
let created = null;

function addPerson(focus = false) {
  people.push({ key: ++seq, name: "" });
  renderPeople();
  if (focus) peopleEl.querySelector(".row:last-child input").focus();
}

function removePerson(key) {
  people.splice(people.findIndex((p) => p.key === key), 1);
  for (const r of rules) {
    if (r.a === key) r.a = "";
    if (r.b === key) r.b = "";
  }
  renderPeople();
}

function renderPeople() {
  peopleEl.replaceChildren(
    ...people.map((p, i) =>
      h("div", { class: "row" },
        h("input", {
          type: "text",
          value: p.name,
          maxlength: 40,
          placeholder: `${t("people.placeholder")} ${i + 1}`,
          "aria-label": `${t("people.placeholder")} ${i + 1}`,
          autocomplete: "off",
          oninput: (e) => {
            p.name = e.target.value;
            renderRules();
          },
          onkeydown: (e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            if (i === people.length - 1) addPerson(true);
            else peopleEl.querySelectorAll("input")[i + 1].focus();
          },
        }),
        h("button", {
          type: "button",
          class: "icon-btn",
          "aria-label": `${t("people.remove")} ${p.name}`,
          disabled: people.length <= 3,
          onclick: () => removePerson(p.key),
        }, "×"),
      ),
    ),
  );
  renderRules();
}

function renderRules() {
  const named = people.filter((p) => p.name.trim());
  const select = (rule, side) =>
    h("select", {
      "aria-label": t("rules.choose"),
      onchange: (e) => (rule[side] = e.target.value ? Number(e.target.value) : ""),
    },
      h("option", { value: "" }, t("rules.choose")),
      named.map((p) => h("option", { value: p.key, selected: rule[side] === p.key }, p.name.trim())),
    );

  // Don't rebuild a select the user is currently interacting with.
  if (rulesEl.contains(document.activeElement) && document.activeElement.tagName === "SELECT") return;

  rulesEl.replaceChildren(
    ...rules.map((rule) =>
      h("div", { class: "row" },
        select(rule, "a"),
        h("span", { class: "and" }, t("rules.and")),
        select(rule, "b"),
        h("button", {
          type: "button",
          class: "icon-btn",
          "aria-label": t("people.remove"),
          onclick: () => {
            rules.splice(rules.indexOf(rule), 1);
            renderRules();
          },
        }, "×"),
      ),
    ),
  );
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.hidden = !message;
  if (message) errorEl.scrollIntoView({ behavior: "smooth", block: "center" });
}

async function submit(e) {
  e.preventDefault();
  showError("");

  const filled = people.filter((p) => p.name.trim());
  const index = new Map(filled.map((p, i) => [p.key, i]));
  const activeRules = rules.filter((r) => r.a !== "" || r.b !== "");
  if (activeRules.some((r) => !index.has(r.a) || !index.has(r.b) || r.a === r.b)) {
    return showError(t("error.invalid_exclusion"));
  }

  const body = {
    name: $("name").value,
    budget: $("budget").value,
    currency: $("currency").value,
    date: $("date").value,
    message: $("message").value,
    participants: filled.map((p) => p.name.trim()),
    exclusions: activeRules.map((r) => [index.get(r.a), index.get(r.b)]),
  };

  const btn = $("submit");
  btn.disabled = true;
  btn.textContent = t("drawing");
  try {
    const { id } = await api("events", { method: "POST", body });
    created = { id, name: body.name.trim(), shareUrl: `${location.origin}/e/${id}` };
    renderDone();
  } catch (err) {
    // Session ran out while filling in the form: sign in and come back.
    if (err.code === "sign_in_required") return location.assign(loginUrl());
    showError(err instanceof ApiError ? errorText(err) : t("error.generic"));
  } finally {
    btn.disabled = false;
    btn.textContent = t("submit");
  }
}

function renderDone() {
  if (!created) return;
  $("setup").hidden = true;
  const done = $("done");
  done.hidden = false;
  done.replaceChildren(
    h("h1", {}, t("created.heading")),
    h("p", { class: "lede" }, created.name),
    h("section", { class: "card" },
      h("h2", {}, t("created.share")),
      copyField(created.shareUrl),
      h("p", { class: "hint" }, t("created.shareHint")),
    ),
    h("section", { class: "card" },
      h("h2", {}, t("created.next")),
      h("p", { class: "hint" }, t("created.nextHint")),
      h("div", { class: "row btn-row" },
        h("a", { class: "btn", href: `/e/${created.id}` }, t("created.join")),
        h("a", { class: "btn secondary", href: `/e/${created.id}/admin` }, t("created.openAdmin")),
      ),
    ),
    h("p", { class: "center" }, h("a", { class: "btn link", href: "/" }, t("nav.dashboard"))),
  );
  window.scrollTo(0, 0);
}

function renderCurrencies() {
  const select = $("currency");
  const current = select.value || local.get("ss:currency", "CHF");
  select.setAttribute("aria-label", t("field.currency"));
  select.replaceChildren(
    ...CURRENCIES.map((code) => h("option", { value: code, selected: code === current }, `${code} – ${currencyName(code)}`)),
  );
}

initPage();
renderCurrencies();
$("currency").addEventListener("change", (e) => local.set("ss:currency", e.target.value));
for (let i = 0; i < 3; i++) addPerson();
getMe().then(({ user }) => {
  if (!user) return location.replace(loginUrl());
  if (!created) $("setup").hidden = false;
});
$("add-person").addEventListener("click", () => addPerson(true));
$("add-rule").addEventListener("click", () => {
  rules.push({ key: ++seq, a: "", b: "" });
  renderRules();
});
$("form").addEventListener("submit", submit);
onLangChange(() => {
  renderCurrencies();
  renderPeople();
  renderDone();
  if (!errorEl.hidden) errorEl.hidden = true;
});
