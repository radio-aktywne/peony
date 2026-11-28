import { NotFoundPage } from "@payloadcms/next/views";
import { connection } from "next/server";

import type { NotFoundInput } from "../../types";

import config from "../../../payload.config";
import { importMap } from "../../../server/payload/vars/import-map";

export default async function SegmentsNotFound({}: NotFoundInput) {
  await connection();

  return (
    <NotFoundPage
      config={config}
      importMap={importMap}
      params={Promise.resolve({ segments: [] })}
      searchParams={Promise.resolve({})}
    />
  );
}
