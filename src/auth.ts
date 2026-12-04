import Keycloak, { type KeycloakProfile, type KeycloakTokenParsed } from "keycloak-js";

const configuredUrl = import.meta.env.VITE_KEYCLOAK_URL?.trim();
const isLocalApp = ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);
const enabled = Boolean(configuredUrl || isLocalApp);

const keycloak = new Keycloak({
  url: configuredUrl || "http://localhost:8080/auth",
  realm: import.meta.env.VITE_KEYCLOAK_REALM || "auth-sandbox",
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID || "web-client",
});

let initialization: Promise<boolean> | undefined;

const Auth = {
  init() {
    if (!enabled) return Promise.resolve(false);

    if (!initialization) {
      initialization = keycloak.init({
        checkLoginIframe: false,
        pkceMethod: "S256",
        onLoad: "login-required",
      });
      keycloak.onTokenExpired = () => {
        void keycloak.updateToken(30);
      };
    }
    return initialization;
  },

  login(loginHint?: string) {
    if (!enabled) return Promise.resolve();

    return keycloak.login({
      loginHint: loginHint || undefined,
      redirectUri: `${window.location.origin}/`,
    });
  },

  logout() {
    if (!enabled) return Promise.resolve();

    return keycloak.logout({
      redirectUri: `${window.location.origin}/`,
    });
  },

  account() {
    if (!enabled) return Promise.resolve();

    return keycloak.accountManagement();
  },

  async refresh() {
    if (!enabled) return;

    await keycloak.updateToken(30);
  },

  async api<T>(path: string, init: RequestInit = {}): Promise<T> {
    if (!enabled) {
      throw new Error("Keycloak API is unavailable in demo mode");
    }

    await keycloak.updateToken(30);
    const response = await fetch(path, {
      ...init,
      headers: {
        ...init.headers,
        Authorization: `Bearer ${keycloak.token}`,
      },
    });
    if (!response.ok) {
      throw new Error(`API request failed with HTTP ${response.status}`);
    }
    return response.json() as Promise<T>;
  },

  get authenticated() {
    return Boolean(keycloak.authenticated);
  },

  get enabled() {
    return enabled;
  },

  get profile() {
    return (keycloak.tokenParsed || {}) as KeycloakTokenParsed & KeycloakProfile;
  },
};

export default Auth;
