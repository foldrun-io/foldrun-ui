// In the browser: what the app says about sign-up and its plans, asked
// once per page. GET <app>/api/signup →
//   { free: boolean, paid: boolean, plans: CatalogPlan[] }
// (amounts in minor units; any number may be null; plans may be empty).
//
// One fetch, one place. Components register what they fill from the answer
// (whenSignup); the sign-up buttons are switched last (applyCtas), so a plan
// card's button filled from the catalogue is switched too. An unreachable
// endpoint or a malformed answer is `null`: components show their fallback,
// buttons stay as rendered ("Get started" → the app's sign-up page, which
// tells the truth itself).

export interface CatalogPlan {
  id: string;
  name: string;
  price: { amount: number | null; currency: string | null; interval: string | null } | null;
  credits: number | null;
  storageGb: number | null;
  vcpu: number | null;
  memoryGiB: number | null;
  priority: boolean | null;
  /** A size of the one subscription (27 Nov 2026): its model allowance in
   *  USD at list prices, a week and its 30-day period (null: not limited). */
  model?: { weekUsd: number | null; monthUsd: number | null };
  /** Fable models are inside the allowance. */
  fable?: boolean;
  /** "subscription": a size of the one subscription (no seat promise). */
  kind?: "subscription";
}
export interface Signup { free: boolean; paid: boolean; plans: CatalogPlan[] }

// GET <app>/api/pricing (BaseLayout's pricingApi): the public catalogue —
// every plan the app sells, at the price it charges, whatever the sign-up
// switches say. /api/signup lists plans only while paid sign-up is in
// effect; the catalogue is how a pricing page shows them the rest of the
// time. Its plan → the same CatalogPlan: the fee in USD minor units, the
// fast lane as the high-priority one.
function parseCatalogue(j: unknown): CatalogPlan[] {
  if (!j || typeof j !== "object") return [];
  // The one subscription's sizes (27 Nov 2026), when the app lists any: the
  // old platform plans are no longer sold, and `plans` is empty.
  const subs = parseSubscriptions((j as Record<string, unknown>).subscriptions);
  if (subs.length) return subs;
  const plans = (j as Record<string, unknown>).plans;
  if (!Array.isArray(plans)) return [];
  const out: CatalogPlan[] = [];
  for (const p of plans) {
    if (!p || typeof p !== "object") continue;
    const q = p as Record<string, unknown>;
    const id = str(q.id), name = str(q.name);
    if (!id || !name) continue;
    const fee = num(q.feeUsd);
    const at = q.computeAtOnce && typeof q.computeAtOnce === "object" ? (q.computeAtOnce as Record<string, unknown>) : null;
    out.push({
      id, name,
      price: fee === null ? null : { amount: Math.round(fee * 100), currency: "usd", interval: "month" },
      credits: num(q.creditsPerMonth), storageGb: num(q.storageGb), vcpu: num(at?.vcpu), memoryGiB: num(at?.memGiB),
      priority: q.lane === "fast" ? true : q.lane === "normal" ? false : null,
    });
  }
  return out;
}

/** The catalogue's `subscriptions`: `{ id, name, priceUsd, periodDays,
 *  model: { weekUsd, monthUsd }, storageGb, fable }`, each figure the operator's. */
export function parseSubscriptions(v: unknown): CatalogPlan[] {
  if (!Array.isArray(v)) return [];
  const out: CatalogPlan[] = [];
  for (const p of v) {
    if (!p || typeof p !== "object") continue;
    const q = p as Record<string, unknown>;
    const id = str(q.id), name = str(q.name), fee = num(q.priceUsd);
    if (!id || !name || fee === null) continue;
    const days = num(q.periodDays);
    // No allowance sent is not "not limited": leave it unknown.
    const raw = q.model && typeof q.model === "object" ? (q.model as Record<string, unknown>) : null;
    // A limit is a number, or null for "not limited" said outright; a field
    // missing or of another type leaves the whole allowance unknown.
    const lim = (v: unknown) => v === null || (typeof v === "number" && Number.isFinite(v));
    const m = raw && lim(raw.weekUsd) && lim(raw.monthUsd) ? raw : null;
    out.push({
      id, name,
      price: { amount: Math.round(fee * 100), currency: "usd", interval: days === null || days === 30 ? "30 days" : `${days} days` },
      credits: null, storageGb: num(q.storageGb), vcpu: null, memoryGiB: null, priority: null,
      ...(m ? { model: { weekUsd: num(m.weekUsd), monthUsd: num(m.monthUsd) } } : {}),
      fable: q.fable === true,
      kind: "subscription",
    });
  }
  return out;
}

