// Country calling codes for the phone-number picker (owner, 26 Dec 2026: a
// searchable country-code selector in the kit). Country NAMES and FLAGS come
// from the runtime — Intl.DisplayNames localizes the name (Persian on
// cloudagent.ir), and the flag is the two ISO letters as regional-indicator
// emoji — so the only table here is the dial codes, which Intl does not carry.
//
// Keys are ISO 3166-1 alpha-2; values are the E.164 country calling code with
// no "+". Several countries share a code (+1 is US, CA and the Caribbean; +7
// is RU and KZ): each is its own entry, and E.164 only needs the dial code of
// the one that was picked.

export const DIAL_CODES: Readonly<Record<string, string>> = {
  AF: "93", AL: "355", DZ: "213", AS: "1", AD: "376", AO: "244", AI: "1", AG: "1",
  AR: "54", AM: "374", AW: "297", AU: "61", AT: "43", AZ: "994", BS: "1", BH: "973",
  BD: "880", BB: "1", BY: "375", BE: "32", BZ: "501", BJ: "229", BM: "1", BT: "975",
  BO: "591", BA: "387", BW: "267", BR: "55", IO: "246", VG: "1", BN: "673", BG: "359",
  BF: "226", BI: "257", KH: "855", CM: "237", CA: "1", CV: "238", KY: "1", CF: "236",
  TD: "235", CL: "56", CN: "86", CO: "57", KM: "269", CG: "242", CD: "243", CK: "682",
  CR: "506", CI: "225", HR: "385", CU: "53", CW: "599", CY: "357", CZ: "420", DK: "45",
  DJ: "253", DM: "1", DO: "1", EC: "593", EG: "20", SV: "503", GQ: "240", ER: "291",
  EE: "372", SZ: "268", ET: "251", FK: "500", FO: "298", FJ: "679", FI: "358", FR: "33",
  GF: "594", PF: "689", GA: "241", GM: "220", GE: "995", DE: "49", GH: "233", GI: "350",
  GR: "30", GL: "299", GD: "1", GP: "590", GU: "1", GT: "502", GG: "44", GN: "224",
  GW: "245", GY: "592", HT: "509", HN: "504", HK: "852", HU: "36", IS: "354", IN: "91",
  ID: "62", IR: "98", IQ: "964", IE: "353", IM: "44", IL: "972", IT: "39", JM: "1",
  JP: "81", JE: "44", JO: "962", KZ: "7", KE: "254", KI: "686", XK: "383", KW: "965",
  KG: "996", LA: "856", LV: "371", LB: "961", LS: "266", LR: "231", LY: "218", LI: "423",
  LT: "370", LU: "352", MO: "853", MG: "261", MW: "265", MY: "60", MV: "960", ML: "223",
  MT: "356", MH: "692", MQ: "596", MR: "222", MU: "230", YT: "262", MX: "52", FM: "691",
  MD: "373", MC: "377", MN: "976", ME: "382", MS: "1", MA: "212", MZ: "258", MM: "95",
  NA: "264", NR: "674", NP: "977", NL: "31", NC: "687", NZ: "64", NI: "505", NE: "227",
  NG: "234", NU: "683", NF: "672", KP: "850", MK: "389", MP: "1", NO: "47", OM: "968",
  PK: "92", PW: "680", PS: "970", PA: "507", PG: "675", PY: "595", PE: "51", PH: "63",
  PL: "48", PT: "351", PR: "1", QA: "974", RE: "262", RO: "40", RU: "7", RW: "250",
  BL: "590", SH: "290", KN: "1", LC: "1", MF: "590", PM: "508", VC: "1", WS: "685",
  SM: "378", ST: "239", SA: "966", SN: "221", RS: "381", SC: "248", SL: "232", SG: "65",
  SX: "1", SK: "421", SI: "386", SB: "677", SO: "252", ZA: "27", KR: "82", SS: "211",
  ES: "34", LK: "94", SD: "249", SR: "597", SE: "46", CH: "41", SY: "963", TW: "886",
  TJ: "992", TZ: "255", TH: "66", TL: "670", TG: "228", TK: "690", TO: "676", TT: "1",
  TN: "216", TR: "90", TM: "993", TC: "1", TV: "688", UG: "256", UA: "380", AE: "971",
  GB: "44", US: "1", UY: "598", UZ: "998", VU: "678", VA: "39", VE: "58", VN: "84",
  WF: "681", YE: "967", ZM: "260", ZW: "263",
};

