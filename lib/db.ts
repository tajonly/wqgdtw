import "server-only";
import postgres from "postgres";

/**
 * Single lazily-initialized postgres client, reused across requests.
 *
 * The client is built on first use (not at module load) so that
 * `next build` can statically analyze pages without DATABASE_URL set.
 *
 * Supported connection styles via DATABASE_URL:
 *   - Local TCP:       postgres://user:pass@localhost:5432/dbname
 *   - Cloud SQL on Cloud Run (recommended):
 *       postgres://user:pass@/dbname?host=/cloudsql/PROJECT:REGION:INSTANCE
 *     Cloud Run mounts a Unix socket at that path when you attach the
 *     instance via `--add-cloudsql-instances` (or in the service yaml).
 */
declare global {
  // eslint-disable-next-line no-var
  var __pgClient: ReturnType<typeof postgres> | undefined;
}

function buildClient(): ReturnType<typeof postgres> {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. See .env.local.example for the expected format.",
    );
  }
  return postgres(url, {
    ssl: url.startsWith("postgres://") && url.includes("?host=/cloudsql/")
      ? false
      : process.env.PGSSL === "disable"
        ? false
        : "prefer",
    max: Number(process.env.PG_POOL_MAX ?? 10),
    idle_timeout: 20,
    connect_timeout: 10,
  });
}

function getClient(): ReturnType<typeof postgres> {
  if (globalThis.__pgClient) return globalThis.__pgClient;
  const client = buildClient();
  if (process.env.NODE_ENV !== "production") {
    globalThis.__pgClient = client;
  } else {
    globalThis.__pgClient = client;
  }
  return client;
}

// Lazy proxy: behaves like the postgres client but only connects on first use.
export const sql: ReturnType<typeof postgres> = new Proxy(
  function () {} as unknown as ReturnType<typeof postgres>,
  {
    apply(_target, _thisArg, args) {
      const client = getClient();
      return (client as unknown as (...a: unknown[]) => unknown)(...args);
    },
    get(_target, prop, receiver) {
      const client = getClient();
      const value = Reflect.get(client as object, prop, receiver);
      return typeof value === "function" ? value.bind(client) : value;
    },
  },
);
