// Home: a welcome page when signed out, the dashboard of your Secret Santas when signed in.
import { t, h, initPage, onLangChange, getMe, loginUrl, metaChips, christmasCountdown, holly } from "./app.js";

const app = document.getElementById("app");
let me = null;

function landing() {
  return [
    h("div", { class: "hero" },
      holly("holly hero-holly"),
      h("p", { class: "eyebrow" }, christmasCountdown()),
      h("h1", {}, t("home.title")),
      h("p", { class: "lede" }, t("tagline")),
    ),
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
  const roles = [];
  if (ev.organiser) roles.push(h("span", { class: "badge" }, t("dash.organiser")));
  roles.push(
    ev.participantName
      ? h("span", { class: "badge gold" }, t("dash.youAre", { name: ev.participantName }))
      : h("span", { class: "badge muted" }, t("dash.notJoined")),
  );
  if (ev.bought && !ev.past) roles.push(h("span", { class: "badge pine" }, t("dash.bought")));

  const label = ev.past ? t("dash.open") : ev.participantName ? t("dash.seeMatch") : t("dash.pickName");
  return h("section", { class: `card event-card${ev.past ? " past" : ""}` },
    h("h2", {}, ev.name),
    h("div", { class: "badges" }, roles),
    metaChips(ev),
    ev.gaveTo ? h("p", { class: "past-line" }, t("dash.gaveTo", { name: ev.gaveTo })) : null,
    ev.gotFrom ? h("p", { class: "past-line" }, t("dash.gotFrom", { name: ev.gotFrom })) : null,
    h("div", { class: "row btn-row" },
      h("a", { class: ev.past ? "btn secondary" : "btn", href: `/e/${ev.id}` }, label),
      ev.organiser ? h("a", { class: "btn secondary", href: `/e/${ev.id}/admin` }, t("dash.manage")) : null,
    ),
  );
}

// Coming up first, then a "Past years" section (the server sorts them that way).
function eventList(events) {
  const upcoming = events.filter((e) => !e.past);
  const past = events.filter((e) => e.past);
  return [
    ...upcoming.map(eventCard),
    past.length ? h("h2", { class: "dash-section" }, t("dash.past")) : null,
    ...past.map(eventCard),
  ];
}

function dashboard() {
  return [
    h("p", { class: "eyebrow" }, christmasCountdown()),
    h("h1", {}, t("dash.hello", { name: me.user.name })),
    h("p", { class: "lede" }, t("dash.lede")),
    ...(me.events.length ? eventList(me.events) : [h("p", { class: "card hint" }, t("dash.empty"))]),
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
