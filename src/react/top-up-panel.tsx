"use client";

// Add credit without leaving the page — the body of the top-up popover (and
// of the phone sheet; the app wraps it in Popover or Dialog).
//
// Presentational layout shell: the app passes the balance, the plan credit
// left and the runway (already formatted for the brand), drops an AmountPicker
// as children, and wires Pay. A failed or cancelled payment is shown here as a
// line with the Pay button relabelled "Try again" by the app — never a bare
// error, never a page change. The footer slot carries the app's own link to
// the full Billing page.

import * as React from "react";
import { cn } from "./cn";
import { Button } from "./button";

export function TopUpPanel({
  title,
  balance,
  planCredit,
  runway,
  children,
  onPay,
  payLabel,
  payDisabled,
  busy,
  error,
  notice,
  footer,
  className,
}: {
  title?: React.ReactNode;
  /** The balance, already formatted (big figure). */
  balance: React.ReactNode;
  /** Plan credit left this period, worded; omitted when there is none. */
  planCredit?: React.ReactNode;
  /** How long it lasts at the current rate, worded; omitted when unknown. */
  runway?: React.ReactNode;
  /** The amount picker. */
  children?: React.ReactNode;
  onPay?: () => void;
  payLabel: React.ReactNode;
  payDisabled?: boolean;
  busy?: boolean;
  /** A failed/cancelled payment, worded; shown in the danger tone. */
  error?: React.ReactNode;
  /** A success note (new balance landed), worded; shown in the success tone. */
  notice?: React.ReactNode;
  /** The app's own link to the full Billing page. */
  footer?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("w-72 p-4", className)}>
      {title != null && title !== "" && <p className="text-xs font-medium text-fg-muted">{title}</p>}
      <p className="mt-0.5 text-2xl font-semibold tabular-nums text-fg">{balance}</p>
      {planCredit != null && planCredit !== "" && <p className="mt-1 text-xs text-fg-muted">{planCredit}</p>}
      {runway != null && runway !== "" && <p className="text-xs text-fg-subtle">{runway}</p>}

      {children != null && <div className="mt-3">{children}</div>}

      {onPay && (
        <Button variant="primary" className="mt-3 w-full justify-center" disabled={busy || payDisabled} onClick={onPay}>
          {payLabel}
        </Button>
      )}
      {/* Always mounted, so a payment result that lands after Pay is
          announced to a screen reader rather than appearing silently. */}
      <div aria-live="polite" role="status">
        {error != null && error !== "" && <p className="mt-2 text-xs text-danger">{error}</p>}
        {notice != null && notice !== "" && <p className="mt-2 text-xs text-success">{notice}</p>}
      </div>
      {footer != null && footer !== "" && <div className="mt-3 text-xs text-fg-muted">{footer}</div>}
    </div>
  );
}
