import type { NextRequest } from "next/server";

import { redirect } from "next/navigation";
import { connection } from "next/server";

import type { RouteInput } from "../../types";
import type { Keys } from "./types";

async function handle(request: NextRequest, {}: RouteInput<Keys.Path>) {
  await connection();

  redirect("/");
}

export { handle as GET };
