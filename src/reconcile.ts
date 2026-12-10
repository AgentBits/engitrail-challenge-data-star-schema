// Checks that the fact table adds up to exactly what the source says.
import type { DatabaseSync } from "node:sqlite";

export type Measure = "lines" | "quantity" | "gross_cents" | "discount_cents" | "net_cents";
export type Check = { measure: Measure; source: number; fact: number };
export type Reconciliation = {
  /** True when every check's source and fact are equal. */
  ok: boolean;
  /** One check per measure, in this order: lines, quantity, gross_cents, discount_cents, net_cents. */
  checks: Check[];
};

/** Compares the totals in order_lines with the totals in fact_order_line. */
export function reconcile(db: DatabaseSync): Reconciliation {
  throw new Error("reconcile isn't built yet");
}
