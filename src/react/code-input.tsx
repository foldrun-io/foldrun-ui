"use client";
// A one-time code in boxes (sign-in, a second step): one digit per box, in a
// fixed row of slots, so correcting one digit never moves the others. Typing
// into a filled box replaces its digit (the same digit again just moves on); Backspace clears the box (or the one
// before when empty) and Delete clears it; the arrows move; a paste or an
// autofill of several digits fills from that box on; the last digit hands
// the whole code to `onComplete`. Persian and Arabic digits are taken as 0-9. When the boxes come back from disabled
// (a check that failed), the first empty box takes focus again. Digits read
// left to right on a right-to-left page too (dir="ltr").
import * as React from "react";
import { cn } from "./cn";
import { inputBase } from "../recipes/input";
import { codeDigits } from "../recipes/code-digits";

const slotsOf = (value: string, length: number) => Array.from({ length }, (_, i) => (/\d/.test(value[i] ?? "") ? value[i]! : ""));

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
  /** The code so far. Only a complete code is all digits; an empty slot is a space. */
  value: string;
  onChange: (value: string) => void;
  /** Called once every box is filled, with the whole code. */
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
  const slots = slotsOf(value, length);
  const focus = (i: number) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  const emit = (next: string[], focusAt?: number) => {
    const joined = next.map((d) => d || " ").join("").replace(/ +$/, "");
    onChange(joined);
    if (focusAt !== undefined) focus(focusAt);
    if (next.every((d) => d)) onComplete?.(next.join(""));
  };

  const fill = (from: number, digits: string) => {
    const next = slots.slice();
    let i = from;
    for (const d of digits) { if (i >= length) break; next[i++] = d; }
    emit(next, i);
  };

  const onInput = (i: number, raw: string) => {
    const typed = codeDigits(raw);
    if (!typed) return;
    // A paste or an autofill of several digits fills from here on.
    if (typed.length > 2 || (typed.length === 2 && !slots[i])) return fill(i, typed);
    // One digit typed into a filled box: keep the new one, whichever side of
    // the old digit the caret was on.
    const d = typed.length === 2 ? (typed[0] === slots[i] ? typed[1]! : typed[0]!) : typed;
    const next = slots.slice();
    next[i] = d;
    emit(next, i + 1);
  };

  // The digit already in the box, typed again: React sees no change and never
  // calls onChange, so the caret stayed and the next digit overwrote this one.
  const onSame = (i: number, raw: string) => {
    if (!slots[i] || raw !== slots[i]) return;
    if (i < length - 1) focus(i + 1);
    else if (slots.every((d) => d)) onComplete?.(slots.join(""));
  };

  const onKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    const next = slots.slice();
    if (e.key === "Backspace") {
      e.preventDefault();
      if (next[i]) { next[i] = ""; emit(next, i); }
      else if (i > 0) { next[i - 1] = ""; emit(next, i - 1); }
    } else if (e.key === "Delete") {
      e.preventDefault();
      next[i] = "";
      emit(next, i);
    } else if (e.key === "ArrowLeft") { e.preventDefault(); focus(i - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); focus(i + 1); }
  };

  const onPaste = (i: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    const digits = codeDigits(e.clipboardData.getData("text"));
    if (!digits) return;
    e.preventDefault();
    fill(i, digits);
  };

  // Enabled again after a check (disabled → enabled): back to the first empty box.
  const wasDisabled = React.useRef(disabled);
  React.useEffect(() => {
    if (wasDisabled.current && !disabled) focus(Math.max(0, slots.findIndex((d) => !d)));
    wasDisabled.current = disabled;
  });

  return (
    <div role="group" aria-label={label} dir="ltr" className={cn("flex justify-between gap-2", className)}>
      {name && <input type="hidden" name={name} value={slots.join("")} />}
      {slots.map((d, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          value={d}
          onChange={(e) => onInput(i, e.target.value)}
          onInput={(e) => onSame(i, e.currentTarget.value)}
          onKeyDown={(e) => onKey(i, e)}
          onPaste={(e) => onPaste(i, e)}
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
