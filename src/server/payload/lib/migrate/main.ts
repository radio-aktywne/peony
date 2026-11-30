import type { Migration } from "payload";

import type { MigrateInput } from "./types";

import { migrations } from "../../migrations";
import { constants } from "./constants";

export async function migrate({ payload }: MigrateInput): Promise<void> {
  const client = await payload.db.pool.connect();

  await client.query("SELECT pg_advisory_lock(hashtext($1))", [
    constants.lock.key,
  ]);

  try {
    await payload.db.migrate({ migrations: migrations as Migration[] });
  } finally {
    await client.query("SELECT pg_advisory_unlock(hashtext($1))", [
      constants.lock.key,
    ]);
    client.release();
  }
}
