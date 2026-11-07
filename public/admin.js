import {
  t, h, api, errorText, ApiError, initPage, onLangChange, formatDate, formatBudget, copyField, eventIdFromPath,
} from "./app.js";

const app = document.getElementById("app");
const id = eventIdFromPath();
// The key lives in the URL fragment so it is never sent to the server in logs or referrers.
const adminKey = new URLSearchParams(location.hash.slice(1)).get("k");

const state = {
  data: null,
  error: null, // ApiError, translated at render time
  notice: null, // [key, vars]
  confirmReset: null, // participant id awaiting confirmation
  confirmRedraw: false,
  busy: false,
};

function set(patch) {
  Object.assign(state, patch);
  render();
}

async function load() {
  if (!id || !adminKey) return set({ error: new ApiError(id ? "noKey" : "not_found") });
  try {
    set({ data: await api(`events/${id}/admin`, { adminKey }) });
  } catch (err) {
    set({ error: err });
  }
}

async function action(path, body, notice) {
  set({ busy: true, notice: null });
  try {
    await api(`events/${id}/admin/${path}`, { method: "POST", body, adminKey });
    const data = await api(`events/${id}/admin`, { adminKey });
    set({ busy: false, data, notice, confirmReset: null, confirmRedraw: false, error: null });
  } catch (err) {
    set({ busy: false, error: err, confirmReset: null, confirmRedraw: false });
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
      p.hasWish ? h("div", { class: "status" }, "🎁 ", t("admin.hasWish")) : null,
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
              onclick: () => set({ confirmReset: p.id, confirmRedraw: false }),
            }, t("admin.reset"))
        : null,
    ),
  );
}

function render() {
  const d = state.data;
  const children = [];

  if (state.error) {
    const err = state.error;
    children.push(h("div", { class: "error", role: "alert" }, err.code === "noKey" ? t("admin.noKey") : errorText(err)));
  }

  if (!d) {
    if (!state.error) children.push(h("p", { class: "center hint" }, t("loading")));
    app.replaceChildren(...children);
    return;
  }

  const done = d.participants.filter((p) => p.claimed && !p.stale).length;
  const total = d.participants.length;
  const meta = [];
  if (d.date) meta.push(h("span", { class: "chip" }, "📅 ", formatDate(d.date)));
  if (d.budget !== null) meta.push(h("span", { class: "chip" }, "💰 CHF ", formatBudget(d.budget)));

  children.unshift(
    h("p", { class: "hint", style: "margin-bottom:4px" }, t("admin.heading")),
    h("h1", {}, d.name),
    meta.length ? h("div", { class: "event-meta" }, meta) : null,
  );
  if (state.notice) children.push(h("div", { class: "notice", role: "status" }, t(...state.notice)));

  children.push(
    h("section", { class: "card" },
      h("h2", {}, t("admin.shareLink")),
      copyField(`${location.origin}/e/${d.id}`),
    ),
    h("section", { class: "card" },
      h("h2", {}, t("admin.progress", { done, total })),
      h("div", { class: "progress", role: "progressbar", "aria-valuemin": 0, "aria-valuemax": total, "aria-valuenow": done },
        h("div", { style: `width:${(done / total) * 100}%` }),
      ),
      h("p", { class: "hint" }, t("admin.privacy")),
      h("div", { class: "table-wrap" },
        h("table", {},
          h("tbody", {}, d.participants.map(participantRow)),
        ),
      ),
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
            onclick: () => set({ confirmRedraw: true, confirmReset: null }),
          }, t("admin.redraw")),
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
