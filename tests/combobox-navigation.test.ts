import assert from "node:assert/strict";
import test from "node:test";
import { activeChoice, moveChoice, selectionOptions } from "../src/react/combobox-navigation.ts";

test("an empty or narrowed list keeps ARIA focus on an enabled option", () => {
  assert.equal(activeChoice([], 0), undefined);
  assert.equal(activeChoice([1, 3], 0), 1);
  assert.equal(activeChoice([1, 3], 2), 3);
  assert.equal(activeChoice([1, 3], 9), 3);
});

test("arrow navigation skips disabled options and stops at the ends", () => {
  const enabled = [0, 2, 5];
  assert.equal(moveChoice(enabled, 0, 1), 2);
  assert.equal(moveChoice(enabled, 5, -1), 2);
  assert.equal(moveChoice(enabled, 0, -1), 0);
  assert.equal(moveChoice(enabled, 5, 1), 5);
});

test("searchable lists keep matches beyond the text suggestion limit", () => {
  const plans = [...Array.from({ length: 60 }, (_, i) => `Plan ${i}`), "Plan"];
  const shown = selectionOptions(plans, "plan", (option, query) => option.toLowerCase().includes(query));
  assert.equal(shown.length, 61);
  assert.equal(shown[60], "Plan");
});

test("an explicit custom choice is reachable alongside a partial match", () => {
  const shown = selectionOptions(["production"], "prod", (option, query) => option.includes(query), undefined, "prod");
  assert.deepEqual(shown, ["production", "prod"]);
  assert.equal(shown[moveChoice([0, 1], 0, 1)], "prod");
});
