import { expect, it } from "vitest";
import { buildWarehouse } from "../../../src/build";
import { openSource, runSql } from "../../../src/db";
import { reconcile } from "../../../src/reconcile";

it("builds one fact row per order line, with unknown keys for missing references", () => {
  const db = openSource();
  buildWarehouse(db);
  expect(
    runSql(
      db,
      `SELECT order_id, line_no, customer_key, product_key, date_key, net_cents
       FROM fact_order_line WHERE order_id IN (103, 104, 105) ORDER BY order_id, line_no`,
    ),
  ).toEqual([
    {
      order_id: 103,
      line_no: 1,
      customer_key: 0,
      product_key: 2,
      date_key: 20261201,
      net_cents: 4500,
    },
    {
      order_id: 104,
      line_no: 1,
      customer_key: 0,
      product_key: 0,
      date_key: 20261201,
      net_cents: 5000,
    },
    {
      order_id: 104,
      line_no: 2,
      customer_key: 0,
      product_key: 1,
      date_key: 20261201,
      net_cents: 1000,
    },
    { order_id: 105, line_no: 1, customer_key: 5, product_key: 3, date_key: 0, net_cents: 4599 },
  ]);
});

it("gives customers surrogate keys in customer_id order, after the unknown row", () => {
  const db = openSource();
  buildWarehouse(db);
  expect(
    runSql(db, "SELECT customer_key, customer_id, city FROM dim_customer ORDER BY customer_key"),
  ).toEqual([
    { customer_key: 0, customer_id: null, city: "Unknown" },
    { customer_key: 1, customer_id: 1, city: "Leeds" },
    { customer_key: 2, customer_id: 2, city: "Austin" },
    { customer_key: 3, customer_id: 4, city: "Lyon" },
    { customer_key: 4, customer_id: 5, city: "Unknown" },
    { customer_key: 5, customer_id: 7, city: "Bristol" },
    { customer_key: 6, customer_id: 9, city: "Ghent" },
  ]);
});

it("reconciles the fact table with the source", () => {
  const db = openSource();
  buildWarehouse(db);
  expect(reconcile(db)).toEqual({
    ok: true,
    checks: [
      { measure: "lines", source: 14, fact: 14 },
      { measure: "quantity", source: 28, fact: 28 },
      { measure: "gross_cents", source: 39644, fact: 39644 },
      { measure: "discount_cents", source: 1499, fact: 1499 },
      { measure: "net_cents", source: 38145, fact: 38145 },
    ],
  });
});
