// Types for <CaseLedger> (kept in a .ts file so pages can import them).
export type LedgerCell =
  | string
  | { tags: string[] }
  | { from: string; to: string }
  | { text: string; meta?: string };

export interface LedgerColumn {
  key: string;
  label: string;
  /** column width on PC (e.g. "9.5rem"); omitted = takes the remaining width */
  width?: string;
  /** column width at ≤1100px (fixed table layout); falls back to `width` */
  padWidth?: string;
  /** strong = key value, primary = secondary value, muted = supporting value, meta = small side note (e.g. year) */
  tone?: "strong" | "primary" | "muted" | "meta";
  align?: "end";
  nowrap?: boolean;
  /** phone: order inside the stacked record, and whether the cell takes a full line */
  phoneOrder?: number;
  phoneFull?: boolean;
}
