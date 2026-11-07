// Home: a welcome page when signed out, the dashboard of your Secret Santas when signed in.
import { t, h, initPage, onLangChange, formatDate, formatBudget, getMe, loginUrl } from "./app.js";

const app = document.getElementById("app");
let me = null;

function landing() {
  return [
    h("h1", {}, t("home.title")),
    h("p", { class: "lede" }, t("tagline")),
    h("section", { class: "card stack" },
      h("ul", { class: "ticks" },
        h("li", {}, t("home.why1")),
        h("li", {}, t("home.why2")),
        h("li", {}, t("home.why3")),
      ),
      h("div", { class: "row btn-row" },
        h("a", { class: "btn", href: "/login?mode=signup" }, t("home.create")),
        h("a", { class: "btn secondary", href: loginUrl("/") }, t("home.signIn")),
      ),
    ),
    h("p", { class: "hint center" }, t("home.gotLink")),
  ];
}

function eventCard(ev) {
  const chips = [];
  if (ev.date) chips.push(h("span", { class: "chip" }, "📅 ", formatDate(ev.date)));
  if (ev.budget !== null) chips.push(h("span", { class: "chip" }, "💰 ", formatBudget(ev.budget, ev.currency)));

  const roles = [];
  if (ev.organiser) roles.push(h("span", { class: "badge" }, t("dash.organiser")));
  roles.push(
    ev.participantName
      ? h("span", { class: "badge gold" }, t("dash.youAre", { name: ev.participantName }))
      : h("span", { class: "badge muted" }, t("dash.notJoined")),
  );

  return h("section", { class: "card event-card" },
    h("h2", {}, ev.name),
    h("div", { class: "badges" }, roles),
    chips.length ? h("div", { class: "event-meta" }, chips) : null,
    h("div", { class: "row btn-row" },
      h("a", { class: "btn", href: `/e/${ev.id}` }, ev.participantName ? t("dash.seeMatch") : t("dash.pickName")),
      ev.organiser ? h("a", { class: "btn secondary", href: `/e/${ev.id}/admin` }, t("dash.manage")) : null,
    ),
  );
}

function dashboard() {
  return [
    h("h1", {}, t("dash.hello", { name: me.user.name })),
    h("p", { class: "lede" }, t("dash.lede")),
    ...(me.events.length ? me.events.map(eventCard) : [h("p", { class: "card hint" }, t("dash.empty"))]),
    h("a", { class: "btn block", href: "/new" }, t("dash.new")),
    me.user.admin
      ? h("p", { class: "center", style: "margin-top:16px" }, h("a", { class: "btn link", href: "/site-admin" }, t("siteAdmin.link")))
      : null,
  ];
}

function render() {
  if (!me) return app.replaceChildren(h("p", { class: "center hint" }, t("loading")));
  app.replaceChildren(...(me.user ? dashboard() : landing()).filter(Boolean));
}

initPage();
onLangChange(render);
render();
getMe().then((data) => {
  me = data;
  render();
});
