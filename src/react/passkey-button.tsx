// "Sign in with a passkey" (FOL-766, as cloudhost's PasskeySignInButton):
// one outline button, full width, a key before the words. It only draws;
// the app asks the browser's authenticator in `onClick` (WebAuthn needs the
// page's own script) and says what happened beside it.
"use client";

import type { ReactNode } from "react";
import { KeyRound, LoaderCircle } from "lucide-react";
import { cn } from "./cn";
import { buttonVariants } from "../recipes/button";

export function PasskeyButton({ label, onClick, busy = false, disabled = false, className }: { label: ReactNode; onClick: () => void; busy?: boolean; disabled?: boolean; className?: string }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled || busy} aria-busy={busy || undefined} className={cn(buttonVariants({ variant: "secondary", size: "md", block: true }), "gap-2", className)}>
      {busy ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : <KeyRound aria-hidden className="size-4" />}
      <span>{label}</span>
    </button>
  );
}
