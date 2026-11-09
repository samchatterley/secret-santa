// Account settings: change password, make a new recovery code, sign out.
import { t, h, api, errorText, initPage, onLangChange, getMe, loginUrl, copyField, savedReveal } from "./app.js";

const app = document.getElementById("app");
const state = { user: null, busy: false, pwError: null, pwDone: false, codeError: null, recoveryCode: null, confirmDelete: false, deleteError: null };

function set(patch) {
  Object.assign(state, patch);
  render();
}

const input = (id, label, autocomplete) =>
  h("div", { class: "field" },
    h("label", { for: id }, label),
    h("input", { id, type: "password", autocomplete }),
  );

async function changePassword(e) {
  e.preventDefault();
  const form = e.target;
  set({ busy: true, pwError: null, pwDone: false });
  try {
    await api("auth/change", { method: "POST", body: { current: form.current.value, password: form.password.value } });
    set({ busy: false, pwDone: true });
  } catch (err) {
    set({ busy: false, pwError: err });
  }
}

async function newCode(e) {
  e.preventDefault();
  set({ busy: true, codeError: null, recoveryCode: null });
  try {
    const { recoveryCode } = await api("auth/change", {
      method: "POST",
      body: { current: e.target.current2.value, newRecoveryCode: true },
    });
    set({ busy: false, recoveryCode });
  } catch (err) {
    set({ busy: false, codeError: err });
  }
}

async function deleteAccount(e) {
  e.preventDefault();
  set({ busy: true, deleteError: null });
  try {
    await api("auth/delete", { method: "POST", body: { current: e.target.current3.value } });
    savedReveal.clearAll();
    location.replace("/");
  } catch (err) {
    set({ busy: false, deleteError: err });
  }
}

async function signOut() {
  await api("auth/logout", { method: "POST", body: {} }).catch(() => {});
  savedReveal.clearAll();
  location.replace("/");
}

function render() {
  if (!state.user) return app.replaceChildren(h("p", { class: "center hint" }, t("loading")));
  const errorBox = (err) => (err ? h("div", { class: "error", role: "alert" }, errorText(err)) : null);
  app.replaceChildren(
    h("p", {}, h("a", { class: "btn link", href: "/" }, t("nav.dashboard"))),
    h("h1", {}, t("account.title")),
    h("p", { class: "lede" }, state.user.name, " · ", t("account.signedInAs", { email: state.user.email })),

    h("section", { class: "card" },
      h("h2", {}, t("account.changePassword")),
      h("form", { onsubmit: changePassword },
        input("current", t("account.currentPassword"), "current-password"),
        input("password", t("auth.newPassword"), "new-password"),
        h("p", { class: "hint" }, t("auth.passwordHint")),
        errorBox(state.pwError),
        state.pwDone ? h("div", { class: "notice", role: "status" }, t("account.passwordChanged")) : null,
        h("button", { type: "submit", class: "btn", disabled: state.busy }, t("account.save")),
      ),
    ),

    h("section", { class: "card" },
      h("h2", {}, t("account.recoveryHeading")),
      state.recoveryCode
        ? h("div", { class: "stack" },
            h("p", {}, t("auth.codeHint")),
            h("p", { class: "recovery-code" }, state.recoveryCode),
            copyField(state.recoveryCode, t("account.recoveryHeading")),
          )
        : h("form", { onsubmit: newCode },
            h("p", { class: "hint" }, t("account.recoveryHint")),
            input("current2", t("account.currentPassword"), "current-password"),
            errorBox(state.codeError),
            h("button", { type: "submit", class: "btn secondary", disabled: state.busy }, t("account.newCode")),
          ),
    ),

    h("button", { type: "button", class: "btn secondary block", onclick: signOut }, t("account.signOut")),

    h("section", { class: "card danger-zone", style: "margin-top:32px" },
      h("h2", {}, t("account.deleteHeading")),
      h("p", { class: "hint" }, t("account.deleteHint")),
      state.confirmDelete
        ? h("form", { onsubmit: deleteAccount },
            input("current3", t("account.currentPassword"), "current-password"),
            errorBox(state.deleteError),
            h("div", { class: "row btn-row" },
              h("button", { type: "submit", class: "btn danger", disabled: state.busy }, t("account.confirmDelete")),
              h("button", { type: "button", class: "btn link", onclick: () => set({ confirmDelete: false, deleteError: null }) }, t("cancel")),
            ),
          )
        : h("button", { type: "button", class: "btn secondary", onclick: () => set({ confirmDelete: true }) }, t("account.delete")),
    ),
  );
}

initPage();
onLangChange(render);
render();
getMe().then(({ user }) => {
  if (!user) return location.replace(loginUrl());
  set({ user });
});
