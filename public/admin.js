import {
  t, h, api, errorText, ApiError, initPage, onLangChange, formatDate, formatBudget, copyField, eventIdFromPath, loginUrl, metaChips, shareBox, copyText, linkify,
} from "./app.js";

const app = document.getElementById("app");
const id = eventIdFromPath();

const state = {
  data: null,
  error: null, // ApiError, translated at render time
  notice: null, // [key, vars]
  confirmReset: null, // participant id awaiting confirmation
  confirmRedraw: false,
  confirmDelete: false,
  confirmBigReveal: false,
  draw: null, // site admins only: { matches: [{ giver, receiver, hint }] } once revealed
  busy: false,
};

// Coming back from the edit page.
const saved = new URLSearchParams(location.search).get("saved");
if (saved) {
  state.notice = [saved === "redrawn" ? "edit.savedRedrawn" : "edit.saved"];
  history.replaceState(null, "", location.pathname);
}

// Built once and reused, so the QR code stays open while the page refreshes itself.
let shareCard = null;
let shareLang = null;

async function copyForNextYear() {
  set({ busy: true, error: null });
  try {
    const { id: newId } = await api(`events/${id}/admin/copy`, { method: "POST", body: {} });
    location.assign(`/new?edit=${newId}`);
  } catch (err) {
    set({ busy: false, error: err });
  }
}

// A ready-written message (copy or WhatsApp) for a list of names.
function messageCard({ heading, hint, text, top = null }) {
  const copyBtn = h("button", { type: "button", class: "btn secondary", onclick: () => copyText(text, copyBtn) }, t("admin.copyReminder"));
  return h("section", { class: "card" },
    h("h2", {}, heading),
    top,
    h("p", { class: "hint" }, hint),
    h("p", { class: "quote" }, text),
    h("div", { class: "row btn-row" },
      copyBtn,
      h("a", { class: "btn secondary", href: `https://wa.me/?text=${encodeURIComponent(text)}`, target: "_blank", rel: "noopener" }, t("share.whatsapp")),
    ),
  );
}

function reminderCard(d) {
  const url = `${location.origin}/e/${d.id}`;
  const waiting = d.participants.filter((p) => !p.claimed || p.stale).map((p) => p.name);
  if (!waiting.length) return null;
  return messageCard({
    heading: t("admin.remindHeading"),
    hint: t("admin.remindHint"),
    text: t("admin.remindText", { name: d.name, names: waiting.join(", "), url }),
  });
}

