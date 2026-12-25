import test from "node:test";
import assert from "node:assert/strict";
import { issueCode, consumeCode } from "../utils/resetCodes.js";
import { authorizeSelf } from "../middlewares/authorizeSelf.js";

const MINUTE = 60 * 1000;
const wrong = (code) => (code === "000000" ? "111111" : "000000");

test("a correct code works once", () => {
  const code = issueCode("once", 0);
  assert.match(code, /^\d{6}$/);
  assert.equal(consumeCode("other-account", code, 1), false);
  assert.equal(consumeCode("once", code, 1), true);
  assert.equal(consumeCode("once", code, 2), false);
});

test("a code expires after 10 minutes", () => {
  const code = issueCode("expiry", 0);
  assert.equal(consumeCode("expiry", code, 10 * MINUTE), false);
});

test("codes cannot be requested more than once a minute", () => {
  assert.ok(issueCode("cooldown", 0));
  assert.equal(issueCode("cooldown", MINUTE - 1), null);
  assert.ok(issueCode("cooldown", MINUTE));
});

test("five wrong guesses lock the account, even across new codes", () => {
  let code = issueCode("lock", 0);
  for (let i = 0; i < 3; i++) consumeCode("lock", wrong(code), 1);
  code = issueCode("lock", MINUTE);
  for (let i = 0; i < 2; i++) consumeCode("lock", wrong(code), MINUTE + 1);
  assert.equal(consumeCode("lock", code, MINUTE + 2), false);
  assert.equal(issueCode("lock", 3 * MINUTE), null);
  assert.ok(issueCode("lock", 11 * MINUTE));
});

function runSelf(user, id) {
  let status = null;
  let passed = false;
  const res = { status: (s) => ((status = s), res), json: () => res };
  authorizeSelf("customerId")({ user, params: { customerId: id } }, res, () => {
    passed = true;
  });
  return { status, passed };
}

test("authorizeSelf allows only the owner and admins", () => {
  assert.equal(runSelf({ id: 7, role: "customer" }, "7").passed, true);
  assert.equal(runSelf({ id: 1, role: "admin" }, "7").passed, true);
  assert.deepEqual(runSelf({ id: 8, role: "customer" }, "7"), {
    status: 403,
    passed: false,
  });
  assert.equal(runSelf(undefined, "undefined").passed, false);
});
