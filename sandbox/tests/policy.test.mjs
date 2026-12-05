import assert from "node:assert/strict";
import test from "node:test";
import { permissionsForClaims } from "../web-client/js/policy.mjs";

function allowed(claims) {
  return permissionsForClaims(claims)
    .filter((entry) => entry.allowed)
    .map((entry) => entry.permission);
}

test("admin receives every permission", () => {
  const result = permissionsForClaims({
    realm_access: { roles: ["sandbox-admin"] },
    groups: ["/teams/platform"]
  });
  assert.equal(result.every((entry) => entry.allowed), true);
});

test("manager can read users and reports but cannot write users", () => {
  const result = allowed({
    realm_access: { roles: ["manager"] },
    groups: ["/teams/platform"]
  });
  assert.deepEqual(result, ["profile:read", "users:read", "reports:read"]);
});

test("analyst receives report access from role", () => {
  assert.deepEqual(
    allowed({ realm_access: { roles: ["analyst"] }, groups: [] }),
    ["profile:read", "reports:read"]
  );
});

test("operations group grants execute permission", () => {
  assert.deepEqual(
    allowed({ realm_access: { roles: [] }, groups: ["/teams/operations"] }),
    ["profile:read", "operations:execute"]
  );
});

test("viewer receives profile access only", () => {
  assert.deepEqual(
    allowed({
      realm_access: { roles: ["viewer"] },
      groups: ["/external/demo"]
    }),
    ["profile:read"]
  );
});
