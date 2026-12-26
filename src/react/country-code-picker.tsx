"use client";

// A searchable country-code selector (owner, 26 Dec 2026): a narrow box that
// shows the chosen country's flag and dial code (🇮🇷 +98) and, when focused,
// filters the whole country list by name or code as you type. The kit's
// stand-in for a native <select> beside a phone field; built on Combobox like
// TimezonePicker, so arrows open and move, Enter picks, Escape closes, and the
// value is always one real ISO code. Pair it with a plain tel Input and
// combine with toE164(iso, number) before sending.

import { useMemo, type AriaAttributes } from "react";
import { Combobox } from "./combobox";
import { countries, countryName, dialCode, flagOf, matchCountry } from "./country-model";

export { countries, countryName, dialCode, flagOf, matchCountry, toE164, DIAL_CODES } from "./country-model";

interface CountryCodePickerProps extends AriaAttributes {
  /** The chosen country as an ISO 3166-1 alpha-2 code (e.g. "IR"), or "". */
  value: string;
  onChange: (iso: string) => void;
  labels: {
    /** Placeholder for the search box. */
    search: string;
    /** Shown when a query matches nothing. */
    noMatches: string;
  };
  locale?: string;
  name?: string;
  form?: string;
  disabled?: boolean;
  required?: boolean;
  id?: string;
  className?: string;
}

export function CountryCodePicker({ value, onChange, labels, locale = "en", ...input }: CountryCodePickerProps) {
  const iso = value ? value.toUpperCase() : "";
  // The chosen country first, then every country by its name in this locale.
  const options = useMemo(() => {
    const ids: string[] = [];
    const seen = new Set<string>();
    const add = (c: string) => {
      const up = c.toUpperCase();
      if (!seen.has(up) && dialCode(up)) {
        seen.add(up);
        ids.push(up);
      }
    };
    if (iso) add(iso);
    for (const c of [...countries()].sort((a, b) => countryName(a, locale).localeCompare(countryName(b, locale), locale))) add(c);
    return ids;
  }, [iso, locale]);
  return (
    <Combobox
      {...input}
      options={options}
      value={iso}
      onChange={(e) => onChange(e.target.value)}
      placeholder={labels.search}
      selection={{
        display: (c) => (c ? `${flagOf(c)} +${dialCode(c)}` : ""),
        label: (c) => (c ? `${flagOf(c)} ${countryName(c, locale)} +${dialCode(c)}` : ""),
        matches: (c, query) => matchCountry(c, query, locale),
        empty: labels.noMatches,
      }}
    />
  );
}
