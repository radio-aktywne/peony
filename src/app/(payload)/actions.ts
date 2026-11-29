"use server";

import type { ServerFunctionClientArgs } from "payload";

import { handleServerFunctions } from "@payloadcms/next/layouts";

import config from "../../payload.config";
import { importMap } from "../../server/payload/vars/import-map";

export async function serverFunction(args: ServerFunctionClientArgs) {
  return await handleServerFunctions({
    ...args,
    config: config,
    importMap: importMap,
  });
}
