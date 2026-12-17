import test from "node:test";
import assert from "node:assert/strict";
import { zones, offsetLabel, matchZone } from "../src/react/timezone-model.ts";

test("offers UTC and every zone the runtime enumerates once", () => {
  assert.deepEqual(new Set(zones()), new Set(["UTC", ...Intl.supportedValuesOf("timeZone")]));
  assert.equal(zones().length, new Set(zones()).size);
});

test("offsets follow daylight saving, fractional hours and the display locale", () => {
  const january = new Date("2026-01-01T12:00Z");
  const july = new Date("2026-07-01T12:00Z");
  assert.equal(offsetLabel("UTC", july), "UTC+00:00");
  assert.equal(offsetLabel("Australia/Sydney", january), "UTC+11:00");
  assert.equal(offsetLabel("Australia/Sydney", july), "UTC+10:00");
  assert.equal(offsetLabel("Asia/Tehran", july, "fa"), "UTC+۰۳:۳۰");
  assert.equal(offsetLabel("America/St_Johns", january), "UTC-03:30");
});

test("search matches IDs, cities, regions, aliases and offsets", () => {
  for (const query of ["tehran", "ASIA", "Asia/Tehran", "Iran", "utc+3:30", "UTC+۰۳:۳۰"]) {
    assert.ok(matchZone("Asia/Tehran", query, "UTC+03:30"), query);
  }
  assert.ok(matchZone("America/New_York", "new york"));
  assert.ok(matchZone("America/New_York", "US/Eastern"));
  assert.ok(matchZone("Australia/Sydney", "sydney"));
  assert.equal(matchZone("UTC", "Mars"), false);
});

test("offset search accepts ASCII and localized digits independently of the display locale", () => {
  for (const locale of ["ar-u-nu-arab", "bn", "en-u-nu-mathbold"]) {
    const offset = offsetLabel("Asia/Tehran", new Date("2026-01-01T12:00Z"), locale);
    for (const query of ["gmt+3:30", "UTC+۰۳:۳۰", offset]) {
      assert.ok(matchZone("Asia/Tehran", query, offset), locale + " " + query);
    }
    assert.equal(matchZone("Asia/Tehran", "UTC-03:30", offset), false);
  }
});

test("alias lookup preserves underscores while city searches accept spaces", () => {
  assert.ok(matchZone("America/Indiana/Knox", "  America/Knox_IN  "));
  assert.equal(matchZone("America/New_York", "America/Knox_IN"), false);
  assert.ok(matchZone("America/New_York", "new york"));
});

test("signed GMT queries use the offset even when a zone name contains the query", () => {
  assert.equal(matchZone("Etc/GMT+3", "gmt+3"), false);
  assert.equal(matchZone("Etc/GMT-3", "gmt+3"), true);
  assert.equal(matchZone("Etc/GMT+3", "Etc/GMT+3"), true);
});
