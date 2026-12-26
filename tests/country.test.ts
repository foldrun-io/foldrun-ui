import test from "node:test";
import assert from "node:assert/strict";
import { DIAL_CODES, countries, dialCode, flagOf, countryName, matchCountry, toE164 } from "../src/react/country-model.ts";

test("every country has a non-empty numeric dial code, and the list is unique", () => {
  const list = countries();
  assert.equal(list.length, new Set(list).size);
  assert.ok(list.length > 200, `only ${list.length} countries`);
  for (const iso of list) {
    assert.match(iso, /^[A-Z]{2}$/, iso);
    assert.match(DIAL_CODES[iso]!, /^\d{1,4}$/, iso);
  }
  assert.equal(dialCode("ir"), "98");
  assert.equal(dialCode("US"), "1");
  assert.equal(dialCode("ZZ"), undefined);
});

test("flags are the two ISO letters as regional-indicator emoji", () => {
  assert.equal(flagOf("IR"), "🇮🇷");
  assert.equal(flagOf("us"), "🇺🇸");
  assert.equal(flagOf("GB"), "🇬🇧");
  assert.equal(flagOf("x"), "");
  assert.equal(flagOf("123"), "");
});

test("names come from the runtime and localize", () => {
  assert.equal(countryName("IR", "en"), "Iran");
  assert.equal(countryName("US", "en"), "United States");
  // Persian region name for Iran.
  assert.equal(countryName("IR", "fa"), "ایران");
  // A well-formed code the runtime has no name for echoes the code.
  assert.equal(countryName("ZX"), "ZX");
});

test("search matches localized name, English name, ISO code and dial code", () => {
  assert.ok(matchCountry("IR", "iran"));
  assert.ok(matchCountry("IR", "ایران", "fa"));
  assert.ok(matchCountry("IR", "iran", "fa")); // English name still works on a Persian page
  assert.ok(matchCountry("IR", "ir"));
  assert.ok(matchCountry("IR", "+98"));
  assert.ok(matchCountry("IR", "98"));
  assert.ok(matchCountry("IR", "0098"));
  assert.ok(matchCountry("US", "united"));
  assert.ok(matchCountry("US", "+1"));
  assert.equal(matchCountry("IR", "united states"), false);
  assert.equal(matchCountry("IR", "+1"), false);
  // An empty query is the whole list.
  assert.ok(matchCountry("DE", ""));
});

test("toE164 combines the dial code and strips trunk zeros and punctuation", () => {
  assert.equal(toE164("IR", "0912 345 6789"), "+989123456789");
  assert.equal(toE164("IR", "912-345-6789"), "+989123456789");
  assert.equal(toE164("US", "(415) 555 0101"), "+14155550101");
  assert.equal(toE164("GB", "07911 123456"), "+447911123456");
  // A number already in international form ignores the chosen country, with a
  // "+" or a "00" prefix.
  assert.equal(toE164("US", "+98 912 000 0000"), "+989120000000");
  assert.equal(toE164("US", "0061 412 345 678"), "+61412345678");
  // Persian and Arabic-Indic digits fold to ASCII (a CloudAgent user on a
  // Persian page), including a Persian-digit trunk zero.
  assert.equal(toE164("IR", "۰۹۱۲۱۲۳۴۵۶۷"), "+989121234567");
  assert.equal(toE164("IR", "٠٩١٢١٢٣٤٥٦٧"), "+989121234567");
  // Empty stays empty.
  assert.equal(toE164("IR", ""), "");
  assert.equal(toE164("IR", "  "), "");
});
