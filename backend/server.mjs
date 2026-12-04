import express from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";

import { permissionsForClaims } from "./policy.mjs";

const port = Number(process.env.API_PORT || 3001);
const issuer =
  process.env.KEYCLOAK_ISSUER ||
  "http://localhost:8080/auth/realms/auth-sandbox";
const jwksUrl =
  process.env.KEYCLOAK_JWKS_URL ||
  `${issuer}/protocol/openid-connect/certs`;
const clientId = process.env.KEYCLOAK_CLIENT_ID || "web-client";
const jwks = createRemoteJWKSet(new URL(jwksUrl));
const app = express();

app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok", issuer });
});

async function authenticate(request, response, next) {
  const authorization = request.get("authorization") || "";
  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    return response.status(401).json({ error: "Bearer token is required" });
  }

  try {
    const { payload } = await jwtVerify(token, jwks, { issuer });
    if (payload.azp !== clientId) {
      return response.status(403).json({ error: "Token client is not allowed" });
    }
    if (payload.email && payload.email_verified !== true) {
      return response.status(403).json({ error: "Corporate email is not verified" });
    }
    request.identity = payload;
    return next();
  } catch (error) {
    console.warn("JWT validation failed:", error.code || error.message);
    return response.status(401).json({ error: "Token is invalid or expired" });
  }
}

app.get("/api/me", authenticate, (request, response) => {
  const claims = request.identity;
  response.json({
    subject: claims.sub,
    username: claims.preferred_username,
    name: claims.name,
    email: claims.email,
    emailVerified: claims.email_verified === true,
    roles: claims.realm_access?.roles || [],
    groups: claims.groups || [],
    permissions: permissionsForClaims(claims),
    expiresAt: claims.exp,
  });
});

app.use("/api", (_request, response) => {
  response.status(404).json({ error: "API route not found" });
});

app.listen(port, "0.0.0.0", () => {
  console.log(`Identity API listening on http://0.0.0.0:${port}`);
});
