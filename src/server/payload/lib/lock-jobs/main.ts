import type { LockJobsInput, LockJobsOutput } from "./types";

import { constants } from "./constants";

export async function lockJobs({
  pool,
}: LockJobsInput): Promise<LockJobsOutput> {
  const { rows } = await pool.query<{ locked: boolean }>(
    `
      SELECT CASE
        WHEN EXISTS (
          SELECT FROM pg_locks
          WHERE locktype = 'advisory'
            AND objid = hashtext($1)::oid
            AND objsubid = 1
            AND pid = pg_backend_pid()
        ) THEN true
        ELSE pg_try_advisory_lock(hashtext($1))
      END AS locked
    `,
    [constants.lock.key],
  );

  return { locked: rows[0]?.locked ?? false };
}
