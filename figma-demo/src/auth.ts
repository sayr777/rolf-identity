import Keycloak, { type KeycloakProfile, type KeycloakTokenParsed } from "keycloak-js";

const keycloakUrl =
  import.meta.env.VITE_KEYCLOAK_URL ||
  (window.location.protocol === "https:"
    ? `${window.location.origin}/auth`
    : `${window.location.protocol}//${window.location.hostname}:8080/auth`);

const keycloak = new Keycloak({
  url: keycloakUrl,
  realm: import.meta.env.VITE_KEYCLOAK_REALM || "auth-sandbox",
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID || "web-client",
});

let initialization: Promise<boolean> | undefined;

const Auth = {
  init() {
    if (!initialization) {
      initialization = keycloak.init({
        checkLoginIframe: false,
        pkceMethod: "S256",
        onLoad: "check-sso",
      });
      keycloak.onTokenExpired = () => {
        void keycloak.updateToken(30);
      };
    }
    return initialization;
  },

  login(loginHint?: string) {
    return keycloak.login({
      loginHint: loginHint || undefined,
      redirectUri: `${window.location.origin}/`,
    });
  },

  logout() {
    return keycloak.logout({
      redirectUri: `${window.location.origin}/`,
    });
  },

  account() {
    return keycloak.accountManagement();
  },

  async refresh() {
    await keycloak.updateToken(30);
  },

  async api<T>(path: string, init: RequestInit = {}): Promise<T> {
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

  get profile() {
    return (keycloak.tokenParsed || {}) as KeycloakTokenParsed & KeycloakProfile;
  },

  get tokens() {
    return {
      access: keycloak.token || "",
      id: keycloak.idToken || "",
      refresh: keycloak.refreshToken || "",
    };
  },
};

export default Auth;
