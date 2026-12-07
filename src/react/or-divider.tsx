// "or" between two ways in (a sign-in page: the providers, the code, a
// passkey). Server-safe: a line, the word, a line.
import type { ReactNode } from "react";
import { cn } from "./cn";

export function OrDivider({ label, className }: { label: ReactNode; className?: string }) {
  return (
    <div role="separator" aria-orientation="horizontal" className={cn("flex items-center gap-3 text-xs text-fg-muted", className)}>
      <span aria-hidden className="h-px flex-1 bg-line" />
      <span>{label}</span>
      <span aria-hidden className="h-px flex-1 bg-line" />
    </div>
  );
}
