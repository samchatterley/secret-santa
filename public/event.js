import { t, h, api, errorText, ApiError, initPage, onLangChange, formatDate, formatBudget, local, eventIdFromPath } from "./app.js";

const app = document.getElementById("app");
const id = eventIdFromPath();
const myKey = `ss:me:${id}`;

// view: loading | error | pick | setpin | enterpin | reveal
// error holds an ApiError (or null) so it is translated at render time.
// pin is kept in memory only (never stored) so the hint can be saved without asking again.
const state = {
  view: "loading", event: null, person: null, error: null, result: null, busy: false,
  pin: null, wishDraft: null, wishError: null, wishSaved: false,
};
const localError = (code) => new ApiError(code);

function set(patch) {
  Object.assign(state, patch);
  render();
}

async function load() {
  if (!id) return set({ view: "error", error: localError("not_found") });
  try {
    set({ view: "pick", event: await api(`events/${id}`), error: null });
  } catch (err) {
    set({ view: "error", error: err });
  }
}

function details(ev) {
  const chips = [];
  if (ev.date) chips.push(h("span", { class: "chip" }, "📅 ", formatDate(ev.date)));
  if (ev.budget !== null) chips.push(h("span", { class: "chip" }, "💰 CHF ", formatBudget(ev.budget)));
  return [
    h("h1", {}, ev.name),
    chips.length ? h("div", { class: "event-meta" }, chips) : null,
    ev.message ? h("p", { class: "message" }, `“${ev.message}”`) : null,
  ];
}

const errorBox = () => (state.error ? h("div", { class: "error", role: "alert" }, errorText(state.error)) : null);

function pickView() {
  const mine = local.get(myKey);
  return [
    ...details(state.event),
    h("section", { class: "card" },
      h("h2", {}, t("event.whoAreYou")),
      h("div", { class: "names" },
        state.event.participants.map((p) =>
          h("button", {
            type: "button",
            class: `name-btn${p.id === mine ? " mine" : ""}`,
            onclick: () => set({ person: p, view: p.claimed ? "enterpin" : "setpin", error: null }),
          }, p.name, p.claimed ? h("small", {}, "🔒 ", t("event.pinSet")) : null),
        ),
      ),
    ),
  ];
}

function pinInput(id, label, autofocus) {
  return h("div", { class: "field" },
    h("label", { for: id }, label),
    h("input", {
      id,
      type: "password",
      inputmode: "numeric",
      pattern: "[0-9]*",
      maxlength: 8,
      autocomplete: "off",
      autofocus,
    }),
  );
}

function backLink() {
  return h("button", {
    type: "button",
    class: "btn link",
    onclick: () => set({ view: "pick", person: null, error: null }),
  }, t("event.notYou", { name: state.person.name }));
}

function pinForm({ title, hint, confirm, submitLabel, onSubmit, footer }) {
  return [
    ...details(state.event),
    h("section", { class: "card" },
      h("h2", {}, title),
      h("p", { class: "hint" }, hint),
      h("form", {
        novalidate: true,
        onsubmit: (e) => {
          e.preventDefault();
          const pin = e.target.querySelector("#pin").value.trim();
          const pin2 = confirm ? e.target.querySelector("#pin2").value.trim() : pin;
          onSubmit(pin, pin2);
        },
      },
        pinInput("pin", t("event.pin"), true),
        confirm ? pinInput("pin2", t("event.pinConfirm"), false) : null,
        errorBox(),
        h("button", { type: "submit", class: "btn block", disabled: state.busy }, submitLabel),
      ),
      footer ? h("p", { class: "hint", style: "margin-top:12px" }, footer) : null,
      backLink(),
    ),
  ];
}

async function unlock(path, pin) {
  set({ busy: true, error: null });
  try {
    const result = await api(`events/${id}/${path}`, { method: "POST", body: { pid: state.person.id, pin } });
    local.set(myKey, state.person.id);
    set({ busy: false, view: "reveal", result, pin, wishDraft: null, wishError: null, wishSaved: false });
  } catch (err) {
    // Someone set a PIN for this name in the meantime: switch to the PIN entry view.
    if (err.code === "already_claimed") state.person = { ...state.person, claimed: true };
    set({ busy: false, error: err, view: err.code === "already_claimed" ? "enterpin" : state.view });
  }
}

function setPinView() {
  return pinForm({
    title: t("event.choosePin", { name: state.person.name }),
    hint: t("event.choosePinHint"),
    confirm: true,
    submitLabel: t("event.setPin"),
    onSubmit: (pin, pin2) => {
      if (!/^\d{4,8}$/.test(pin)) return set({ error: localError("invalid_pin") });
      if (pin !== pin2) return set({ error: localError("pin_mismatch") });
      unlock("claim", pin);
    },
  });
}