const meta = (name: string) => document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)?.content;
export const signupUrl = () => meta("foldrun-signup-url") ?? "";

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const str = (v: unknown) => (typeof v === "string" && v ? v : null);

function parse(j: unknown): Signup | null {
  if (!j || typeof j !== "object") return null;
  const o = j as Record<string, unknown>;
  if (typeof o.free !== "boolean" || typeof o.paid !== "boolean") return null;
  const plans = Array.isArray(o.plans) ? o.plans : [];
  const out: CatalogPlan[] = [];
  for (const p of plans) {
    if (!p || typeof p !== "object") continue;
    const q = p as Record<string, unknown>;
    const id = str(q.id), name = str(q.name);
    if (!id || !name) continue;
    const pr = q.price && typeof q.price === "object" ? (q.price as Record<string, unknown>) : null;
    out.push({
      id, name,
      price: pr ? { amount: num(pr.amount), currency: str(pr.currency), interval: str(pr.interval) } : null,
      credits: num(q.credits), storageGb: num(q.storageGb), vcpu: num(q.vcpu), memoryGiB: num(q.memoryGiB),
      priority: typeof q.priority === "boolean" ? q.priority : null,
    });
  }
  return { free: o.free, paid: o.paid, plans: out };
}

let started = false;
let done = false;
let answer: Signup | null = null;
const fillers: ((s: Signup | null) => void)[] = [];

/** The sign-up buttons (Button.astro marks them data-signup). */
export function applyCtas(s: Signup | null) {
  if (!s) return;
  const base = signupUrl();
  // Where the plans are (BaseLayout's pricingUrl; the docs point at the
  // marketing site's). On that very page, the plans section itself.
  const pricing = new URL(meta("foldrun-pricing-url") ?? "/pricing/", location.href);
  const plans = pricing.origin === location.origin && location.pathname.startsWith(pricing.pathname) ? "#plans" : pricing.href;
  for (const b of document.querySelectorAll<HTMLAnchorElement>("a[data-signup]")) {
    const kind = b.dataset.signup ?? "";
    if (kind === "primary") {
      if (s.free) continue;
      if (s.paid) { b.textContent = "Choose a plan"; b.href = plans; }
      else { b.textContent = "Request access"; b.href = base; }
    } else if (kind === "free" && !s.free) {
      // the Free plan's own card: closed means asking, whatever paid does
      b.textContent = "Request access";
      b.href = base;
    } else if (kind.startsWith("plan:") && !s.paid) {
      b.textContent = "Request access";
      b.href = base;
    }
  }
}

/** What components fill from: the sign-up answer, its plans from the
 *  catalogue when the switches list none. The buttons follow the switches
 *  alone (applyCtas), so a plan shown from the catalogue while paid sign-up
 *  is off still says "Request access". */
let filled: Signup | null = null;

/** The sign-up answer's plans, with what only the catalogue knows filled in
 *  by plan id: a subscription size's monthly usage and Fable, and storage
 *  when sign-up gave none. Without this, opening paid sign-up would empty
 *  the cards' usage line and the comparison's usage and Fable rows. */
