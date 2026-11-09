// Privacy: what the site stores, who sees what, and how to delete it.
import { t, h, initPage, onLangChange } from "./app.js";

const app = document.getElementById("app");
const sections = ["store", "see", "cookie", "offline", "ideas", "delete", "host"];

function render() {
  app.replaceChildren(
    h("p", {}, h("a", { class: "btn link", href: "/" }, t("nav.dashboard"))),
    h("h1", {}, t("privacy.title")),
    h("p", { class: "lede" }, t("privacy.lede")),
    h("section", { class: "card stack" },
      sections.flatMap((k) => [h("h2", {}, t(`privacy.${k}Heading`)), h("p", {}, t(`privacy.${k}`))]),
    ),
  );
  document.title = `${t("privacy.title")} · ${t("appTitle")}`;
}

initPage();
onLangChange(render);
render();
