import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

test("Wedding migration is additive and enforces one row per revision", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  await db.waitReady;
  await db.exec(await readFile(new URL("../migrations/0004_wedding.sql", import.meta.url), "utf8"));
  const tables = await db.query("select tablename from pg_tables where schemaname = $1 and tablename like $2", ["public", "wedding_%"]);
  assert.deepEqual(tables.rows.map((row) => row.tablename).sort(), [
    "wedding_activity", "wedding_invitations", "wedding_members", "wedding_templates", "wedding_versions", "weddings",
  ]);
  await db.query("insert into weddings (id, owner_id) values ($1, $2)", ["wedding-test", "owner-test"]);
  await db.query("insert into wedding_versions (wedding_id, revision, data, created_by) values ($1, $2, $3::jsonb, $4)", ["wedding-test", 1, "{}", "owner-test"]);
  await assert.rejects(db.query("insert into wedding_versions (wedding_id, revision, data, created_by) values ($1, $2, $3::jsonb, $4)", ["wedding-test", 1, "{}", "owner-test"]));
});