export function withCatalogue(plans: CatalogPlan[], catalogue: CatalogPlan[]): CatalogPlan[] {
  const byId = new Map(catalogue.map((c) => [c.id, c]));
  return plans.map((p) => {
    const c = byId.get(p.id);
    if (!c) return p;
    return {
      ...p,
      storageGb: p.storageGb ?? c.storageGb,
      ...(p.model === undefined && c.model !== undefined ? { model: c.model } : {}),
      ...(p.fable === undefined && c.fable !== undefined ? { fable: c.fable } : {}),
      ...(p.kind === undefined && c.kind !== undefined ? { kind: c.kind } : {}),
    };
  });
}

function settle(s: Signup | null, catalogue: CatalogPlan[]) {
  answer = s;
  filled = s && s.plans.length ? { ...s, plans: withCatalogue(s.plans, catalogue) } : catalogue.length ? { free: s?.free ?? false, paid: s?.paid ?? false, plans: catalogue } : s;
  done = true;
  for (const f of fillers) { try { f(filled); } catch { /* one component's mistake is not another's */ } }
  applyCtas(s);
}

const ask = (url: string | undefined): Promise<unknown> => {
  if (!url) return Promise.resolve(null);
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 6000);
  return fetch(url, { signal: ctl.signal, credentials: "omit" })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null)
    .finally(() => clearTimeout(timer));
};

/** Ask (once). Safe to call from every component that needs the answer. */
export function startSignup() {
  if (started) return;
  started = true;
  const api = meta("foldrun-signup-api");
  const catalogue = meta("foldrun-pricing-api");
  if (!api && !catalogue) { settle(null, []); return; }
  // The browser's own cache: /api/signup answers `max-age=60` and
  // /api/pricing five minutes, so a visitor reading five pages asks once.
  Promise.all([ask(api), ask(catalogue)]).then(([j, c]) => settle(parse(j), parseCatalogue(c)));
}

/** Run `fn` with the answer (null when there is none), then switch buttons. */
export function whenSignup(fn: (s: Signup | null) => void) {
  if (done) { fn(filled); applyCtas(answer); return; }
  fillers.push(fn);
  startSignup();
}

// ---- formatting, so every component writes a number the same way ----

const nf = new Intl.NumberFormat("en-US");

export function money(price: CatalogPlan["price"]): string | null {
  if (!price || price.amount === null || !price.currency) return null;
  try {
    const currency = price.currency.toUpperCase();
    const digits = new Intl.NumberFormat("en-US", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;
    const value = price.amount / 10 ** digits;
    return new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: Number.isInteger(value) ? 0 : digits, maximumFractionDigits: digits }).format(value);
  } catch {
    return null;
  }
}
export const per = (price: CatalogPlan["price"]) => (price?.interval ? `per ${price.interval}` : "");
export const credits = (n: number | null) => (n === null ? null : `${nf.format(n)} credits`);
export const storage = (gb: number | null) => (gb === null ? null : gb >= 1000 && gb % 1000 === 0 ? `${gb / 1000} TB` : `${nf.format(gb)} GB`);
export const pool = (p: CatalogPlan) => (p.vcpu === null || p.memoryGiB === null ? null : `${p.vcpu} vCPU · ${p.memoryGiB} GiB`);
export const isFree = (p: CatalogPlan) => p.price?.amount === 0;

/** A model allowance as a sentence: "$100 of model usage a week, $425 a month". */
export function modelAllowance(p: CatalogPlan): string | null {
  if (!p.model) return null;
  const d = (n: number) => `$${nf.format(n)}`;
  const { weekUsd: w, monthUsd: m } = p.model;
  if (w === null && m === null) return "Model usage not limited";
  // No weekly limit (6 Dec 2026): the period's figure alone, which pays for
  // models, tools and the runs' compute alike, at list prices.
  if (w === null && m !== null) return `${d(m)} of usage included every month`;
  return [w !== null ? `${d(w)} of model usage a week` : null, m !== null ? `${d(m)} a month` : null].filter(Boolean).join(", ");
}
export const usdWhole = (n: number | null) => (n === null ? null : `$${nf.format(n)}`);
