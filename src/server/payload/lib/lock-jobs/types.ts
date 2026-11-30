import type { Pool } from "pg";

export type LockJobsInput = {
  pool: Pool;
};

export type LockJobsOutput = {
  locked: boolean;
};
