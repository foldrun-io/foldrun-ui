"use client";

// Combobox: a text box that suggests — type anything, or pick one of the
// known values (a timezone, a model tier, a limit key). The kit's stand-in
// for <input list> + <datalist> (owner rule: no browser controls in the UI),
// on Radix Popover. ArrowDown opens and moves, Enter picks, Escape closes;
// the list follows what is typed. The value stays free text.
import * as React from "react";
import { Popover as P } from "radix-ui";
import { cn } from "./cn";
import { Input } from "./input";

type InputProps = Omit<React.ComponentProps<"input">, "onChange" | "value" | "list">;

export function Combobox({
  options,
  value,
  onChange,
  className,
  id,
  max = 60,
  selection,
  ...props
}: InputProps & {
  /** The suggestions. */
  options: readonly string[];
  value: string;
  /** Called as an input's would be: `e.target.value` is the new text. */
  onChange: (e: { target: { value: string } }) => void;
  /** With selection enabled, typing filters options and only picking one emits a value. */
  selection?: {
    label: (option: string) => string;
    display: (option: string) => string;
    matches: (option: string, query: string) => boolean;
    empty: string;
    onOpen?: () => void;
  };
  /** How many suggestions to show at once. */
  max?: number;
}) {
  const [open, setOpen] = React.useState(false);
  const [highlight, setActive] = React.useState<number | null>(0);
  const anchor = React.useRef<HTMLSpanElement>(null);
  const [query, setQuery] = React.useState<string | null>(null);
  const selectionMode = Boolean(selection);
  const { type, required, pattern, min, step, multiple } = props;
  React.useLayoutEffect(() => {
    if (!selectionMode) return;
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
  }, [selectionMode, value, type, required, multiple, pattern, min, step]);
  const auto = React.useId();
  const listId = `${id ?? auto}-list`;
  const needle = value.trim().toLowerCase();
  const shown = selection
    ? (open ? options.filter((option) => selection.matches(option, query ?? "")).slice(0, max) : [])
    : (needle && !options.some((o) => o.toLowerCase() === needle) ? options.filter((o) => o.toLowerCase().includes(needle)) : options).slice(0, max);
  const active = highlight === null ? Math.max(0, shown.indexOf(value)) : Math.min(highlight, Math.max(0, shown.length - 1));
  // Focus stays in the input, so the browser does not follow the highlighted
  // option: bring it into view as the arrows move it.
  React.useEffect(() => {
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, listId]);
  const changeOpen = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setQuery(null);
      setActive(0);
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
    onChange({ target: { value: v } });
    changeOpen(false);
  };
  const isOpen = open && (Boolean(selection) || shown.length > 0);
  return (
    <P.Root open={isOpen} onOpenChange={changeOpen}>
      <P.Anchor asChild>
        <span ref={anchor} className={cn("relative block min-w-0", className?.match(/\b(w-|max-w-|flex-1|min-w-)\S+/g)?.join(" "))}>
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
            aria-activedescendant={isOpen && shown.length ? `${listId}-${active}` : undefined}
            autoComplete="off"
            className={cn("w-full", className?.replace(/\b(w-|max-w-|flex-1|min-w-)\S+/g, ""))}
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
              }
            }}
            onClick={(e) => {
              props.onClick?.(e);
              openSelection();
            }}
            onBlur={(e) => {
              props.onBlur?.(e);
              changeOpen(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                if (!isOpen && selection) openSelection();
                else if (!isOpen) setOpen(true);
                else setActive(Math.max(0, Math.min(shown.length - 1, active + 1)));
              } else if (e.key === "ArrowUp" && isOpen) {
                e.preventDefault();
                setActive(Math.max(0, active - 1));
              } else if (e.key === "Enter" && isOpen) {
                e.preventDefault();
                if (shown[active] !== undefined) pick(shown[active]);
              } else if (e.key === "Escape" && isOpen) {
                e.preventDefault();
                changeOpen(false);
              } else props.onKeyDown?.(e);
            }}
          />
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
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(o)}
                className={cn("cursor-default truncate rounded-md px-2 py-1.5 font-mono text-[13px] text-fg-secondary", i === active && "bg-muted text-fg")}
              >
                {selection ? selection.label(o) : o}
              </li>
            ))}
          </ul>
          {selection && !shown.length && <p role="status" className="px-2 py-1.5 text-fg-muted">{selection.empty}</p>}
        </P.Content>
      </P.Portal>
    </P.Root>
  );
}