function enterPinView() {
  return pinForm({
    title: t("event.enterPin", { name: state.person.name }),
    hint: t("event.enterPinHint"),
    confirm: false,
    submitLabel: t("event.reveal"),
    footer: t("event.forgot"),
    onSubmit: (pin) => (pin ? unlock("reveal", pin) : set({ error: localError("invalid_pin") })),
  });
}

async function saveWish(text) {
  set({ busy: true, wishError: null, wishSaved: false });
  try {
    const { wish } = await api(`events/${id}/wish`, {
      method: "POST",
      body: { pid: state.person.id, pin: state.pin, wish: text },
    });
    set({ busy: false, result: { ...state.result, myWish: wish }, wishDraft: null, wishSaved: true });
  } catch (err) {
    set({ busy: false, wishError: err });
  }
}

function receiverWishCard(r) {
  return h("section", { class: "card wish-card" },
    h("h2", {}, t("wish.theirsHeading", { name: r.receiver })),
    r.receiverWish
      ? h("p", { class: "wish-text" }, r.receiverWish)
      : h("p", { class: "hint" }, t("wish.theirsEmpty", { name: r.receiver })),
  );
}

function myWishCard(r) {
  const draft = state.wishDraft ?? r.myWish;
  const textarea = h("textarea", {
    id: "wish",
    maxlength: 500,
    rows: 4,
    placeholder: t("wish.placeholder"),
    value: draft,
    oninput: (e) => {
      state.wishDraft = e.target.value;
      state.wishSaved = false;
      counter.textContent = `${e.target.value.length} / 500`;
    },
  });
  const counter = h("span", { class: "hint" }, `${draft.length} / 500`);
  return h("section", { class: "card" },
    h("h2", {}, t("wish.mineHeading")),
    h("p", { class: "hint" }, t("wish.mineHint")),
    h("form", {
      onsubmit: (e) => {
        e.preventDefault();
        saveWish(textarea.value);
      },
    },
      h("div", { class: "field" }, h("label", { for: "wish", class: "sr-only" }, t("wish.mineHeading")), textarea, counter),
      state.wishError ? h("div", { class: "error", role: "alert" }, errorText(state.wishError)) : null,
      state.wishSaved ? h("div", { class: "notice", role: "status" }, t("wish.saved")) : null,
      h("button", { type: "submit", class: "btn block", disabled: state.busy }, t("wish.save")),
    ),
  );
}

function revealView() {
  const r = state.result;
  const gift = h("button", {
    type: "button",
    class: "gift",
    "aria-label": t("event.tapToOpen"),
    onclick: () => {
      gift.classList.add("open");
      gift.setAttribute("aria-label", `${t("event.youAreSanta", { name: r.you })} ${r.receiver}`);
    },
  },
    h("div", { class: "gift-inner" },
      h("div", { class: "gift-face gift-front" }, h("span", {}, t("event.tapToOpen"))),
      h("div", { class: "gift-face gift-back" },
        h("div", { class: "label" }, t("event.youAreSanta", { name: r.you })),
        h("div", { class: "receiver" }, r.receiver),
      ),
    ),
  );
  return [
    h("h1", {}, r.name),
    gift,
    h("div", { class: "card center stack" },
      r.budget !== null ? h("p", {}, t("event.budget", { amount: formatBudget(r.budget) })) : null,
      r.date ? h("p", {}, t("event.date", { date: formatDate(r.date) })) : null,
      r.message ? h("p", { class: "message" }, `“${r.message}”`) : null,
      h("p", {}, h("strong", {}, t("event.keepSecret"))),
    ),
    receiverWishCard(r),
    myWishCard(r),
    h("p", { class: "center" },
      h("button", {
        type: "button",
        class: "btn secondary",
        onclick: () => {
          set({ view: "loading", result: null, person: null, pin: null, wishDraft: null, wishError: null, wishSaved: false });
          load();
        },
      }, t("event.hide")),
    ),
  ];
}

function render() {
  const views = {
    loading: () => [h("p", { class: "center hint" }, t("loading"))],
    error: () => [
      errorBox(),
      h("p", {}, h("a", { class: "btn link", href: "/" }, t("home"))),
    ],
    pick: pickView,
    setpin: setPinView,
    enterpin: enterPinView,
    reveal: revealView,
  };
  app.replaceChildren(...views[state.view]().filter(Boolean));
  app.querySelector("[autofocus]")?.focus();
  document.title = state.event ? `${state.event.name} · ${t("appTitle")}` : t("appTitle");
}

initPage();
onLangChange(render);
render();
load();
