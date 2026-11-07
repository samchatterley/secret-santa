import {
  t, h, api, errorText, ApiError, initPage, onLangChange, formatDate, formatBudget, local, eventIdFromPath, loginUrl, metaChips, getLang, holly, linkify, downloadCalendar,
} from "./app.js";

const app = document.getElementById("app");
const id = eventIdFromPath();
const myKey = `ss:me:${id}`;

// view: loading | error | pick | join | setpin | enterpin | accountClaimed | reveal
// error holds an ApiError (or null) so it is translated at render time.
// pin is kept in memory only (never stored) so the hint can be saved without asking again.
const state = {
  view: "loading", event: null, person: null, error: null, result: null, busy: false,
  pin: null, wishDraft: null, wishError: null, wishSaved: false, linkError: null, linked: false,
};
const localError = (code) => new ApiError(code);
const me = () => state.event?.me ?? null;

function set(patch) {
  Object.assign(state, patch);
  render();
}

// giftOpen: the present has been opened (now or on an earlier visit). Until then nothing on the
// page may name the receiver.
const freshReveal = {
  wishDraft: null, wishError: null, wishSaved: false, linkError: null, linked: false, giftOpen: false,
  drafts: { recipient: "", santa: "" }, msgError: { recipient: null, santa: null },
};

async function load() {
  if (!id) return set({ view: "error", error: localError("not_found") });
  try {
    const event = await api(`events/${id}`);
    const mine = event.me?.pid && event.participants.find((p) => p.id === event.me.pid);
    if (!mine) return set({ view: "pick", event, error: null });
    // Signed in and already joined: go straight to the match.
    const result = await api(`events/${id}/reveal`, { method: "POST", body: { pid: mine.id } });
    set({ view: "reveal", event, person: mine, result, error: null, ...freshReveal, giftOpen: result.opened });
  } catch (err) {
    set({ view: "error", error: err });
  }
}

function details(ev) {
  return [
    h("h1", {}, ev.name),
    metaChips(ev),
    ev.message ? h("p", { class: "message" }, `“${ev.message}”`) : null,
  ];
}

const errorBox = (err = state.error) => (err ? h("div", { class: "error", role: "alert" }, errorText(err)) : null);

function choose(p) {
  let view;
  if (!p.claimed) view = me() ? "join" : "setpin";
  else view = p.account ? "accountClaimed" : "enterpin";
  set({ person: p, view, error: null });
}

function pickView() {
  const mine = local.get(myKey);
  const user = me();
  return [
    ...details(state.event),
    h("section", { class: "card" },
      h("h2", {}, t("event.whoAreYou")),
      h("div", { class: "names" },
        state.event.participants.map((p) =>
          h("button", {
            type: "button",
            class: `name-btn${p.id === mine ? " mine" : ""}`,
            onclick: () => choose(p),
          },
            p.name,
            p.claimed
              ? h("small", {}, p.account ? t("event.joined") : t("event.pinSet"))
              : null,
          ),
        ),
      ),
    ),
    user
      ? h("p", { class: "hint center" },
          t("event.signedInAs", { name: user.name }),
          user.organiser ? [" · ", h("a", { href: `/e/${id}/admin` }, t("event.manage"))] : null,
        )
      : h("p", { class: "hint center" }, h("a", { href: loginUrl() }, t("event.signInPrompt"))),
  ];
}

