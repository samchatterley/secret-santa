// Site admin: every Secret Santa and every account on the site.
import { t, h, api, errorText, initPage, onLangChange, formatDate, formatBudget, getMe, loginUrl } from "./app.js";

const app = document.getElementById("app");
const state = { data: null, error: null, filter: "" };

function set(patch) {
  Object.assign(state, patch);
  render();
}

const matches = (...fields) => {
  const q = state.filter.trim().toLowerCase();
  return !q || fields.some((f) => f?.toLowerCase().includes(q));
};

function eventRow(ev) {
  const chips = [];
  if (ev.date) chips.push(h("span", { class: "chip" }, "📅 ", formatDate(ev.date)));
  if (ev.budget !== null) chips.push(h("span", { class: "chip" }, "💰 ", formatBudget(ev.budget, ev.currency)));
  return h("li", { class: "admin-item" },
    h("div", {},
      h("strong", {}, ev.name),
      h("div", { class: "status" },
        ev.owner ? t("siteAdmin.by", { name: ev.owner.name, email: ev.owner.email }) : t("siteAdmin.noOwner"),
      ),
      h("div", { class: "status" }, t("siteAdmin.joined", { joined: ev.joined, people: ev.people })),
      chips.length ? h("div", { class: "event-meta", style: "margin:6px 0 0" }, chips) : null,
    ),
    h("a", { class: "btn secondary small", href: `/e/${ev.id}/admin` }, t("siteAdmin.open")),
  );
}

function userRow(u) {
  return h("li", { class: "admin-item" },
    h("div", {},
      h("strong", {}, u.name),
      h("div", { class: "status" }, u.email),
    ),
    h("div", { class: "admin-side hint" },
      h("div", {}, t("siteAdmin.since", { date: formatDate(u.createdAt, true) })),
      u.organising ? h("div", {}, t("siteAdmin.organising", { n: u.organising })) : null,
    ),
  );
}

function render() {
  const back = h("p", {}, h("a", { class: "btn link", href: "/" }, t("nav.dashboard")));
  if (state.error) return app.replaceChildren(back, h("div", { class: "error", role: "alert" }, errorText(state.error)));
  if (!state.data) return app.replaceChildren(h("p", { class: "center hint" }, t("loading")));

  const events = state.data.events.filter((e) => matches(e.name, e.owner?.name, e.owner?.email));
  const users = state.data.users.filter((u) => matches(u.name, u.email));
  const search = h("input", {
    type: "text",
    placeholder: t("siteAdmin.search"),
    "aria-label": t("siteAdmin.search"),
    value: state.filter,
    oninput: (e) => {
      state.filter = e.target.value;
      render();
      const el = app.querySelector("input");
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    },
  });

  app.replaceChildren(
    back,
    h("h1", {}, t("siteAdmin.title")),
    h("p", { class: "lede" }, t("siteAdmin.lede")),
    h("div", { class: "field" }, search),
    h("section", { class: "card" },
      h("h2", {}, t("siteAdmin.events", { n: events.length })),
      events.length ? h("ul", { class: "admin-list" }, events.map(eventRow)) : h("p", { class: "hint" }, t("siteAdmin.none")),
    ),
    h("section", { class: "card" },
      h("h2", {}, t("siteAdmin.users", { n: users.length })),
      users.length ? h("ul", { class: "admin-list" }, users.map(userRow)) : h("p", { class: "hint" }, t("siteAdmin.none")),
    ),
  );
}

initPage();
onLangChange(render);
render();
getMe().then(async ({ user }) => {
  if (!user) return location.replace(loginUrl());
  try {
    set({ data: await api("site-admin") });
  } catch (err) {
    set({ error: err });
  }
});
