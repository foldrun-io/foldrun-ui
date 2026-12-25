// A Persian keyboard types ۰–۹: the code boxes used to drop them, so the code could not be entered at all.
//
//   node --test tests/code-digits.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { codeDigits } from "../src/recipes/code-digits.ts";

test("Persian and Arabic digits become 0-9; spaces, dashes and letters go", () => {
  assert.equal(codeDigits("۱۲۳۴۵۶"), "123456");
  assert.equal(codeDigits("٠٩٨"), "098");
  assert.equal(codeDigits("کد: 12-۳ 4x"), "1234");
});