function pinInput(inputId, label, autofocus) {
  return h("div", { class: "field" },
    h("label", { for: inputId }, label),
    h("input", {
      id: inputId,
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

// path: "claim" or "reveal". pin is undefined for account claims.
async function unlock(path, pin) {
  set({ busy: true, error: null });
  try {
    const result = await api(`events/${id}/${path}`, { method: "POST", body: { pid: state.person.id, pin } });
    local.set(myKey, state.person.id);
    set({ busy: false, view: "reveal", result, pin: pin ?? null, ...freshReveal, giftOpen: result.opened });
  } catch (err) {
    if (err.code === "already_claimed") {
      // Someone took this name in the meantime: refresh to find out whether by PIN or account.
      const event = await api(`events/${id}`).catch(() => state.event);
      const person = event.participants.find((p) => p.id === state.person.id) ?? state.person;
      return set({ busy: false, error: err, event, person, view: person.account ? "accountClaimed" : "enterpin" });
    }
    set({ busy: false, error: err });
  }
}

function joinView() {
  const user = me();
  return [
    ...details(state.event),
    h("section", { class: "card" },
      h("h2", {}, t("event.joinTitle", { name: state.person.name })),
      h("p", { class: "hint" }, t("event.joinHint", { email: user.email })),
      errorBox(),
      h("button", {
        type: "button",
        class: "btn block",
        disabled: state.busy,
        onclick: () => unlock("claim", undefined),
      }, t("event.joinBtn", { name: state.person.name })),
      h("p", { style: "margin:12px 0 0" },
        h("button", { type: "button", class: "btn link", onclick: () => set({ view: "setpin", error: null }) }, t("event.usePin")),
      ),
      backLink(),
    ),
  ];
}

function setPinView() {
  return pinForm({
    title: t("event.choosePin", { name: state.person.name }),
    hint: t("event.choosePinHint"),
    confirm: true,
    submitLabel: t("event.setPin"),
    footer: me() ? null : h("a", { href: loginUrl() }, t("event.orSignIn")),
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

function accountClaimedView() {
  const user = me();
  const name = state.person.name;
  return [
    ...details(state.event),
    h("section", { class: "card" },
      h("h2", {}, t("event.accountTitle", { name })),
      user ? h("p", {}, t("event.accountWrong", { email: user.email, name })) : null,
      h("p", { class: "hint" }, t("event.accountHint", { name })),
      user ? null : h("a", { class: "btn block", href: loginUrl() }, t("nav.signIn")),
      backLink(),
    ),
  ];
}

// ---------- reveal ----------

function authBody(extra) {
  return state.result.account
    ? { pid: state.person.id, ...extra }
    : { pid: state.person.id, pin: state.pin, ...extra };
}

async function saveWish(text) {
  set({ busy: true, wishError: null, wishSaved: false });
  try {
    const { wish } = await api(`events/${id}/wish`, { method: "POST", body: authBody({ wish: text }) });
    set({ busy: false, result: { ...state.result, myWish: wish }, wishDraft: null, wishSaved: true });
  } catch (err) {
    set({ busy: false, wishError: err });
  }
}

async function linkToAccount() {
  set({ busy: true, linkError: null });
  try {
    const result = await api(`events/${id}/link`, { method: "POST", body: authBody({}) });
    set({ busy: false, result, pin: null, linked: true });
  } catch (err) {
    set({ busy: false, linkError: err });
  }
}

function receiverWishCard(r) {
  return h("section", { class: "card wish-card" },
    h("h2", {}, t("wish.theirsHeading", { name: r.receiver })),
    r.receiverWish
      ? h("p", { class: "wish-text" }, ...linkify(r.receiverWish))
      : h("p", { class: "hint" }, t("wish.theirsEmpty", { name: r.receiver })),
  );
}

async function setBought(bought) {
  state.result = { ...state.result, bought };
  try {
    await api(`events/${id}/bought`, { method: "POST", body: authBody({ bought }) });
  } catch (err) {
    set({ result: { ...state.result, bought: !bought }, error: err });
  }
}

// to: "recipient" (you ask the person you're buying for) or "santa" (you answer your own Santa).
async function sendMessage(to) {
  const text = state.drafts[to].trim();
  if (!text) return;
  set({ busy: true, msgError: { ...state.msgError, [to]: null } });
  try {
    const { items } = await api(`events/${id}/message`, { method: "POST", body: authBody({ to, text }) });
    const field = to === "recipient" ? "withRecipient" : "withSanta";
    state.drafts[to] = "";
    set({ busy: false, result: { ...state.result, [field]: items } });
  } catch (err) {
    set({ busy: false, msgError: { ...state.msgError, [to]: err } });
  }
}

function thread(items, mine, theirLabel) {
  if (!items.length) return null;
  return h("ul", { class: "thread" },
    items.map((m) =>
      h("li", { class: `msg ${m.from === mine ? "mine" : "theirs"}` },
        h("span", { class: "msg-who" }, m.from === mine ? t("msg.you") : theirLabel),
        h("p", { class: "msg-text" }, ...linkify(m.text)),
      ),
    ),
  );
}

function composer(to, placeholder) {
  const ta = h("textarea", {
    rows: 2,
    maxlength: 500,
    placeholder,
    "aria-label": placeholder,
    value: state.drafts[to],
    oninput: (e) => (state.drafts[to] = e.target.value),
  });
  return h("form", { class: "composer", onsubmit: (e) => { e.preventDefault(); sendMessage(to); } },
    ta,
    errorBox(state.msgError[to]),
    h("button", { type: "submit", class: "btn small", disabled: state.busy }, t("msg.send")),
  );
}

function askCard(r) {
  return h("section", { class: "card" },
    h("h2", {}, t("msg.askHeading", { name: r.receiver })),
    h("p", { class: "hint" }, t("msg.askHint", { name: r.receiver })),
    thread(r.withRecipient, "santa", r.receiver),
    composer("recipient", t("msg.placeholderAsk")),
  );
}

function santaCard(r) {
  return h("section", { class: "card" },
    h("h2", {}, t("msg.santaHeading")),
    r.withSanta.length ? null : h("p", { class: "hint" }, t("msg.santaEmpty")),
    thread(r.withSanta, "recipient", t("msg.yourSanta")),
    composer("santa", t("msg.placeholderReply")),
  );
}

function myWishCard(r) {
  const draft = state.wishDraft ?? r.myWish;
  const counter = h("span", { class: "hint" }, `${draft.length} / 500`);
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
      errorBox(state.wishError),
      state.wishSaved ? h("div", { class: "notice", role: "status" }, t("wish.saved")) : null,
      h("button", { type: "submit", class: "btn block", disabled: state.busy }, t("wish.save")),
    ),
  );
}

function linkCard(r) {
  const user = me();
  if (state.linked) return h("div", { class: "notice", role: "status" }, t("event.linked"));
  if (!user || r.account) return null;
  return h("section", { class: "card" },
    h("h2", {}, t("event.linkHeading")),
    h("p", { class: "hint" }, t("event.linkHint", { email: user.email, name: r.you })),
    errorBox(state.linkError),
    h("button", { type: "button", class: "btn secondary", disabled: state.busy, onclick: linkToAccount }, t("event.linkBtn")),
  );
}

// "24 DEC 2026" (or today) for the postmark on the back of the postcard.
function postmarkText(r) {
  const d = r.date ? new Date(`${r.date}T12:00:00`) : new Date();
  return d.toLocaleDateString(getLang() === "de" ? "de-CH" : "en-GB", { day: "2-digit", month: "short", year: "numeric" })
    .replace(/\./g, "").toUpperCase();
}

function revealView() {
  const r = state.result;
  const gift = h("button", {
    type: "button",
    class: state.giftOpen ? "gift open" : "gift",
    "aria-label": state.giftOpen ? `${t("event.youAreSanta", { name: r.you })} ${r.receiver}` : t("event.tapToOpen"),
    onclick: () => {
      if (state.giftOpen) return;
      // Flip in place (no re-render, so the animation plays), then show their hint.
      state.giftOpen = true;
      // Remember it so it stays open next time, on any device. Best effort.
      api(`events/${id}/opened`, { method: "POST", body: authBody({}) }).catch(() => {});
      gift.classList.add("open");
      app.querySelector("#receiver-section")?.removeAttribute("hidden");
      gift.setAttribute("aria-label", `${t("event.youAreSanta", { name: r.you })} ${r.receiver}`);
    },
  },
    h("div", { class: "gift-inner" },
      h("div", { class: "gift-face gift-front" },
        h("span", { class: "bow", "aria-hidden": "true" }),
        h("span", { class: "gift-tag" }, t("event.tapToOpen")),
      ),
      h("div", { class: "gift-face gift-back" },
        h("div", { class: "stamp", "aria-hidden": "true" }, h("span", {})),
        h("div", { class: "postmark", "aria-hidden": "true" }, postmarkText(r)),
        h("div", { class: "label" }, t("event.youAreSanta", { name: r.you })),
        h("div", { class: "receiver" }, r.receiver),
        holly("holly card-holly"),
      ),
    ),
  );
  const close = r.account
    ? h("a", { class: "btn secondary", href: "/" }, t("nav.dashboard"))
    : h("button", {
        type: "button",
        class: "btn secondary",
        onclick: () => {
          set({ view: "loading", result: null, person: null, pin: null, ...freshReveal });
          load();
        },
      }, t("event.hide"));
  return [
    h("h1", {}, r.name),
    gift,
    h("div", { class: "card center stack" },
      r.budget !== null ? h("p", {}, t("event.budget", { amount: formatBudget(r.budget, r.currency) })) : null,
      r.date ? h("p", {}, t("event.date", { date: formatDate(r.date) })) : null,
      r.message ? h("p", { class: "message" }, `“${r.message}”`) : null,
      h("p", {}, h("strong", {}, t("event.keepSecret"))),
      h("div", { class: "reveal-actions" },
        h("label", { class: "check" },
          h("input", { type: "checkbox", checked: r.bought, onchange: (e) => setBought(e.target.checked) }),
          h("span", {}, t("event.bought")),
        ),
        r.date
          ? h("button", {
              type: "button",
              class: "btn secondary small",
              onclick: () => downloadCalendar({ id: r.id, name: r.name, date: r.date, url: `${location.origin}/e/${r.id}` }),
            }, t("event.calendar"))
          : null,
      ),
    ),
    // Everything naming the person you drew stays hidden until the present is opened.
    h("div", { id: "receiver-section", hidden: !state.giftOpen },
      receiverWishCard(r),
      askCard(r),
    ),
    myWishCard(r),
    santaCard(r),
    linkCard(r),
    h("p", { class: "center" }, close),
  ];
}

function render() {
  const views = {
    loading: () => [h("p", { class: "center hint" }, t("loading"))],
    error: () => [
      errorBox(),
      h("p", {}, h("a", { class: "btn link", href: "/" }, t("nav.dashboard"))),
    ],
    pick: pickView,
    join: joinView,
    setpin: setPinView,
    enterpin: enterPinView,
    accountClaimed: accountClaimedView,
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
