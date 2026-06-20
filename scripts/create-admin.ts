/**
 * Create or update an operator admin user.
 *
 * Usage:
 *     DATABASE_URL=... npm run db:create-admin -- ops@example.com 'somePassword'
 *
 * Or interactively:
 *     DATABASE_URL=... npm run db:create-admin
 */
import "dotenv/config";
import { createInterface } from "node:readline/promises";
import postgres from "postgres";
import bcrypt from "bcryptjs";

async function prompt(question: string, secret = false): Promise<string> {
  if (process.argv.length > 2 && !secret) {
    return process.argv[2];
  }
  if (process.argv.length > 3 && secret) {
    return process.argv[3];
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(question);
  rl.close();
  return answer.trim();
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set.");

  const email = (await prompt("Admin email: ")).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error(`Invalid email: "${email}"`);
  }
  const password = await prompt("Password (min 8 chars): ", true);
  if (!password || password.length < 8) {
    throw new Error("Password must be at least 8 characters.");
  }

  const sql = postgres(url, {
    ssl: url.includes("?host=/cloudsql/") ? false : "prefer",
    max: 1,
  });

  const hash = await bcrypt.hash(password, 10);

  await sql`
    insert into admins (email, password_hash) values (${email}, ${hash})
    on conflict (email) do update set password_hash = excluded.password_hash
  `;

  console.log(`\nAdmin upserted: ${email}`);
  await sql.end();
}

main().catch((err) => {
  console.error("Error:", err.message ?? err);
  process.exit(1);
});
