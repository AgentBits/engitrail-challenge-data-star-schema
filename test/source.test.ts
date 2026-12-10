import { expect, it } from "vitest";
import { openSource, runSql, sqlCode } from "../src/db";

it("loads the shop's four source tables", () => {
  const db = openSource();
  expect(runSql(db, "SELECT COUNT(*) AS n FROM customers")).toEqual([{ n: 6 }]);
  expect(runSql(db, "SELECT COUNT(*) AS n FROM products")).toEqual([{ n: 5 }]);
  expect(runSql(db, "SELECT COUNT(*) AS n FROM orders")).toEqual([{ n: 9 }]);
  expect(runSql(db, "SELECT COUNT(*) AS n FROM order_lines")).toEqual([{ n: 14 }]);
});

it("has the gaps the README describes", () => {
  const db = openSource();
  const one = (sql: string) => runSql(db, sql)[0].n;
  expect(one("SELECT COUNT(*) AS n FROM orders WHERE customer_id IS NULL")).toBe(1);
  expect(
    one(
      "SELECT COUNT(*) AS n FROM orders WHERE customer_id NOT IN (SELECT customer_id FROM customers)",
    ),
  ).toBe(1);
  expect(
    one(
      "SELECT COUNT(*) AS n FROM order_lines WHERE product_id NOT IN (SELECT product_id FROM products)",
    ),
  ).toBe(2);
  expect(one("SELECT COUNT(*) AS n FROM orders WHERE ordered_at IS NULL")).toBe(1);
});

it("turns foreign keys on and spots an unwritten SQL file", () => {
  expect(runSql(openSource(), "PRAGMA foreign_keys")).toEqual([{ foreign_keys: 1 }]);
  expect(sqlCode("-- later\n")).toBe("");
});
