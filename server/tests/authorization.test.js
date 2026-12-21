import test from "node:test";
import assert from "node:assert/strict";
import { requireProjectRole } from "../middleware/auth.js";

function runRoleGate(allowedRoles, currentRole) {
  const middleware = requireProjectRole(...allowedRoles);
  const req = { projectRole: currentRole };
  const res = {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; }
  };
  let nextCalled = false;
  middleware(req, res, () => { nextCalled = true; });
  return { res, nextCalled };
}

test("Owner is allowed by Owner/Admin permission gate", () => {
  const result = runRoleGate(["Owner", "Admin"], "Owner");
  assert.equal(result.nextCalled, true);
  assert.equal(result.res.statusCode, 200);
});

test("Admin is allowed by Owner/Admin permission gate", () => {
  const result = runRoleGate(["Owner", "Admin"], "Admin");
  assert.equal(result.nextCalled, true);
});

test("Member is denied by Owner/Admin permission gate", () => {
  const result = runRoleGate(["Owner", "Admin"], "Member");
  assert.equal(result.nextCalled, false);
  assert.equal(result.res.statusCode, 403);
  assert.equal(result.res.body.message, "You do not have permission to perform this action");
});

test("Member is allowed by Member-level project access gate", () => {
  const result = runRoleGate(["Owner", "Admin", "Member"], "Member");
  assert.equal(result.nextCalled, true);
});
