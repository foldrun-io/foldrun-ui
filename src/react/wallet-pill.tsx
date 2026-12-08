"use client";

// The wallet balance, in the chrome, on every page.
//
// Prepaid credit products keep the figure on screen because running out stops
// the product: the number is the one fact about money that should never need
// a click to find. Presentational only — the app passes the already-formatted
// balance and runway (credits on foldrun, Toman on cloudagent.ir), the tone,
// and what a click does (it is the trigger of the top-up panel). No fetch, no
// i18n, no currency rule lives here, so every brand draws the same pill.
//
// forwardRef + prop spread so it works as a Radix PopoverTrigger `asChild`.

import * as React from "react";
import { cn } from "./cn";

export type WalletTone = "ok" | "low" | "critical";

const toneClass: Record<WalletTone, string> = {
  ok: "border-line bg-surface text-fg-secondary hover:bg-sunken",
  low: "border-warning-line bg-warning-soft text-warning hover:border-warning",
  critical: "border-danger-line bg-danger-soft text-danger hover:border-danger",
};

const dotClass: Record<WalletTone, string> = {
  ok: "bg-success",
  low: "bg-warning",
  critical: "bg-danger",
};

export type WalletPillProps = React.ComponentProps<"button"> & {
  /** The balance, already formatted (e.g. "48,200 credits" or "۴۸٬۲۰۰"). */
  balance: React.ReactNode;
  /** How long it lasts, already worded (e.g. "9 days left"); omitted when unknown. */
  runway?: React.ReactNode;
  tone?: WalletTone;
};

export const WalletPill = React.forwardRef<HTMLButtonElement, WalletPillProps>(function WalletPill(
  { balance, runway, tone = "ok", className, type, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type ?? "button"}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium tabular-nums transition-colors",
        toneClass[tone],
        className,
      )}
      {...props}
    >
      <span aria-hidden className={cn("h-1.5 w-1.5 rounded-full", dotClass[tone])} />
      <span>{balance}</span>
      {runway != null && runway !== "" && <span className="opacity-70">· {runway}</span>}
    </button>
  );
});
