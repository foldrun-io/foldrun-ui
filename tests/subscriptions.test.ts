// The catalogue's subscription sizes (27 Nov 2026) as the pricing cards and
// comparison table read them: every figure the app's, nothing invented.
import test from "node:test";
import assert from "node:assert/strict";
import { parseSubscriptions, modelAllowance, withCatalogue } from "../src/lib/signup-client.ts";

test("subscription sizes are read as the app sends them, and a size with no price is dropped", () => {
  const out = parseSubscriptions([
    { id: "starter", name: "Starter", priceUsd: 10, periodDays: 30, model: { weekUsd: 40, monthUsd: 170 }, storageGb: 2, fable: false, upgradeTo: "pro" },
    { id: "max", name: "Max", priceUsd: 120, periodDays: 30, model: { weekUsd: 500, monthUsd: 2125 }, fable: true, upgradeTo: null },
    { id: "pro", name: "Pro", priceUsd: null },
    "junk",
  ]);
  assert.deepEqual(out.map((p) => [p.id, p.price?.amount, p.price?.interval, p.fable]), [["starter", 1000, "30 days", false], ["max", 12000, "30 days", true]]);
  assert.equal(modelAllowance(out[0]), "$40 of model usage a week, $170 a month");
  assert.equal(modelAllowance(out[1]), "$500 of model usage a week, $2,125 a month");
  assert.equal(modelAllowance({ ...out[0], model: { weekUsd: null, monthUsd: null } }), "Model usage not limited");
  assert.equal(modelAllowance({ ...out[0], model: { weekUsd: null, monthUsd: 170 } }), "$170 of usage included every month");
  assert.deepEqual(out.map((p) => p.storageGb), [2, null]);
  assert.deepEqual(parseSubscriptions(undefined), []);
});

test("sign-up plans keep the catalogue's usage, Fable and storage, by plan id", () => {
  const cat = parseSubscriptions([
    { id: "pro", name: "Pro", priceUsd: 25, periodDays: 30, model: { weekUsd: null, monthUsd: 425 }, storageGb: 5, fable: false },
    { id: "max", name: "Max", priceUsd: 125, periodDays: 30, model: { weekUsd: null, monthUsd: 2125 }, storageGb: 25, fable: true },
  ]);
  const base = { price: { amount: 2500, currency: "usd", interval: "month" }, credits: null, vcpu: null, memoryGiB: null, priority: null };
  const out = withCatalogue([
    { id: "pro", name: "Pro", ...base, storageGb: null },
    { id: "max", name: "Max", ...base, storageGb: 30 },
    { id: "other", name: "Other", ...base, storageGb: null },
  ], cat);
  assert.deepEqual(out.map((p) => [p.id, p.model?.monthUsd ?? null, p.fable ?? null, p.storageGb]), [["pro", 425, false, 5], ["max", 2125, true, 30], ["other", null, null, null]]);
  assert.equal(out[0].price?.amount, 2500);
});

test("a subscription that sends no allowance is unknown, never \"not limited\"", () => {
  const cat = parseSubscriptions([{ id: "pro", name: "Pro", priceUsd: 25, periodDays: 30, storageGb: 5 }]);
  assert.equal(cat[0].model, undefined);
  const base = { price: { amount: 2500, currency: "usd", interval: "month" }, credits: null, vcpu: null, memoryGiB: null, priority: null, storageGb: null };
  const [p] = withCatalogue([{ id: "pro", name: "Pro", ...base }], cat);
  assert.equal(p.model, undefined);
  assert.equal(modelAllowance(p), null);
});

test("an allowance with a missing or wrong field is unknown; subscriptions are marked", () => {
  const cat = parseSubscriptions([
    { id: "a", name: "A", priceUsd: 1, model: {} },
    { id: "b", name: "B", priceUsd: 1, model: { weekUsd: null, monthUsd: "170" } },
    { id: "c", name: "C", priceUsd: 1, model: { weekUsd: null, monthUsd: null } },
  ]);
  assert.deepEqual(cat.map((p) => [p.id, p.model ?? null, p.kind]), [["a", null, "subscription"], ["b", null, "subscription"], ["c", { weekUsd: null, monthUsd: null }, "subscription"]]);
  const base = { price: null, credits: null, vcpu: null, memoryGiB: null, priority: null, storageGb: null };
  assert.equal(withCatalogue([{ id: "a", name: "A", ...base }], cat)[0].kind, "subscription");
});
