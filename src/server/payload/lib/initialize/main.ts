import { BasePayload } from "payload";

import type { InitializeInput } from "./types";

import config from "../../../../payload.config";
import { migrate } from "../migrate";

export async function initialize({}: InitializeInput = {}): Promise<void> {
  if (process.env.NODE_ENV !== "production") return;

  const payload = await new BasePayload().init({ config: config });

  try {
    await migrate({ payload: payload });
  } finally {
    await payload.destroy();
  }
}
