"use client";

import type { ComponentProps } from "react";
import { Combobox } from "./combobox";
import { cn } from "./cn";

/** The structural shape of a core editor completion. */
export type CompletionItem = { label: string; insert?: string; hint?: string };

export function CompletingInput({
  source, value, className, unknownLabel, known, ...props
}: Omit<ComponentProps<typeof Combobox>, "options" | "selection" | "value"> & {
  source: readonly CompletionItem[] | ((query: string) => readonly CompletionItem[]);
  value: string;
  unknownLabel?: string;
  known?: boolean;
}) {
  const items = typeof source === "function" ? source(value) : source;
  const byValue = new Map(items.map(item => [item.insert ?? item.label, item]));
  const unknown = Boolean(value && !(known ?? byValue.has(value)));
  return (
    <div className="min-w-0">
      <Combobox
        {...props}
        aria-invalid={props["aria-invalid"] || unknown || undefined}
        openOnFocus
        options={[...byValue.keys()]}
        value={value}
        className={cn(className, unknown && "border-warning")}
        optionMatches={(option, query) => typeof source === "function" || [option, byValue.get(option)?.label].some(text => text?.toLowerCase().includes(query))}
        optionLabel={option => {
          const item = byValue.get(option);
          return <>{item?.label}{item?.hint && <span className="ms-2 text-xs text-fg-muted">{item.hint}</span>}</>;
        }}
      />
      {unknown && unknownLabel && <p className="mt-1 text-xs text-warning">{unknownLabel}</p>}
    </div>
  );
}
