import test from "node:test";
import assert from "node:assert/strict";
import { canChangeStatus, splitTotals, toCents } from "../utils/orderRules.js";

test("delivery is charged once and taxes add up exactly", () => {
  const { orders, total } = splitTotals([4999, 3999, 1], 500);
  assert.deepEqual(orders.map((o) => o.delivery), [500, 0, 0]);
  const tax = orders.reduce((sum, o) => sum + o.tax, 0);
  assert.equal(tax, Math.round(9499 * 0.05));
  assert.equal(total, 9499 + tax);
});

test("tax is never negative when rounding", () => {
  const { orders } = splitTotals([10, 10, 10, 10], 0);
  assert.ok(orders.every((o) => o.tax >= 0));
  assert.equal(orders.reduce((sum, o) => sum + o.tax, 0), 2);
});

test("prices convert to cents without float errors", () => {
  assert.equal(toCents("49.99"), 4999);
  assert.equal(toCents(0.1 + 0.2), 30);
});

test("statuses only move forward", () => {
  assert.equal(canChangeStatus("Processing", "Shipping"), true);
  assert.equal(canChangeStatus("Shipping", "Delivered"), true);
  assert.equal(canChangeStatus("Processing", "Delivered"), false);
  assert.equal(canChangeStatus("Delivered", "Cancelled"), false);
  assert.equal(canChangeStatus("Cancelled", "Processing"), false);
  assert.equal(canChangeStatus("Processing", undefined), false);
});
