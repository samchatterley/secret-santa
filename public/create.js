import { t, h, api, errorText, initPage, onLangChange, copyField, local, ApiError } from "./app.js";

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
    date: $("date").value,
    message: $("message").value,
    participants: filled.map((p) => p.name.trim()),
    exclusions: activeRules.map((r) => [index.get(r.a), index.get(r.b)]),
  };

  const btn = $("submit");
  btn.disabled = true;
  btn.textContent = t("drawing");
  try {
    const { id, adminKey } = await api("events", { method: "POST", body });
    created = {
      id,
      name: body.name.trim(),
      shareUrl: `${location.origin}/e/${id}`,
      adminUrl: `${location.origin}/e/${id}/admin#k=${adminKey}`,
    };
    local.set("ss:events", [{ ...created, createdAt: Date.now() }, ...local.get("ss:events", [])].slice(0, 20));
    renderDone();
  } catch (err) {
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
      h("h2", {}, t("created.admin")),
      copyField(created.adminUrl),
      h("p", { class: "hint" }, t("created.adminHint")),
      h("a", { class: "btn secondary", href: created.adminUrl }, t("created.openAdmin")),
    ),
    h("p", { class: "center" }, h("a", { class: "btn link", href: "/" }, t("home"))),
  );
  window.scrollTo(0, 0);
}

function renderMyEvents() {
  const events = local.get("ss:events", []);
  $("my-events-card").hidden = events.length === 0;
  $("my-events").replaceChildren(
    ...events.map((ev) =>
      h("li", {}, h("span", {}, ev.name), h("a", { href: ev.adminUrl, class: "btn link" }, t("admin.heading"))),
    ),
  );
}

initPage();
for (let i = 0; i < 3; i++) addPerson();
renderMyEvents();
$("add-person").addEventListener("click", () => addPerson(true));
$("add-rule").addEventListener("click", () => {
  rules.push({ key: ++seq, a: "", b: "" });
  renderRules();
});
$("form").addEventListener("submit", submit);
onLangChange(() => {
  renderPeople();
  renderMyEvents();
  renderDone();
  if (!errorEl.hidden) errorEl.hidden = true;
});
