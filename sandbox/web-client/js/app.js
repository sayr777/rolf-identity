import Auth from "./auth.js";
import { permissionsForClaims } from "./policy.mjs";

const byId = (id) => document.getElementById(id);
  let selectedToken = "access";

  function showScreen(id) {
    document.querySelectorAll(".screen").forEach((screen) => {
      screen.classList.toggle("active", screen.id === id);
    });
  }

  function showError(message) {
    const target = byId("login-error");
    target.textContent = message;
    target.style.display = "block";
  }

  function renderToken() {
    const tokens = Auth.tokens();
    byId("token-display").textContent = tokens[selectedToken] || "Токен отсутствует";
  }

  function renderProfile() {
    const profile = Auth.profile;
    const roles = profile.realm_access?.roles || [];
    const groups = profile.groups || [];
    const fields = {
      "Имя пользователя": profile.preferred_username,
      "Имя": profile.name,
      "Email": profile.email,
      "Роли JWT": roles.length ? roles.join(", ") : "—",
      "Группы JWT": groups.length ? groups.join(", ") : "—",
      "Сессия": profile.sid,
      "Истекает": profile.exp
        ? new Date(profile.exp * 1000).toLocaleString("ru-RU")
        : undefined
    };

    const container = byId("user-info");
    container.replaceChildren();
    Object.entries(fields).forEach(([label, value]) => {
      const item = document.createElement("div");
      item.className = "info-item";
      const labelNode = document.createElement("div");
      labelNode.className = "label";
      labelNode.textContent = label;
      const valueNode = document.createElement("div");
      valueNode.className = "value";
      valueNode.textContent = value == null ? "—" : String(value);
      item.append(labelNode, valueNode);
      container.append(item);
    });

    byId("user-display").textContent =
      profile.preferred_username || profile.name || "Пользователь";
    renderAuthorization(profile);
    renderToken();
  }

  function renderAuthorization(profile) {
    const container = byId("authorization-result");
    container.replaceChildren();
    permissionsForClaims(profile).forEach(({ permission, allowed }) => {
      const item = document.createElement("div");
      item.className = "info-item permission-item";

      const name = document.createElement("div");
      name.className = "value";
      name.textContent = permission;

      const status = document.createElement("span");
      status.className = `status-badge ${allowed ? "active" : "inactive"}`;
      status.textContent = allowed ? "Разрешено" : "Запрещено";

      item.append(name, status);
      container.append(item);
    });
  }

  function bindTabs() {
    document.querySelectorAll(".tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".tab").forEach((item) => item.classList.remove("active"));
        document.querySelectorAll(".auth-form").forEach((form) => form.classList.remove("active"));
        tab.classList.add("active");
        byId(`form-${tab.dataset.tab}`).classList.add("active");
      });
    });

    document.querySelectorAll(".token-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".token-tab").forEach((item) => item.classList.remove("active"));
        tab.classList.add("active");
        selectedToken = tab.dataset.token;
        renderToken();
      });
    });
  }

  function bindAuthentication() {
    byId("form-password").addEventListener("submit", (event) => {
      event.preventDefault();
      const username = byId("username").value.trim();
      byId("password").value = "";
      Auth.login(username);
    });

    byId("form-2fa-totp").addEventListener("submit", (event) => {
      event.preventDefault();
      Auth.login();
    });

    ["btn-2fa-face", "btn-2fa-fingerprint", "btn-nfc"].forEach((id) => {
      byId(id).addEventListener("click", () => Auth.login());
    });

    byId("btn-logout").addEventListener("click", () => Auth.logout());
    byId("btn-refresh-token").addEventListener("click", async () => {
      await Auth.refresh();
      renderProfile();
    });
    byId("btn-copy-token").addEventListener("click", async () => {
      const value = Auth.tokens()[selectedToken];
      if (value) await navigator.clipboard.writeText(value);
    });
    byId("btn-decode-jwt").addEventListener("click", () => {
      byId("token-display").textContent = JSON.stringify(Auth.profile, null, 2);
    });
    ["btn-enable-2fa-totp", "btn-register-face", "btn-register-fingerprint"].forEach((id) => {
      byId(id).addEventListener("click", () => Auth.account());
    });
  }

  async function start() {
    bindTabs();
    bindAuthentication();
    try {
      await Auth.init();
      document.documentElement.dataset.appReady = "true";
      if (Auth.authenticated) {
        showScreen("dashboard");
        renderProfile();
      } else {
        showScreen("login-screen");
      }
    } catch (error) {
      console.error(error);
      document.documentElement.dataset.appReady = "error";
      showScreen("login-screen");
      showError("Keycloak недоступен. Запустите сервисы командой docker compose up -d.");
    }
  }

document.addEventListener("DOMContentLoaded", start);
