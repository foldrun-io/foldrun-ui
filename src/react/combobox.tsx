"use client";

// Combobox: a text box that suggests — type anything, or pick one of the
// known values (a timezone, a model tier, a limit key). The kit's stand-in
// for <input list> + <datalist> (owner rule: no browser controls in the UI),
// on Radix Popover. ArrowDown opens and moves, Enter picks, Escape closes;
// the list follows what is typed. The value stays free text.
import * as React from "react";
import { Popover as P } from "radix-ui";
import { activeChoice, moveChoice, selectionOptions } from "./combobox-navigation";
import { cn } from "./cn";
import { Input } from "./input";

const anchorClasses = /(?:^|\s)(?:w-\S+|max-w-\S+|min-w-\S+|flex-1)(?=\s|$)/g;

type InputProps = Omit<React.ComponentProps<"input">, "onChange" | "value" | "list">;

export function Combobox({
  options,
  optionLabel,
  optionMatches,
  optionDisabled,
  openOnFocus,
  indicator,
  value,
  onChange,
  className,
  id,
  max,
  selection,
  ...props
}: InputProps & {
  /** The suggestions. */
  options: readonly string[];
  optionLabel?: (option: string) => React.ReactNode;
  optionMatches?: (option: string, query: string) => boolean;
  optionDisabled?: (option: string) => boolean;
  openOnFocus?: boolean;
  indicator?: React.ReactNode;
  value: string;
  /** Called as an input's would be: `e.target.value` is the new text. */
  onChange: (e: { target: { value: string } }) => void;
  /** With selection enabled, typing filters options and only picking one emits a value. */
  selection?: {
    label: (option: string) => React.ReactNode;
    display: (option: string) => string;
    closedLabel?: React.ReactNode;
    matches: (option: string, query: string) => boolean;
    empty?: string;
    create?: (query: string) => { value: string; label: React.ReactNode } | undefined;
    onOpen?: () => void;
  };
  /** Limit suggestions. Selection lists show all matches by default. */
  max?: number;
}) {
  const [open, setOpen] = React.useState(false);
  const [highlight, setActive] = React.useState<number | null | undefined>(0);
  const anchor = React.useRef<HTMLSpanElement>(null);
  const [query, setQuery] = React.useState<string | null>(null);
  const selectionMode = Boolean(selection);
  const { type, required, pattern, min, step, multiple, disabled } = props;
  React.useLayoutEffect(() => {
    if (!selectionMode || disabled) return;
    const input = anchor.current!.querySelector("input")!;
    // Let the browser validate the stored value and report any error on the focusable search box.
    const committed = document.createElement("input");
    committed.type = type ?? "text";
    committed.required = Boolean(required);
    committed.multiple = Boolean(multiple);
    if (pattern !== undefined) committed.pattern = pattern;
    if (min !== undefined) committed.min = String(min);
    if (step !== undefined) committed.step = String(step);
    committed.value = value;
    input.setCustomValidity(committed.validationMessage);
    return () => input.setCustomValidity("");
  }, [selectionMode, value, type, required, multiple, pattern, min, step, disabled]);
  React.useEffect(() => {
    if (!selectionMode) return;
    const form = anchor.current?.querySelector("input")?.form;
    if (!form) return;
    const reset = (event: Event) => queueMicrotask(() => {
      if (event.defaultPrevented) return;
      setOpen(false);
      setQuery(null);
      setActive(0);
    });
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, [selectionMode, props.form]);
  const auto = React.useId();
  const listId = `${id ?? auto}-list`;
  const needle = value.trim().toLowerCase();
  const matches = optionMatches ?? ((option: string, query: string) => option.toLowerCase().includes(query.toLowerCase()));
  const custom = open && query?.trim() ? selection?.create?.(query.trim()) : undefined;
  const shown = selection
    ? (open ? selectionOptions(options, query ?? "", selection.matches, max, custom?.value) : [])
    : (needle && !options.some((o) => o.toLowerCase() === needle) ? options.filter((o) => matches(o, needle)) : options).slice(0, max ?? 60);
  const enabled = shown.map((option, index) => optionDisabled?.(option) ? -1 : index).filter(index => index >= 0);
  const active = highlight === undefined ? undefined : activeChoice(enabled, highlight ?? shown.indexOf(value));
  const move = (offset: -1 | 1) => {
    setActive(active === undefined ? (offset === 1 ? 0 : Number.MAX_SAFE_INTEGER) : moveChoice(enabled, active, offset));
  };
  // Focus stays in the input, so the browser does not follow the highlighted
  // option: bring it into view as the arrows move it.
  React.useEffect(() => {
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, listId, open]);
  const changeOpen = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setQuery(null);
      setActive(0);
    }
  };
  const openSuggestions = () => {
    if (!open) {
      setActive(undefined);
      setOpen(true);
    }
  };
  const openSelection = () => {
    if (selection && !open) {
      selection.onOpen?.();
      setActive(null);
      setOpen(true);
    }
  };
  const pick = (v: string) => {
    if (optionDisabled?.(v)) return;
    onChange({ target: { value: v } });
    changeOpen(false);
  };
  const isOpen = !disabled && open && (Boolean(selection) || shown.length > 0);
  const closedLabel = !isOpen ? selection?.closedLabel : undefined;
  return (
    <P.Root open={isOpen} onOpenChange={changeOpen}>
      <P.Anchor asChild>
        <span ref={anchor} className={cn("relative block min-w-0", className?.match(anchorClasses)?.join(" "))}>
          <Input
            {...props}
            {...(selection && {
              type: "text", required: false, pattern: undefined, minLength: undefined, maxLength: undefined,
              "aria-required": props["aria-required"] ?? required,
            })}
            name={selection ? undefined : props.name}
            id={id}
            value={selection ? query ?? selection.display(value) : value}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={isOpen}
            aria-controls={isOpen ? listId : undefined}
            aria-activedescendant={isOpen && active !== undefined ? `${listId}-${active}` : undefined}
            autoComplete="off"
            style={closedLabel != null ? { ...props.style, color: "transparent" } : props.style}
            className={cn("w-full", closedLabel != null && "placeholder:text-transparent", indicator && "pe-8", className?.replace(anchorClasses, ""))}
            onChange={(e) => {
              if (selection) {
                if (!open) selection.onOpen?.();
                setQuery(e.target.value);
              } else onChange({ target: { value: e.target.value } });
              setActive(0);
              setOpen(true);
            }}
            onFocus={(e) => {
              props.onFocus?.(e);
              if (selection) {
                openSelection();
                e.target.select();
              } else if (openOnFocus) openSuggestions();
            }}
            onClick={(e) => {
              props.onClick?.(e);
              if (selection) openSelection();
              else if (openOnFocus) openSuggestions();
            }}
            onBlur={(e) => {
              props.onBlur?.(e);
              changeOpen(false);
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === "ArrowDown") {
                e.preventDefault();
                if (!isOpen && selection) openSelection();
                else if (!isOpen) {
                  setActive(0);
                  setOpen(true);
                }
                else move(1);
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                if (!isOpen && selection) {
                  openSelection();
                  setActive(Number.MAX_SAFE_INTEGER);
                } else if (!isOpen) {
                  setOpen(true);
                  setActive(Number.MAX_SAFE_INTEGER);
                } else move(-1);
              } else if (e.key === "Enter" && isOpen && (active !== undefined || selection)) {
                e.preventDefault();
                if (active !== undefined) pick(shown[active]);
              } else if (e.key === "Escape" && isOpen) {
                e.preventDefault();
                e.stopPropagation();
                changeOpen(false);
              } else props.onKeyDown?.(e);
            }}
          />
          {closedLabel != null && (
            <span aria-hidden className={cn(
              "pointer-events-none absolute inset-y-0 start-3 flex min-w-0 items-center text-sm",
              indicator ? "end-8" : "end-3",
              !value && "text-fg-subtle",
              className?.match(/(?:^| )text-\S+/g)?.join(" "),
            )}>
              <span className="truncate">{closedLabel}</span>
            </span>
          )}
          {indicator && <span className="pointer-events-none absolute inset-y-0 end-2 flex items-center" aria-hidden>{indicator}</span>}
          {selection && props.name && (
            <input type="hidden" name={props.name} value={value} form={props.form} disabled={props.disabled} />
          )}
        </span>
      </P.Anchor>
      <P.Portal>
        <P.Content
          align="start"
          sideOffset={4}
          onInteractOutside={(e) => {
            if (selection && e.target instanceof Node && anchor.current?.contains(e.target)) e.preventDefault();
          }}
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          className="z-[70] max-h-64 w-(--radix-popover-trigger-width) min-w-48 overflow-y-auto rounded-lg border border-line bg-surface p-1 text-sm text-fg shadow-menu"
        >
          <ul id={listId} role="listbox" aria-label={props["aria-label"]} aria-labelledby={props["aria-labelledby"]}>
            {shown.map((o, i) => (
              <li
                key={o}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                aria-disabled={optionDisabled?.(o) || undefined}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => { if (!optionDisabled?.(o)) setActive(i); }}
                onClick={() => pick(o)}
                className={cn("cursor-default truncate rounded-md px-2 py-1.5 font-mono text-[13px] text-fg-secondary", i === active && "bg-muted text-fg", optionDisabled?.(o) && "opacity-50")}
              >
                {custom?.value === o ? custom.label : selection ? selection.label(o) : optionLabel?.(o) ?? o}
              </li>
            ))}
          </ul>
          {selection?.empty && !shown.length && <p role="status" className="px-2 py-1.5 text-fg-muted">{selection.empty}</p>}
        </P.Content>
      </P.Portal>
    </P.Root>
  );
}
