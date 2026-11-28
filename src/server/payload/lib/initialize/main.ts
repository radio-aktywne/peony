import { getPayload } from "payload";

import type { InitializeInput } from "./types";

import config from "../../../../payload.config";
import { migrate } from "../migrate";

export async function initialize({}: InitializeInput = {}): Promise<void> {
  const payload = await getPayload({ config: config });

  if (process.env.NODE_ENV === "production")
    await migrate({ payload: payload });
}