/** Every ISO code the picker offers. */
export function countries(): string[] {
  return Object.keys(DIAL_CODES);
}

/** The E.164 calling code (no "+") for an ISO code, or undefined. */
export function dialCode(iso: string): string | undefined {
  return DIAL_CODES[iso.toUpperCase()];
}

/** The flag emoji for the two ISO letters (regional-indicator symbols). "" for
 *  anything that is not two A–Z letters, so a stray value never throws. */
export function flagOf(iso: string): string {
  const c = iso.toUpperCase();
  if (!/^[A-Z]{2}$/.test(c)) return "";
  return String.fromCodePoint(...[...c].map((ch) => 0x1f1e6 + ch.charCodeAt(0) - 65));
}

const nameCache = new Map<string, Intl.DisplayNames>();
function regionNames(locale: string): Intl.DisplayNames {
  let dn = nameCache.get(locale);
  if (!dn) {
    try {
      dn = new Intl.DisplayNames([locale], { type: "region" });
    } catch {
      dn = new Intl.DisplayNames(["en"], { type: "region" });
    }
    nameCache.set(locale, dn);
  }
  return dn;
}

/** The country's name in the given locale (English by default), or the ISO code
 *  if the runtime has no name for it. */
export function countryName(iso: string, locale = "en"): string {
  const c = iso.toUpperCase();
  try {
    return regionNames(locale).of(c) ?? c;
  } catch {
    return c;
  }
}

const onlyDigits = (s: string) => foldDigits(s).replace(/\D/g, "");

/** Fold any Unicode decimal digit (Persian ۰–۹, Arabic ٠–٩, …) to ASCII, so a
 *  number typed on a Persian page reads the same as one typed in ASCII. */
function foldDigits(s: string): string {
  return s.replace(/\p{Nd}/gu, (d) => {
    const code = d.codePointAt(0)!;
    // Unicode encodes decimal digits in consecutive runs of ten from zero.
    let first = code;
    while (/\p{Nd}/u.test(String.fromCodePoint(first - 1))) first--;
    return String((code - first) % 10);
  });
}

/** Does the country match a free-text query? Matches the localized name, the
 *  English name, the ISO code, and the dial code typed as "+98", "98" or
 *  "0098". An empty query matches everything (the full list). */
export function matchCountry(iso: string, query: string, locale = "en"): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const c = iso.toUpperCase();
  const dial = DIAL_CODES[c] ?? "";
  if (countryName(c, locale).toLowerCase().includes(q)) return true;
  if (locale !== "en" && countryName(c, "en").toLowerCase().includes(q)) return true;
  if (c.toLowerCase().startsWith(q)) return true;
  // A number (with or without a leading + or 00) is read as a dial-code search.
  if (/^(\+|00)?\d+$/.test(q.replace(/\s/g, ""))) {
    const digits = onlyDigits(q).replace(/^0+/, "");
    if (digits && dial.startsWith(digits)) return true;
  }
  return false;
}

/** Combine a chosen country with a locally typed number into E.164 (`+<dial><number>`).
 *  Strips spaces and punctuation and a single national trunk "0"; if the number
 *  already starts with "+" it is treated as a full international number and the
 *  country is ignored. Returns "" for an empty number. */
export function toE164(iso: string, national: string): string {
  const folded = foldDigits(national.trim());
  // Already international — a leading "+" or "00" means the number carries its
  // own country code, so the picked country is ignored (as normalisePhone does).
  if (folded.startsWith("+") || folded.startsWith("00")) {
    const digits = folded.replace(/\D/g, "");
    const intl = folded.startsWith("00") ? digits.slice(2) : digits;
    return intl ? `+${intl}` : "";
  }
  const dial = DIAL_CODES[iso.toUpperCase()];
  const n = folded.replace(/\D/g, "").replace(/^0+/, "");
  if (!n) return "";
  return dial ? `+${dial}${n}` : `+${n}`;
}
