// Pager: one control turns every list's pages — "1–25 of 80" and two
// chevrons. Server-safe (no state, no hooks), in two modes:
//
//   links     `base` (+ `tenantParam`): for a list the server pages. The page
//             is ?page= in the URL, so it survives a refresh and can be sent;
//             everything already in `base` is kept, so a filtered list pages
//             within its filter.
//   callback  `onPage`: for a client component that owns its rows (search,
//             upload, delete). Use it from a client component only.
//
// The arithmetic is components/paging.ts; `usePaged` (kit/list.tsx) keeps a
// client page that clamps when the list shrinks under it.
import Link from "./link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "./cn";
import { Tooltip } from "./tooltip";

/** The pager's words, for a page in another language. `{from}`, `{to}`,
 *  `{total}`, `{page}` and `{pages}` are filled in, as numbers written for
 *  `locale` (fa-IR gives Persian digits). Each one left out keeps English. */
export type PagerText = {
  range?: string;
  total?: string;
  page?: string;
  previous?: string;
  next?: string;
  locale?: string;
};

const fill = (template: string, values: Record<string, number>, locale?: string) => {
  const num = new Intl.NumberFormat(locale ?? "en", { useGrouping: false });
  return template.replace(/\{(\w+)\}/g, (all, k: string) => (k in values ? num.format(values[k]) : all));
};

const STEP = "flex size-8 items-center justify-center rounded-md border border-line bg-surface text-fg transition-colors";

export function Pager({
  page,
  pages,
  total,
  pageSize,
  base,
  tenantParam = "",
  onPage,
  labels,
  text,
  className,
}: {
  /** 1-based. */
  page: number;
  pages: number;
  /** How many rows in all; with `pageSize`, the line reads "11–20 of 34". */
  total?: number;
  pageSize?: number;
  /** Links mode: the page's path, with or without a query. */
  base?: string;
  /** `&tenant=x` or empty — appended after the page param. */
  tenantParam?: string;
  /** Callback mode. */
  onPage?: (page: number) => void;
  /** The two steps' names — a chronological list reads Newer / Older. */
  labels?: [string, string];
  /** The line and the steps' names in the page's language. */
  text?: PagerText;
  className?: string;
}) {
  const names: [string, string] = labels ?? [text?.previous ?? "Previous page", text?.next ?? "Next page"];
  const t = (template: string, values: Record<string, number>) => fill(template, values, text?.locale);
  if (total === 0 || (pages <= 1 && total === undefined)) return null;
  // Replaces a page= already in `base`, never adds a second one (a reader
  // takes the first, so the list would never move).
  const at = (n: number) => {
    const [path, query = ""] = (base ?? "").split("?", 2);
    const q = new URLSearchParams(query);
    q.delete("page");
    const rest = q.toString();
    return `${path}?${rest ? `${rest}&` : ""}page=${n}${tenantParam}`;
  };
  // A handler made here, not an inline arrow: this file is server-safe, and
  // callback mode is only ever drawn from a client component.
  const go = (n: number) => () => onPage?.(n);
  const step = (n: number, label: string, enabled: boolean, Icon: typeof ChevronLeft) => {
    if (!enabled)
      return (
        <span aria-hidden className={cn(STEP, "opacity-40")}>
          <Icon className="size-4" />
        </span>
      );
    return (
      <Tooltip label={label}>
        {onPage ? (
          <button type="button" aria-label={label} onClick={go(n)} className={cn(STEP, "hover:bg-sunken")}>
            <Icon className="size-4" />
          </button>
        ) : (
          <Link href={at(n)} aria-label={label} className={cn(STEP, "hover:bg-sunken")}>
            <Icon className="size-4" />
          </Link>
        )}
      </Tooltip>
    );
  };
  const line =
    total !== undefined && pageSize
      ? t(text?.range ?? "{from}–{to} of {total}", { from: (page - 1) * pageSize + 1, to: Math.min(total, page * pageSize), total })
      : total !== undefined && pages <= 1
        ? t(text?.total ?? "{total} total", { total })
        : t(text?.page ?? "Page {page} of {pages}", { page, pages }) + (total !== undefined ? ` · ${t(text?.total ?? "{total} total", { total })}` : "");
  return (
    <div className={cn("flex items-center justify-between gap-3 pt-3 text-sm text-fg-muted", className)}>
      <span className="tabular-nums">{line}</span>
      {pages > 1 && (
        <span className="flex items-center gap-1">
          {step(page - 1, names[0], page > 1, ChevronLeft)}
          {step(page + 1, names[1], page < pages, ChevronRight)}
        </span>
      )}
    </div>
  );
}
