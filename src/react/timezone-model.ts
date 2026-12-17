// Intl supplies the IDs and the offset in effect at the requested instant.
export function zones(): string[] {
  return [...new Set(["UTC", ...Intl.supportedValuesOf("timeZone")])];
}

export function offsetLabel(zone: string, at = new Date(), locale = "en"): string {
  const parts = new Intl.DateTimeFormat("en", { timeZone: zone, timeZoneName: "longOffset" }).formatToParts(at);
  const offset = parts.find((p) => p.type === "timeZoneName")!.value.slice(3) || "+00:00";
  if (locale === "en") return "UTC" + offset;
  const digits = new Intl.NumberFormat(locale, { useGrouping: false });
  return "UTC" + offset.replace(/\d/g, (digit) => digits.format(Number(digit)));
}

function normalize(text: string): string {
  return text.trim().toLowerCase().replace(/_/g, " ");
}

function asciiOffset(text: string): string {
  return text.toLowerCase().replace(/\p{Decimal_Number}/gu, (digit) => {
    if (digit <= "9") return digit;
    // Unicode encodes decimal digits in consecutive sets of ten, starting at zero.
    const code = digit.codePointAt(0)!;
    let first = code;
    while (/\p{Decimal_Number}/u.test(String.fromCodePoint(first - 1))) first--;
    return String((code - first) % 10);
  });
}

export function matchZone(zone: string, query: string, offset?: string): boolean {
  const search = normalize(query);
  if (/^(utc|gmt)[+-]/.test(search)) {
    const padded = asciiOffset(search).replace(/^gmt/, "utc").replace(/([+-])(\d)(?=:|$)/, "$10$2");
    return asciiOffset(offset ?? offsetLabel(zone)).startsWith(padded);
  }
  if (normalize(zone).includes(search)) return true;
  const alias = resolveAlias(query.trim());
  return alias !== undefined && alias === resolveAlias(zone);
}

// Intl also knows IANA links omitted from supportedValuesOf, e.g. Iran and US/Eastern.
const aliasCache = new Map<string, string | undefined>();
function resolveAlias(text: string): string | undefined {
  if (!text || /^[+-]/.test(text)) return undefined;
  if (!aliasCache.has(text)) {
    let id: string | undefined;
    try {
      id = new Intl.DateTimeFormat("en", { timeZone: text }).resolvedOptions().timeZone;
    } catch { /* An incomplete search is usually not a timezone. */ }
    if (aliasCache.size >= 1024) aliasCache.clear();
    aliasCache.set(text, id);
  }
  return aliasCache.get(text);
}

export function knownZone(text: string): boolean {
  return resolveAlias(text) !== undefined;
}
