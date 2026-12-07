"use client";
// A one-time code in boxes (sign-in, a second step): one digit per box,
// typing moves on, Backspace goes back, the arrows move, a paste fills every
// box, and the last digit hands the whole code to `onComplete`. Digits read
// left to right on a right-to-left page too (dir="ltr"). The boxes are the
// kit's input look; the group is named by `label` for a screen reader.
import * as React from "react";
import { cn } from "./cn";
import { inputBase } from "../recipes/input";

export function CodeInput({
  value,
  onChange,
  onComplete,
  length = 6,
  label,
  autoFocus,
  disabled,
  name,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  /** Called once the last box is filled, with the whole code. */
  onComplete?: (value: string) => void;
  length?: number;
  /** What the code is, for a screen reader ("Code from your email"). */
  label: string;
  autoFocus?: boolean;
  disabled?: boolean;
  /** Sent with a form as one value. */
  name?: string;
  className?: string;
}) {
  const refs = React.useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");

  const set = (next: string, focus?: number) => {
    const clean = next.replace(/\D/g, "").slice(0, length);
    onChange(clean);
    if (focus !== undefined) refs.current[Math.max(0, Math.min(length - 1, focus))]?.focus();
    if (clean.length === length) onComplete?.(clean);
  };

  const onInput = (i: number, raw: string) => {
    const typed = raw.replace(/\D/g, "");
    if (!typed) return;
    // A paste or an autofill into one box carries the whole code.
    if (typed.length > 1) return set(value.slice(0, i) + typed, i + typed.length);
    const arr = digits.slice();
    arr[i] = typed;
    set(arr.join("").slice(0, length), i + 1);
  };

  const onKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const arr = digits.slice();
      if (arr[i]) { arr[i] = ""; set(arr.join(""), i); }
      else if (i > 0) { arr[i - 1] = ""; set(arr.join(""), i - 1); }
    } else if (e.key === "ArrowLeft") { e.preventDefault(); refs.current[i - 1]?.focus(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); refs.current[i + 1]?.focus(); }
  };

  return (
    <div role="group" aria-label={label} dir="ltr" className={cn("flex justify-between gap-2", className)}>
      {name && <input type="hidden" name={name} value={value} />}
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          value={d}
          onChange={(e) => onInput(i, e.target.value)}
          onKeyDown={(e) => onKey(i, e)}
          onFocus={(e) => e.target.select()}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          pattern="[0-9]*"
          maxLength={length}
          aria-label={`${label} ${i + 1}/${length}`}
          autoFocus={autoFocus && i === 0}
          disabled={disabled}
          className={cn(inputBase, "h-11 w-full min-w-0 px-0 text-center font-mono text-lg tabular-nums")}
        />
      ))}
    </div>
  );
}
