"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "./button";
import { cn } from "./cn";
import { Combobox } from "./combobox";

export function MultiSelect({
  id, name, value, options, onChange, label, placeholder, disabled, allowCustom,
  removeLabel, optionLabel, chipLabel, addLabel, max,
}: {
  id?: string;
  name?: string;
  value: readonly string[];
  options: readonly string[];
  onChange: (values: string[]) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  allowCustom?: boolean;
  removeLabel: (value: string) => string;
  optionLabel?: (value: string) => ReactNode;
  chipLabel?: (value: string) => ReactNode;
  addLabel?: (value: string) => ReactNode;
  max?: number;
}) {
  const selected = [...new Set(value)];
  const root = useRef<HTMLDivElement>(null);
  const addedAtLimit = useRef<string | null>(null);
  const pendingFocus = useRef<{ value: string; index: number } | null>(null);
  const available = [...new Set(options)].filter(option => option && !selected.includes(option));
  const full = max !== undefined && selected.length >= max;
  const add = (option: string) => {
    if (!option || full || selected.includes(option)) return;
    if (selected.length + 1 === max && document.activeElement === root.current?.querySelector('[role="combobox"]')) {
      addedAtLimit.current = option;
    }
    onChange([...selected, option]);
  };
  useLayoutEffect(() => {
    const added = addedAtLimit.current;
    const index = added === null ? -1 : [...new Set(value)].indexOf(added);
    if (full && index >= 0) {
      addedAtLimit.current = null;
      if (!disabled) root.current?.querySelectorAll<HTMLButtonElement>("[data-remove-choice]")[index]?.focus();
    }
  }, [disabled, full, value]);
  useLayoutEffect(() => {
    const pending = pendingFocus.current;
    if (!pending || value.includes(pending.value)) return;
    pendingFocus.current = null;
    const buttons = root.current?.querySelectorAll<HTMLButtonElement>("[data-remove-choice]");
    const next = buttons?.[Math.min(pending.index, buttons.length - 1)]
      ?? root.current?.querySelector<HTMLInputElement>('[role="combobox"]');
    next?.focus();
  }, [value]);
  return (
    <div ref={root} className="min-w-0 space-y-2">
      {selected.length > 0 && (
        <ul className="flex flex-wrap gap-1">
          {selected.map((option, index) => (
            <li key={option} className={cn("inline-flex max-w-full items-center gap-1 rounded-md bg-muted ps-2 text-sm", !options.includes(option) && !allowCustom && "text-warning")}>
              <span className="min-w-0 truncate">{chipLabel?.(option) ?? option}</span>
              <Button
                type="button" variant="ghost" size="icon-sm" disabled={disabled}
                data-remove-choice="" aria-label={removeLabel(option)}
                onClick={event => {
                  if (document.activeElement === event.currentTarget) pendingFocus.current = { value: option, index };
                  onChange(selected.filter(item => item !== option));
                }}
              >
                <X aria-hidden className="size-3" />
              </Button>
              {name && <input type="hidden" name={name} value={option} disabled={disabled} />}
            </li>
          ))}
        </ul>
      )}
      <Combobox
        id={id}
        aria-label={label}
        value=""
        options={available}
        onChange={event => add(event.target.value)}
        placeholder={placeholder}
        disabled={disabled || full}
        selection={{
          display: () => "",
          label: option => optionLabel?.(option) ?? option,
          matches: (option, query) => option.toLowerCase().includes(query.trim().toLowerCase()),
          create: allowCustom ? query => {
            const exact = [...selected, ...available].some(option => option.toLowerCase() === query.toLowerCase());
            return exact ? undefined : { value: query, label: addLabel?.(query) ?? `Add “${query}”` };
          } : undefined,
        }}
      />
    </div>
  );
}