const progressBar = (done, total, label) =>
  h("div", { class: "progress", role: "progressbar", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": total, "aria-valuenow": done },
    h("div", { style: `width:${total ? (done / total) * 100 : 0}%` }),
  );

// How many have left a gift hint, and a nudge for those who joined without one.
function hintsCard(d) {
  if (d.done) return null;
  const total = d.participants.length;
  const withHint = d.participants.filter((p) => p.hasWish).length;
  const heading = t("admin.hints", { done: withHint, total });
  const missing = d.participants.filter((p) => p.claimed && !p.hasWish).map((p) => p.name);
  if (!missing.length) return h("section", { class: "card" }, h("h2", {}, heading), progressBar(withHint, total, heading));
  return messageCard({
    heading,
    top: progressBar(withHint, total, heading),
    hint: t("admin.hintsRemindHint"),
    text: t("admin.hintsRemindText", { name: d.name, names: missing.join(", "), url: `${location.origin}/e/${d.id}` }),
  });
}

function bigRevealCard(d) {
  let control;
  if (d.bigReveal) {
    control = h("button", { type: "button", class: "btn secondary", disabled: state.busy, onclick: () => action("big-reveal", { on: false }, null) }, t("admin.bigRevealOff"));
  } else if (state.confirmBigReveal) {
    control = h("div", { class: "row" },
      h("button", { type: "button", class: "btn", disabled: state.busy, onclick: () => action("big-reveal", { on: true }, ["admin.bigRevealIsOn"]) }, t("admin.bigRevealConfirm")),
      h("button", { type: "button", class: "btn link", onclick: () => set({ confirmBigReveal: false }) }, t("cancel")),
    );
  } else {
    control = h("button", { type: "button", class: "btn secondary", onclick: () => set({ confirmBigReveal: true }) }, t("admin.bigRevealOn"));
  }
  return h("section", { class: "card" },
    h("h2", {}, t("admin.bigRevealHeading")),
    h("p", { class: "hint" }, d.bigReveal ? t("admin.bigRevealIsOn") : t("admin.bigRevealHint")),
    control,
  );
}

function set(patch) {
  Object.assign(state, patch);
  render();
}

async function load() {
  if (!id) return set({ error: new ApiError("not_found") });
  try {
    set({ data: await api(`events/${id}/admin`) });
  } catch (err) {
    set({ error: err });
  }
}

async function action(path, body, notice) {
  set({ busy: true, notice: null });
  try {
    await api(`events/${id}/admin/${path}`, { method: "POST", body });
    if (path === "delete") return location.replace("/");
    state.draw = null; // a redraw or reset may have changed it
    const data = await api(`events/${id}/admin`);
    set({ busy: false, data, notice, confirmReset: null, confirmRedraw: false, confirmDelete: false, confirmBigReveal: false, error: null });
  } catch (err) {
    set({ busy: false, error: err, confirmReset: null, confirmRedraw: false, confirmDelete: false, confirmBigReveal: false });
  }
}

function statusOf(p) {
  if (p.locked) return ["bad", t("admin.locked")];
  if (p.stale) return ["warn", t("admin.stale")];
  if (p.claimed) return ["ok", t("admin.opened", { date: formatDate(p.lastRevealAt, true) })];
  return ["", t("admin.waiting")];
}

function participantRow(p) {
  const [tone, label] = statusOf(p);
  const confirming = state.confirmReset === p.id;
  return h("tr", {},
    h("td", {},
      h("strong", {}, p.name),
      h("div", { class: "status" }, h("span", { class: `dot ${tone}` }), label),
      p.account ? h("div", { class: "status" }, h("span", { class: "dot ring" }), t("admin.viaAccount")) : null,
      p.hasWish ? h("div", { class: "status" }, h("span", { class: "dot gold" }), t("admin.hasWish")) : null,
    ),
    h("td", { class: "actions" },
      p.claimed
        ? confirming
          ? [
              h("button", {
                type: "button",
                class: "btn danger small",
                disabled: state.busy,
                onclick: () => action("reset", { pid: p.id }, ["admin.resetDone", { name: p.name }]),
              }, t("admin.confirmReset")),
              " ",
              h("button", { type: "button", class: "btn link small", onclick: () => set({ confirmReset: null }) }, t("cancel")),
            ]
          : h("button", {
              type: "button",
              class: "btn secondary small",
              onclick: () => set({ confirmReset: p.id, confirmRedraw: false, confirmDelete: false }),
            }, t(p.account ? "admin.unlink" : "admin.reset"))
        : null,
    ),
  );
}

async function toggleDraw() {
  if (state.draw) return set({ draw: null });
  set({ busy: true });
  try {
    set({ busy: false, draw: await api(`events/${id}/admin/draw`), error: null });
  } catch (err) {
    set({ busy: false, error: err });
  }
}

function drawCard() {
  return h("section", { class: "card" },
    h("h2", {}, t("admin.drawHeading")),
    h("p", { class: "hint" }, t("admin.drawHint")),
    state.draw
      ? h("ul", { class: "admin-list" },
          state.draw.matches.map((m) =>
            h("li", { class: "admin-item" },
              h("div", {},
                h("strong", {}, m.giver), " → ", h("strong", {}, m.receiver),
                h("div", { class: "status" }, m.hint ? h("span", { class: "handwritten" }, ...linkify(m.hint)) : t("admin.noHint", { name: m.receiver })),
              ),
            ),
          ),
        )
      : null,
    h("button", { type: "button", class: "btn secondary", disabled: state.busy, onclick: toggleDraw },
      t(state.draw ? "admin.hideDraw" : "admin.showDraw")),
  );
}

function render() {
  const d = state.data;
  const children = [];

  if (state.error) {
    const err = state.error;
    children.push(h("div", { class: "error", role: "alert" }, errorText(err)));
    if (err.code === "sign_in_required") {
      children.push(h("p", {}, t("admin.signIn")), h("a", { class: "btn", href: loginUrl() }, t("nav.signIn")));
    }
  }

  if (!d) {
    if (!state.error) children.push(h("p", { class: "center hint" }, t("loading")));
    app.replaceChildren(...children);
    return;
  }

  const done = d.participants.filter((p) => p.claimed && !p.stale).length;
  const total = d.participants.length;

  children.unshift(
    h("p", {}, h("a", { class: "btn link", href: "/" }, t("nav.dashboard"))),
    h("p", { class: "hint", style: "margin-bottom:4px" }, t("admin.heading")),
    h("h1", {}, d.name),
    d.owner ? h("p", { class: "hint" }, t("admin.organisedBy", { name: d.owner.name, email: d.owner.email })) : null,
    metaChips(d),
    h("p", {}, h("a", { class: "btn secondary small", href: `/new?edit=${d.id}` }, t("admin.edit"))),
  );
  if (state.notice) children.push(h("div", { class: "notice", role: "status" }, t(...state.notice)));

  children.push(
    (() => {
      if (!shareCard || shareLang !== document.documentElement.lang) {
        const url = `${location.origin}/e/${d.id}`;
        shareLang = document.documentElement.lang;
        shareCard = h("section", { class: "card" },
          h("h2", {}, t("admin.shareLink")),
          shareBox(url, t("share.invite", { name: d.name, url })),
        );
      }
      return shareCard;
    })(),
    h("section", { class: "card" },
      h("h2", {}, t("admin.progress", { done, total })),
      progressBar(done, total, t("admin.progress", { done, total })),
      d.canSeeDraw ? null : h("p", { class: "hint" }, t("admin.privacy")),
      h("div", { class: "table-wrap" },
        h("table", {},
          h("tbody", {}, d.participants.map(participantRow)),
        ),
      ),
    ),
    reminderCard(d),
    hintsCard(d),
    bigRevealCard(d),
    d.canSeeDraw ? drawCard() : null,
    h("section", { class: "card" },
      h("h2", {}, t("admin.copyHeading")),
      h("p", { class: "hint" }, t("admin.copyHint")),
      d.avoidsLastYear ? h("p", { class: "hint" }, t("admin.avoidsLastYear")) : null,
      h("button", { type: "button", class: "btn secondary", disabled: state.busy, onclick: copyForNextYear }, t("admin.copy")),
    ),
    h("section", { class: "card" },
      h("h2", {}, t("admin.redrawHeading")),
      h("p", { class: "hint" }, t("admin.redrawHint")),
      state.confirmRedraw
        ? h("div", { class: "row" },
            h("button", {
              type: "button",
              class: "btn danger",
              disabled: state.busy,
              onclick: () => action("redraw", {}, ["admin.redrawDone"]),
            }, t("admin.confirmRedraw")),
            h("button", { type: "button", class: "btn link", onclick: () => set({ confirmRedraw: false }) }, t("cancel")),
          )
        : h("button", {
            type: "button",
            class: "btn secondary",
            onclick: () => set({ confirmRedraw: true, confirmReset: null, confirmDelete: false }),
          }, t("admin.redraw")),
    ),
    h("section", { class: "card" },
      h("h2", {}, t("admin.deleteHeading")),
      h("p", { class: "hint" }, t("admin.deleteHint")),
      state.confirmDelete
        ? h("div", { class: "row" },
            h("button", {
              type: "button",
              class: "btn danger",
              disabled: state.busy,
              onclick: () => action("delete", {}, null),
            }, t("admin.confirmDelete")),
            h("button", { type: "button", class: "btn link", onclick: () => set({ confirmDelete: false }) }, t("cancel")),
          )
        : h("button", {
            type: "button",
            class: "btn secondary",
            onclick: () => set({ confirmDelete: true, confirmRedraw: false, confirmReset: null }),
          }, t("admin.delete")),
    ),
  );

  app.replaceChildren(...children.filter(Boolean));
  document.title = `${d.name} · ${t("admin.heading")}`;
}

initPage();
onLangChange(render);
render();
load();
// Keep the status fresh while the page is open.
setInterval(() => {
  if (document.visibilityState === "visible" && state.data && !state.busy) load();
}, 30_000);
