/**
 * Apply every .sql file under db/migrations/ in lexicographic order.
 *
 * Tracks applied migrations in a `_migrations` table so re-runs are safe.
 * Run with:
 *     DATABASE_URL=... npm run db:migrate
 *
 * For Cloud SQL: start the Cloud SQL Auth Proxy locally and point
 * DATABASE_URL at 127.0.0.1:5432.
 */
import "dotenv/config";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import postgres from "postgres";

const DIR = join(process.cwd(), "db", "migrations");

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set.");

  const sql = postgres(url, {
    ssl: url.includes("?host=/cloudsql/") ? false : "prefer",
    max: 1,
  });

  await sql`
    create table if not exists _migrations (
      name text primary key,
      applied_at timestamptz not null default now()
    )
  `;

  const files = readdirSync(DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  for (const file of files) {
    const applied = await sql`select 1 from _migrations where name = ${file}`;
    if (applied.length) {
      console.log(`  -- ${file} (already applied)`);
      continue;
    }
    const body = readFileSync(join(DIR, file), "utf8");
    console.log(`  >> ${file}`);
    await sql.unsafe(body);
    await sql`insert into _migrations (name) values (${file})`;
  }

  console.log("\nMigrations complete.");
  await sql.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
