// Builds the star schema from the source tables. The README has every rule.
import type { DatabaseSync } from "node:sqlite";
import { createWarehouse } from "./db.ts";

export type BuildReport = {
  /** Members added to each dimension in this build (the unknown rows don't count). */
  customersAdded: number;
  productsAdded: number;
  datesAdded: number;
  /** Rows in fact_order_line after the build. */
  factRows: number;
};

/**
 * Creates the warehouse tables if they aren't there, adds the unknown rows, brings each
 * dimension up to date (keeping every key it already gave out), then rebuilds fact_order_line.
 */
export function buildWarehouse(db: DatabaseSync): BuildReport {
  // Hint: createWarehouse(db) first. Do the rest in one transaction, dimensions before the fact
  // table, so the fact table's foreign keys always find their dimension rows.
  throw new Error("buildWarehouse isn't built yet");
}
