"use client";

import { useMemo, type AriaAttributes } from "react";
import { Combobox } from "./combobox";
import { knownZone, matchZone, offsetLabel, zones } from "./timezone-model";

export { zones, offsetLabel, matchZone } from "./timezone-model";

interface TimezonePickerProps extends AriaAttributes {
  value: string;
  onChange: (zone: string) => void;
  suggested?: string;
  labels: {
    search: string;
    noMatches: string;
    suggested: string;
    /** An optional choice to restore automatic detection or inheritance. */
    automatic?: string;
  };
  locale?: string;
  name?: string;
  form?: string;
  disabled?: boolean;
  required?: boolean;
  id?: string;
  className?: string;
}

export function TimezonePicker({ value, onChange, suggested, labels, locale, ...input }: TimezonePickerProps) {
  const options = useMemo(() => {
    const ids = new Set<string>();
    if (labels.automatic) ids.add("");
    if (suggested && knownZone(suggested)) ids.add(suggested);
    if (value && knownZone(value)) ids.add(value);
    for (const zone of zones()) ids.add(zone);
    return [...ids];
  }, [value, suggested, labels.automatic]);
  // Cache labels for this opening. Closing and refocusing refreshes them across DST changes.
  const offsets = useMemo(() => new Map<string, string>(), [locale]);
  function offset(zone: string) {
    let label = offsets.get(zone);
    if (!label) {
      label = offsetLabel(zone, undefined, locale);
      offsets.set(zone, label);
    }
    return label;
  }
  return (
    <Combobox {...input} max={60} options={options} value={value} onChange={(e) => onChange(e.target.value)}
      placeholder={labels.search}
      selection={{
        onOpen: () => offsets.clear(),
        display: (zone) => zone || labels.automatic || "",
        label: (zone) => zone ? [zone, offset(zone), zone === suggested && labels.suggested].filter(Boolean).join(" · ") : labels.automatic!,
        matches: (zone, query) => zone ? matchZone(zone, query, /^(utc|gmt)[+-]/i.test(query.trim()) ? offset(zone) : undefined)
          : (labels.automatic ?? "").toLowerCase().includes(query.trim().toLowerCase()),
        empty: labels.noMatches,
      }}
    />
  );
}
