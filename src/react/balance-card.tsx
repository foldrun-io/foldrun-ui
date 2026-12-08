"use client";

// The wallet, on the home page: the balance, what is left on the plan, how
// long it lasts, and a Top up action (the app drops in the same panel trigger
// the pill uses). Presentational — every figure arrives already formatted for
// the brand, and the tone tints the dot the same way the pill does.

import * as React from "react";
import { cn } from "./cn";
import type { WalletTone } from "./wallet-pill";

const dotClass: Record<WalletTone, string> = {
  ok: "bg-success",
  low: "bg-warning",
  critical: "bg-danger",
};

export function BalanceCard({
  title,
  balance,
  planCredit,
  runway,
  tone = "ok",
  action,
  className,
}: {
  title?: React.ReactNode;
  /** The balance, already formatted (big figure). */
  balance: React.ReactNode;
  planCredit?: React.ReactNode;
  runway?: React.ReactNode;
  tone?: WalletTone;
  /** The Top up control (a button or the panel's trigger). */
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-xl border border-line bg-surface p-4", className)}>
      <div className="flex items-center gap-1.5">
        <span aria-hidden className={cn("h-1.5 w-1.5 rounded-full", dotClass[tone])} />
        <p className="text-xs font-medium text-fg-muted">{title}</p>
      </div>
      <p className="mt-1 text-2xl font-semibold tabular-nums text-fg">{balance}</p>
      {planCredit != null && planCredit !== "" && <p className="mt-1 text-xs text-fg-muted">{planCredit}</p>}
      {runway != null && runway !== "" && <p className="text-xs text-fg-subtle">{runway}</p>}
      {action != null && action !== "" && <div className="mt-3">{action}</div>}
    </div>
  );
}
