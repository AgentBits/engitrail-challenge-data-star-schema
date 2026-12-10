// Build the warehouse from the source data and print what came out: npm run build-warehouse
import { buildWarehouse } from "./build.ts";
import { openSource, runSql } from "./db.ts";
import { reconcile } from "./reconcile.ts";

const db = openSource();
console.log(buildWarehouse(db));
console.table(runSql(db, "SELECT * FROM dim_customer ORDER BY customer_key"));
console.table(runSql(db, "SELECT * FROM dim_product ORDER BY product_key"));
console.table(runSql(db, "SELECT * FROM fact_order_line ORDER BY order_id, line_no"));
console.log(reconcile(db));
