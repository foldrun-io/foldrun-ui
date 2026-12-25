// The digits of a typed or pasted one-time code as 0-9: Persian (۰–۹) and Arabic (٠–٩) ones too, everything else dropped.
export const codeDigits = (raw: string) =>
  raw.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[^0-9]/g, "");
