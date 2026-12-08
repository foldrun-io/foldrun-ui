"use client";

// Pick a top-up amount: a grid of quick amounts, or type your own.
//
// Presentational only. The app supplies the options (already formatted, with
// the credits each buys and an optional sub-line like "about a month"), the
// chosen value, the custom string and the range hint — in whatever currency
// the brand bills in. The custom field keeps only digits and a dot; the app
// decides what is a valid amount (min/max) and whether Pay is enabled.
//
// One selected look (filled), one keyboard model: every quick amount is a
// real button with aria-pressed, Tab reaches them and the custom field in
// order, and the custom field carries its own accessible name.

import * as React from "react";
import { cn } from "./cn";
import { Input } from "./input";
import { normalizeAmount } from "../recipes/amount";

export interface AmountOption {
  /** The amount in the billing currency's major unit (dollars). */
  usd: number;
  /** The amount, already formatted for the button (e.g. "$25"). */
  label: React.ReactNode;
  /** A small line under it (e.g. "2,500 credits · about a month"); optional. */
  sub?: React.ReactNode;
}

export function AmountPicker({
  options,
  value,
  onValue,
  custom,
  onCustom,
  customLabel,
  customPlaceholder,
  rangeHint,
  orLabel,
  currencySymbol = "$",
}: {
  options: AmountOption[];
  value: number;
  onValue: (usd: number) => void;
  /** The typed amount, digits and one dot; "" when a quick amount is chosen. */
  custom: string;
  onCustom: (value: string) => void;
  /** Accessible name for the custom field (required: it has no visible label). */
  customLabel: string;
  customPlaceholder?: string;
  /** e.g. "from $5" or "$5 – $1,000"; optional. */
  rangeHint?: React.ReactNode;
  /** The word between the grid and the custom field, e.g. "or". */
  orLabel?: React.ReactNode;
  currencySymbol?: string;
}) {
  const customActive = custom.trim() !== "";
  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        {options.map((o) => {
          const on = !customActive && value === o.usd;
          return (
            <button
              key={o.usd}
              type="button"
              aria-pressed={on}
              onClick={() => onValue(o.usd)}
              className={cn(
                "rounded-lg border px-3 py-2 text-start transition-colors",
                on ? "border-ink bg-ink text-on-ink" : "border-line bg-surface text-fg hover:border-fg-subtle",
              )}
            >
              <span className="block text-base font-semibold tabular-nums">{o.label}</span>
              {o.sub != null && o.sub !== "" && (
                <span className={cn("block text-[11px]", on ? "text-on-ink opacity-70" : "text-fg-muted")}>{o.sub}</span>
              )}
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex items-center gap-2">
        {orLabel != null && orLabel !== "" && <span className="text-sm text-fg-muted">{orLabel}</span>}
        <div className="relative">
          <span aria-hidden className="pointer-events-none absolute inset-y-0 start-2 flex items-center text-sm text-fg-subtle">
            {currencySymbol}
          </span>
          <Input
            inputMode="decimal"
            aria-label={customLabel}
            value={custom}
            onChange={(e) => onCustom(normalizeAmount(e.target.value))}
            placeholder={customPlaceholder}
            className="w-28 ps-5 pe-2 tabular-nums"
          />
        </div>
        {rangeHint != null && rangeHint !== "" && <span className="text-xs text-fg-subtle">{rangeHint}</span>}
      </div>
    </div>
  );
}
