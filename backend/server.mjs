import express from "express";
import { createHash } from "node:crypto";
import { createRemoteJWKSet, jwtVerify, SignJWT } from "jose";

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

app.get("/api/notifications/token", authenticate, async (request, response) => {
  const { sub, preferred_username: login, exp, realm_access } = request.identity;
  const secret = process.env.CENTRIFUGO_TOKEN_SECRET;
  if (!sub || !login || !exp) return response.sendStatus(403);
  if (!secret || secret.length < 32) return response.sendStatus(503);
  const recipients = [`user/${sub}`];
  if (realm_access?.roles?.includes("access.approver")) recipients.push(`approver/${login}`);
  const channels = recipients.map(recipient => "inbox." + createHash("sha256").update(recipient).digest("hex"));
  const token = await new SignJWT({ channels }).setProtectedHeader({ alg: "HS256" })
    .setSubject(sub).setExpirationTime(Math.min(exp, Math.floor(Date.now() / 1000) + 240))
    .sign(new TextEncoder().encode(secret));
  response.set("Cache-Control", "no-store").json({ token });
});

app.all(/^\/api\/(notifications(?:\/portal|\/read\/\d+)?|requests(?:\/\d+\/(?:approve|revoke))?|groups)$/, authenticate, async (request, response) => {
  const { sub, preferred_username: login, sid, realm_access } = request.identity;
  if (!sub || !login) return response.sendStatus(403);
  const gateway = process.env.IDENTITY_GATEWAY_SECRET;
  if (!gateway || gateway.length < 32) return response.sendStatus(503);
  try {
    const result = await fetch(`http://access-approval:8000${request.path}`, {
      method: request.method,
      headers: {
        Authorization: `Bearer ${gateway}`,
        "X-Identity": Buffer.from(JSON.stringify({ sub, login, sid, roles: realm_access?.roles || [] })).toString("base64"),
        "Content-Type": "application/json",
      },
      body: request.method === "POST" ? JSON.stringify(request.body || {}) : undefined,
      signal: AbortSignal.timeout(5000),
    });
    response.status(result.status).set("Cache-Control", "no-store").type("application/json").send(await result.text());
  } catch {
    response.status(503).json({ error: "Access service unavailable" });
  }
});

app.use("/api", (_request, response) => {
  response.status(404).json({ error: "API route not found" });
});

app.listen(port, "0.0.0.0", () => {
  console.log(`Identity API listening on http://0.0.0.0:${port}`);
});
