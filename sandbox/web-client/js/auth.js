import Keycloak from "https://cdn.jsdelivr.net/npm/keycloak-js@26.1.0/lib/keycloak.js";

const keycloak = new Keycloak({
    url: "http://localhost:8080/auth",
    realm: "rolf-local",
    clientId: "web-client"
  });

const Auth = {
    async init() {
      return keycloak.init({
        pkceMethod: "S256",
        checkLoginIframe: false
      });
    },

    login(loginHint) {
      return keycloak.login({
        loginHint: loginHint || undefined,
        redirectUri: window.location.origin + "/"
      });
    },

    logout() {
      return keycloak.logout({
        redirectUri: window.location.origin + "/"
      });
    },

    account() {
      return keycloak.accountManagement();
    },

    async refresh() {
      return keycloak.updateToken(30);
    },

    get authenticated() {
      return Boolean(keycloak.authenticated);
    },

    get profile() {
      return keycloak.tokenParsed || {};
    },

    tokens() {
      return {
        access: keycloak.token || "",
        id: keycloak.idToken || "",
        refresh: keycloak.refreshToken || ""
      };
    }
};

export default Auth;
