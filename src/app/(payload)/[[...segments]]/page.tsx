import { generatePageMetadata, RootPage } from "@payloadcms/next/views";
import { connection } from "next/server";

import type { PageInput, PageMetadataInput } from "../../types";
import type { Keys } from "./types";

import config from "../../../payload.config";
import { importMap } from "../../../server/payload/vars/import-map";
import { Schemas } from "./schemas";

export async function generateMetadata({
  params,
  searchParams,
}: PageMetadataInput<Keys.Path, Keys.Query>) {
  const pathParameters = await Schemas.Path.parseAsync(await params);
  const queryParameters = await Schemas.Query.parseAsync(await searchParams);

  return await generatePageMetadata({
    config: config,
    params: Promise.resolve(pathParameters),
    searchParams: Promise.resolve(queryParameters),
  });
}

export default async function SegmentsPage({
  params,
  searchParams,
}: PageInput<Keys.Path, Keys.Query>) {
  await connection();

  const pathParameters = await Schemas.Path.parseAsync(await params);
  const queryParameters = await Schemas.Query.parseAsync(await searchParams);

  return (
    <RootPage
      config={config}
      importMap={importMap}
      params={Promise.resolve(pathParameters)}
      searchParams={Promise.resolve(queryParameters)}
    />
  );
}
