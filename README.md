# EngiTrail data challenge: Build a star schema that reconciles

A practice challenge from the [EngiTrail](https://engitrail.com) data track. Level: **Intermediate**.
Interview type: **coding**.

## The problem

A small online shop wants a sales dashboard. The analyst's first attempt joined orders straight to
customers and products, and the dashboard's revenue came out lower than finance's: every line for a
deleted customer, a guest checkout or a removed product silently dropped out of the inner joins.
Then a rebuild handed out new customer ids, and every saved report pointed at the wrong people.

Build a small star schema from the shop's tables (`data/source.sql`) so every line is counted, the
keys never move, and a check proves the totals match the source exactly.

You write three things:

- `sql/warehouse.sql`: the four warehouse tables below. `buildWarehouse` runs it on every build, so
  use `CREATE TABLE IF NOT EXISTS`.
- `src/build.ts` (with the helpers in `src/dates.ts`): `buildWarehouse(db)` fills them.
- `src/reconcile.ts`: `reconcile(db)` compares the fact table with the source.

### The source

`customers`, `products`, `orders` and `order_lines`. Old imports left gaps, on purpose:
`orders.customer_id` can be `NULL` (a guest) or point at a customer who no longer exists;
`order_lines.product_id` can point at a removed product; `orders.ordered_at` (UTC, written
`YYYY-MM-DDTHH:MM:SSZ`) can be `NULL`; and `city`, `country` and `category` can be `NULL` or blank.

### The warehouse

Use exactly these table and column names. Every column is `NOT NULL` except the natural ids in the
unknown rows.

| Table             | Columns                                                                                                                                                                                               |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dim_customer`    | `customer_key` (integer primary key), `customer_id` (unique), `name`, `city`, `country`                                                                                                               |
| `dim_product`     | `product_key` (integer primary key), `product_id` (unique), `sku`, `name`, `category`                                                                                                                 |
| `dim_date`        | `date_key` (integer primary key, `YYYYMMDD` such as `20261204`), `date` (`YYYY-MM-DD`), `year`, `month`, `day`, `weekday` (Monday `1` to Sunday `7`)                                                  |
| `fact_order_line` | `order_id`, `line_no` (together the primary key), `customer_key`, `product_key`, `date_key` (each a foreign key to its dimension), `status`, `quantity`, `gross_cents`, `discount_cents`, `net_cents` |

**Grain:** `fact_order_line` has exactly one row per row in `order_lines`, in every order status
(cancelled and refunded lines are kept; `status` says which). An order with no lines has no fact
rows. `gross_cents` is `quantity * unit_price_cents`, and `net_cents` is
`gross_cents - discount_cents`.

**Unknown members:** each dimension has a row with key `0` for "we don't know", present after every
build even when nothing points at it. In `dim_customer` and `dim_product` it has `NULL` as the
natural id and `Unknown` in every text column; in `dim_date` it has `date` `Unknown` and `0` in
`year`, `month`, `day` and `weekday`. A fact row uses key `0` when its customer or product isn't in
the dimension (including a `NULL` customer), or when the order has no `ordered_at`.

**Surrogate keys:**

- The first build numbers each dimension's members `1, 2, 3, ...` in natural-id order
  (`customer_id`, `product_id`).
- A later build **never changes a key it has given out.** New members get the next keys after the
  highest one so far, again in natural-id order among themselves, even if their natural id is
  lower than an existing one.
- A member whose details changed in the source keeps its key, with the new details (overwrite in
  place). A member that has gone from the source keeps its row and key, and facts that still point
  at its natural id still use it.
- A `NULL` or blank `city`, `country` or `category` becomes `Unknown`; other values are copied as
  they are.
- `dim_date` has one row for every calendar day from the earliest to the latest `ordered_at` date
  in `orders` (the UTC date), both included, even days with no orders. Its key is the date as
  `YYYYMMDD`, so it never moves. Date rows are never removed.

**Re-running** a build on unchanged source gives exactly the same rows in all four tables. The
fact table is rebuilt from the source every time, so it always matches the source as it is now.

`buildWarehouse` returns how many customers, products and dates it added (the unknown rows don't
count) and how many fact rows there are after it.

### Reconciliation

`reconcile(db)` returns one check per measure, in this order: `lines` (row count), `quantity`,
`gross_cents`, `discount_cents`, `net_cents`. Each has `source` (worked out from `order_lines`) and
`fact` (from `fact_order_line`); both are `0` for an empty table. `ok` is true only when every pair
is exactly equal.

**Foreign keys:** SQLite only enforces `REFERENCES` when the connection runs
`PRAGMA foreign_keys = ON`. `openSource()` in `src/db.ts` turns it on, so dimension rows must exist
before the fact rows that point at them.

## Constraints

- Use only Node's built-ins and `node:sqlite`; no new packages. Don't change `src/db.ts`,
  `data/source.sql` or the tests.
- Don't change the source tables: the build only reads them.
- Money is in integer cents throughout: no floating-point sums.
- Keys come from the rules above, never from `ROW_NUMBER()` over the whole table on each build.
- A build is one transaction: if it fails, the warehouse is left as it was.

## Done means

- One fact row per order line, every status, with gross, discount and net worked out per line.
- Missing customers, products and dates point at the unknown row (`0`), and no line is lost.
- Keys are given in natural-id order, never change on a later build, and new members get the next
  ones; changed members are updated in place and removed ones are kept.
- `dim_date` covers every day in the order range, with the right key, parts and ISO weekday.
- `reconcile` matches on the built warehouse and reports a mismatch when the fact table drifts.
- The starter tests and the template's own tests pass, and `npm run typecheck` is clean.

## Getting started

New to this? You need [Node.js](https://nodejs.org) 22.18 or newer. Then:

```sh
npm ci
npm test                  # the starter tests fail until you build the warehouse
npm run typecheck
npm run build-warehouse   # build from data/source.sql and print the tables
```

1. On GitHub, click **Use this template** to make your own copy of this repository.
2. In EngiTrail, open the challenge and connect your copy.
3. Plan your approach on the challenge's Plan board, then build it on the branch EngiTrail
   creates and open a pull request.

When you submit, EngiTrail runs these tests plus extra checks of the same rules on the commit you
submit. Their code isn't shown, so build to the rules above rather than to the tests.
