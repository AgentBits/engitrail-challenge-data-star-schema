// The source database and small helpers. You don't need to change this file.
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

export type Row = Record<string, string | number | null>;

/**
 * A fresh in-memory copy of the shop's tables (data/source.sql). SQLite only enforces foreign
 * keys when the connection turns them on, so this does it for every connection it opens.
 */
export function openSource(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  db.exec(readFileSync(new URL("../data/source.sql", import.meta.url), "utf8"));
  return db;
}

/** Runs one SQL statement and returns its rows as plain objects. */
export function runSql(db: DatabaseSync, sql: string, ...params: (string | number)[]): Row[] {
  return db
    .prepare(sql)
    .all(...params)
    .map((row) => ({ ...row }) as Row);
}

/** The SQL with its comments removed and trimmed: "" means nothing has been written yet. */
export function sqlCode(sql: string): string {
  return sql
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/--.*$/gm, "")
    .trim();
}

/** Creates the warehouse tables from sql/warehouse.sql (it must be safe to run again). */
export function createWarehouse(db: DatabaseSync): void {
  const sql = readFileSync(new URL("../sql/warehouse.sql", import.meta.url), "utf8");
  if (sqlCode(sql) === "") throw new Error("sql/warehouse.sql isn't written yet");
  db.exec(sql);
}
