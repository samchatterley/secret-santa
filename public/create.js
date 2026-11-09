import {
  t, h, api, errorText, initPage, onLangChange, copyField, local, ApiError, CURRENCIES, currencyName, getMe, loginUrl, shareBox,
  COUNTRIES, countryName, countryForCurrency,
} from "./app.js";

// /new?edit=<id> edits an existing Secret Santa instead of creating one.
const editId = new URLSearchParams(location.search).get("edit");
let editName = "";
let pendingRedraw = null; // { added, removed } while the organiser confirms a redraw

/** @param {string} id @returns {any} The element (typed loosely: inputs, selects and buttons). */
const $ = (id) => document.getElementById(id);
const peopleEl = $("people");
const rulesEl = $("rules");
const errorEl = $("form-error");

let seq = 0;
const people = [];
const rules = []; // { key, a, b } where a/b are person keys (or "")
let created = null;

function addPerson(focus = false, person = { id: null, name: "" }) {
  people.push({ key: ++seq, ...person });
  renderPeople();
  if (focus) peopleEl.querySelector(".row:last-child input")?.focus();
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
    ideas: $("ideas").checked,
    country: $("country").value,
    participants: filled.map((p) => (p.id ? { id: p.id, name: p.name.trim() } : p.name.trim())),
    exclusions: activeRules.map((r) => [index.get(r.a), index.get(r.b)]),
  };
  if (editId) return saveEdit(body, false);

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

let lastEditBody = null;
async function saveEdit(body, confirmRedraw) {
  lastEditBody = body;
  const btn = $("submit");
  btn.disabled = true;
  btn.textContent = t("edit.saving");
  try {
    const res = await api(`events/${editId}/admin/edit`, { method: "POST", body: { ...body, confirmRedraw } });
    location.assign(`/e/${editId}/admin?saved=${res.redrawn ? "redrawn" : "1"}`);
  } catch (err) {
    if (err.code === "sign_in_required") return location.assign(loginUrl());
    if (err.code === "redraw_required") {
      pendingRedraw = { added: err.data.added ?? [], removed: err.data.removed ?? [] };
      renderRedrawConfirm();
    } else {
      showError(err instanceof ApiError ? errorText(err) : t("error.generic"));
    }
  } finally {
    btn.disabled = false;
    btn.textContent = t("edit.save");
  }
}

function renderRedrawConfirm() {
  let box = $("redraw-confirm");
  if (!pendingRedraw) return box?.remove();
  if (!box) {
    box = h("div", { id: "redraw-confirm", class: "confirm-box", role: "alertdialog" });
    $("submit").before(box);
  }
  const { added, removed } = pendingRedraw;
  box.replaceChildren(...[
    h("h3", {}, t("edit.redrawTitle")),
    added.length ? h("p", {}, t("edit.redrawAdded", { names: added.join(", ") })) : null,
    removed.length ? h("p", {}, t("edit.redrawRemoved", { names: removed.join(", ") })) : null,
    !added.length && !removed.length ? h("p", {}, t("edit.redrawRules")) : null,
    h("p", { class: "hint" }, t("edit.redrawHint")),
    h("div", { class: "row btn-row" },
      h("button", { type: "button", class: "btn danger", onclick: () => saveEdit(lastEditBody, true) }, t("edit.confirm")),
      h("button", { type: "button", class: "btn link", onclick: () => { pendingRedraw = null; renderRedrawConfirm(); } }, t("cancel")),
    ),
  ].filter(Boolean));
  box.scrollIntoView({ behavior: "smooth", block: "center" });
}

async function loadEdit() {
  const d = await api(`events/${editId}/admin`);
  editName = d.name;
  $("name").value = d.name;
  $("budget").value = d.budget ?? "";
  $("currency").value = d.currency;
  $("date").value = d.date ?? "";
  $("message").value = d.message ?? "";
  $("ideas").checked = Boolean(d.ideas);
  countryTouched = true;
  renderCountries(d.country);
  people.length = 0;
  const keyOf = new Map();
  for (const p of d.participants) {
    addPerson(false, { id: p.id, name: p.name });
    keyOf.set(p.id, seq);
  }
  rules.length = 0;
  for (const [a, b] of d.exclusions ?? []) rules.push({ key: ++seq, a: keyOf.get(a), b: keyOf.get(b) });
  renderPeople();
  renderEditLabels();
}

function renderEditLabels() {
  if (!editId) return;
  const heading = document.querySelector("#setup h1");
  heading.removeAttribute("data-i18n");
  heading.textContent = t("edit.heading", { name: editName });
  $("submit").removeAttribute("data-i18n");
  $("submit").textContent = t("edit.save");
  document.querySelector('#setup a[href="/"]')?.setAttribute("href", `/e/${editId}/admin`);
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
      shareBox(created.shareUrl, t("share.invite", { name: created.name, url: created.shareUrl })),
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

// The country follows the currency until the organiser picks one themselves.
let countryTouched = false;
function renderCountries(value = null) {
  const select = $("country");
  const current = value ?? (countryTouched ? select.value : countryForCurrency($("currency").value));
  select.replaceChildren(
    ...COUNTRIES.map((code) => ({ code, name: countryName(code) }))
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(({ code, name }) => h("option", { value: code, selected: code === current }, name)),
  );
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
renderCountries();
$("currency").addEventListener("change", (e) => {
  local.set("ss:currency", /** @type {HTMLSelectElement} */ (e.target).value);
  if (!countryTouched) renderCountries();
});
$("country").addEventListener("change", () => (countryTouched = true));
if (!editId) for (let i = 0; i < 3; i++) addPerson();
getMe().then(async ({ user, features }) => {
  if (!user) return location.replace(loginUrl());
  $("ideas-card").hidden = !features?.ideas;
  if (editId) {
    try {
      await loadEdit();
    } catch (err) {
      $("setup").hidden = false;
      return showError(errorText(err));
    }
  }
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
  renderCountries();
  renderPeople();
  renderDone();
  renderEditLabels();
  renderRedrawConfirm();
  if (!errorEl.hidden) errorEl.hidden = true;
});
