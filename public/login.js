// Sign in, create an account, or reset a password with the recovery code.
import { t, h, api, errorText, initPage, onLangChange, safeNext, getMe, copyField } from "./app.js";

const app = document.getElementById("app");
const params = new URLSearchParams(location.search);
const next = safeNext(params.get("next"));

// mode: signin | signup | recover | code (showing a new recovery code once)
const state = {
  mode: ["signup", "recover"].includes(params.get("mode")) ? params.get("mode") : "signin",
  error: null,
  busy: false,
  recoveryCode: null,
  values: {}, // keeps typed values across re-renders (e.g. language switch)
};

function set(patch) {
  Object.assign(state, patch);
  render();
}

function field(id, label, attrs = {}, hint = null) {
  return h("div", { class: "field" },
    h("label", { for: id }, label),
    h("input", {
      id,
      name: id,
      value: state.values[id] ?? "",
      oninput: (e) => (state.values[id] = e.target.value),
      ...attrs,
    }),
    hint ? h("p", { class: "hint", style: "margin:6px 0 0" }, hint) : null,
  );
}

async function submit(e) {
  e.preventDefault();
  const v = state.values;
  const routes = {
    signin: ["auth/login", { email: v.email, password: v.password }],
    signup: ["auth/signup", { name: v.name, email: v.email, password: v.password }],
    recover: ["auth/recover", { email: v.email, code: v.code, password: v.password }],
  };
  const [path, body] = routes[state.mode];
  set({ busy: true, error: null });
  try {
    const res = await api(path, { method: "POST", body });
    state.values = {};
    if (res.recoveryCode) return set({ busy: false, mode: "code", recoveryCode: res.recoveryCode });
    location.replace(next);
  } catch (err) {
    set({ busy: false, error: err });
  }
}

const switchTo = (mode) => h("button", { type: "button", class: "btn link", onclick: () => set({ mode, error: null }) },
  t({ signin: "auth.toSignIn", signup: "auth.toSignUp", recover: "auth.forgot" }[mode]));

function formView() {
  const { mode } = state;
  const title = { signin: "auth.signInTitle", signup: "auth.signUpTitle", recover: "auth.recoverTitle" }[mode];
  const button = { signin: "auth.signInBtn", signup: "auth.signUpBtn", recover: "auth.recoverBtn" }[mode];
  const newPassword = mode !== "signin";

  return [
    h("h1", {}, t(title)),
    mode === "recover" ? h("p", { class: "lede" }, t("auth.recoverHint")) : null,
    h("section", { class: "card" },
      h("form", { onsubmit: submit, novalidate: true },
        mode === "signup"
          ? field("name", t("auth.displayName"), { type: "text", maxlength: 40, autocomplete: "given-name", autofocus: true }, t("auth.displayNameHint"))
          : null,
        field("email", t("auth.email"), { type: "email", autocomplete: "email", autofocus: mode !== "signup", maxlength: 254 }),
        mode === "recover"
          ? field("code", t("auth.recoveryCode"), { type: "text", autocomplete: "off", autocapitalize: "characters", spellcheck: "false", placeholder: "ABCD-EFGH-JKLM-NPQR" })
          : null,
        field("password", t(mode === "recover" ? "auth.newPassword" : "auth.password"), {
          type: "password",
          autocomplete: newPassword ? "new-password" : "current-password",
          minlength: newPassword ? 8 : null,
        }, newPassword ? t("auth.passwordHint") : null),
        state.error ? h("div", { class: "error", role: "alert" }, errorText(state.error)) : null,
        h("button", { type: "submit", class: "btn block", disabled: state.busy }, t(button)),
      ),
      h("div", { class: "auth-links" },
        mode !== "signin" ? switchTo("signin") : switchTo("signup"),
        mode === "signin" ? switchTo("recover") : null,
      ),
    ),
    mode === "signup" ? h("p", { class: "hint center" }, t("auth.privacy")) : null,
  ];
}

function codeView() {
  return [
    h("h1", {}, t("auth.codeTitle")),
    h("section", { class: "card stack" },
      h("p", {}, t("auth.codeHint")),
      h("p", { class: "recovery-code" }, state.recoveryCode),
      copyField(state.recoveryCode, t("account.recoveryHeading")),
      h("a", { class: "btn block", href: next }, t("auth.codeSaved")),
    ),
  ];
}

function render() {
  app.replaceChildren(...(state.mode === "code" ? codeView() : formView()).filter(Boolean));
  /** @type {HTMLElement | null} */ (app.querySelector("[autofocus]"))?.focus();
}

initPage();
onLangChange(render);
// Already signed in? Skip straight on (but not past a recovery code being shown).
getMe().then(({ user }) => {
  if (user && state.mode !== "code") location.replace(next);
});
render();
