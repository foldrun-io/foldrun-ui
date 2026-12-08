// normalizeAmount guards a payment value: it must accept the Iranian brand's
// Persian digits, enforce a single dot, and never fold a stray character into
// the number (so the field never silently means other than it shows).
//
//   node --test tests/amount.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { normalizeAmount } from "../src/recipes/amount.ts";

test("ASCII digits and a single dot pass unchanged", () => {
  assert.equal(normalizeAmount("25"), "25");
  assert.equal(normalizeAmount("12.50"), "12.50");
  assert.equal(normalizeAmount(""), "");
});

test("Persian and Arabic-Indic digits map to ASCII", () => {
  assert.equal(normalizeAmount("۲۵"), "25"); // Persian ۲۵
  assert.equal(normalizeAmount("٢٥"), "25"); // Arabic-Indic
  assert.equal(normalizeAmount("۱۲٫۵"), "12.5"); // Persian digits + Arabic decimal mark ٫
});

test("a second dot and every other character are dropped, never folded in", () => {
  assert.equal(normalizeAmount("12.3.4"), "12.34", "the second dot goes, its digits stay");
  assert.equal(normalizeAmount("12,50"), "1250", "a comma is dropped, not read as a decimal");
  assert.equal(normalizeAmount("$25abc"), "25");
  assert.equal(normalizeAmount("1٬000"), "1000", "an Arabic thousands mark is dropped");
});
