// "Continue with GitHub / GitLab" on a sign-in page (after cloudhost's
// ProviderButton). Server-safe: a POST form to the app's own route, which
// starts the provider's sign-in; `fields` ride along as hidden inputs (mode,
// next). The marks are fixed markup the file owns.
import type { ReactNode } from "react";
import { cn } from "./cn";
import { buttonVariants } from "../recipes/button";

export type Provider = "github" | "gitlab";

function ProviderMark({ provider }: { provider: Provider }) {
  if (provider === "github") {
    return (
      <svg aria-hidden viewBox="0 0 16 16" className="size-4 fill-current">
        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
      </svg>
    );
  }
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-4 fill-current">
      <path d="m23.6 9.6-.03-.09L20.3.98a.85.85 0 0 0-1.62.06l-2.2 6.75H7.53L5.33 1.04a.85.85 0 0 0-1.62-.06L.43 9.5l-.03.09a6.06 6.06 0 0 0 2.01 7l.01.01.03.02 4.97 3.72 2.46 1.86 1.5 1.13a1.01 1.01 0 0 0 1.22 0l1.5-1.13 2.46-1.86 5-3.74.01-.01a6.06 6.06 0 0 0 2.03-7Z" />
    </svg>
  );
}

export function ProviderButton({
  provider,
  label,
  action,
  fields = {},
  className,
}: {
  provider: Provider;
  label: ReactNode;
  /** The app's own route that starts the provider's sign-in (POST). */
  action: string;
  /** Hidden fields sent with it (mode, next). */
  fields?: Record<string, string>;
  className?: string;
}) {
  return (
    <form method="post" action={action} className={cn("w-full", className)}>
      {Object.entries(fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <button type="submit" className={cn(buttonVariants({ variant: "secondary", size: "lg", block: true }), "gap-2")}>
        <ProviderMark provider={provider} />
        <span>{label}</span>
      </button>
    </form>
  );
}
