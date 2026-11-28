import type { NextRequest } from "next/server";

import { connection } from "next/server";
import { handleEndpoints } from "payload";

import type { RouteInput } from "../../types";
import type { Keys } from "./types";

import config from "../../../payload.config";

async function handle(request: NextRequest, {}: RouteInput<Keys.Path>) {
  await connection();

  return await handleEndpoints({ config: config, request: request });
}

export {
  handle as DELETE,
  handle as GET,
  handle as OPTIONS,
  handle as PATCH,
  handle as POST,
  handle as PUT,
};
