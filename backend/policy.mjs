export const PERMISSIONS = [
  "profile:read",
  "users:read",
  "users:write",
  "reports:read",
  "operations:execute",
];

export function permissionsForClaims(claims = {}) {
  const roles = new Set(claims.realm_access?.roles || []);
  const groups = new Set(claims.groups || []);
  const allowed = new Set(["profile:read"]);

  if (roles.has("sandbox-admin")) {
    PERMISSIONS.forEach((permission) => allowed.add(permission));
  }
  if (roles.has("manager")) {
    allowed.add("users:read");
    allowed.add("reports:read");
  }
  if (roles.has("analyst") || groups.has("/teams/data")) {
    allowed.add("reports:read");
  }
  if (roles.has("operator") || groups.has("/teams/operations")) {
    allowed.add("operations:execute");
  }

  return PERMISSIONS.map((permission) => ({
    permission,
    allowed: allowed.has(permission),
  }));
}
