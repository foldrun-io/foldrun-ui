// The way in (moved from the dashboard, 12 Nov 2026, so the operator console
// draws the same one): one centred card with the mark and a name, a title
// and a line, the form, and a quiet line under the card. Server-safe —
// every sign-in page (the dashboard's sign in, sign up, an invite, a reset,
// the CLI's and an AI app's approval; the console's sign-in) draws it.
import type { ReactNode } from "react";
import { cn } from "./cn";
import { FoldrunMark } from "./mark";

/** The mark and a name, on the way in: the same FoldrunMark the sidebar
 *  draws — a person who signs in should see what they are signing in to.
 *  A site with a brand of its own (cloudagent.ir) passes its own `mark`. */
export function Brand({ name = "foldrun", mark, className }: { name?: ReactNode; mark?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex h-6 items-center gap-2", className)}>
      {mark ?? <FoldrunMark size={24} on="surface" />}
      <span className="text-sm font-semibold text-fg">{name}</span>
    </div>
  );
}

export function AuthCard({
  title,
  hint,
  children,
  footer,
  wide = false,
  center = false,
  name,
  mark,
  below,
}: {
  title?: ReactNode;
  hint?: ReactNode;
  children?: ReactNode;
  /** Under the card: "New here? Create an account". */
  footer?: ReactNode;
  /** Under the card, centred, in one row: the theme and language switches
   *  (as cloudhost's sign-in). */
  below?: ReactNode;
  /** An approval page with more to read (an AI app's request). */
  wide?: boolean;
  /** A message with no form: centred text. */
  center?: boolean;
  /** The name beside the mark ("foldrun" unless said). */
  name?: ReactNode;
  /** The mark drawn before the name (FoldrunMark unless said). */
  mark?: ReactNode;
}) {
  // Measured on cloudhost's sign-in (FOL-765, 8 Dec 2026): a 384 px card on
  // the page's own colour, 1 px line, 8 px corners, no shadow, 20 px inside;
  // the mark and name, the title 16 px under it, the hint 16 px under that,
  // the form 20 px under the hint; the switches 12 px under the card.
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-3 bg-surface px-4 py-10">
      <div className={cn("w-full overflow-hidden rounded-lg border border-line bg-surface text-sm text-fg", wide ? "max-w-md" : "max-w-sm")}>
        <div className={cn("space-y-4 px-5 pt-5", center && "text-center")}>
          <Brand name={name} mark={mark} className={center ? "justify-center" : undefined} />
          {title && <h1 className="text-xl font-semibold leading-8 text-fg">{title}</h1>}
          {hint && <div className="text-sm leading-6 text-fg-muted">{hint}</div>}
        </div>
        {children ? <div className="px-5 pb-5 pt-5">{children}</div> : <div className="pb-5" />}
      </div>
      {footer && <div className="text-center text-sm text-fg-muted">{footer}</div>}
      {below && <div className="flex items-center justify-center gap-1">{below}</div>}
    </main>
  );
}
