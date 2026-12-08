// A typed money amount, in any brand's digits, reduced to the one shape a
// top-up field promises: ASCII digits and at most one dot.
//
// Framework-neutral (the React AmountPicker and any site form read it), and
// unit-tested, because it guards a payment value. Persian (۰–۹) and
// Arabic-Indic (٠–٩) digits map to ASCII so the Iranian brand can type `۲۵`;
// an Arabic decimal mark (٫) becomes a dot; a second dot and every other
// character (a comma, a letter, a thousands mark) are dropped — never folded
// into the number, so the field never silently means other than it shows.

export function normalizeAmount(raw: string): string {
  let out = "";
  let seenDot = false;
  for (const ch of raw) {
    const code = ch.codePointAt(0)!;
    if (ch >= "0" && ch <= "9") out += ch;
    else if (code >= 0x06f0 && code <= 0x06f9) out += String(code - 0x06f0); // Persian
    else if (code >= 0x0660 && code <= 0x0669) out += String(code - 0x0660); // Arabic-Indic
    else if ((ch === "." || code === 0x066b) && !seenDot) {
      out += ".";
      seenDot = true;
    }
  }
  return out;
}
