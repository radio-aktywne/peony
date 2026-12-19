import type { RemoteFieldsInput, RemoteFieldsOutput } from "./types";

import { extendCollection } from "./utils";

export function remoteFields(input: RemoteFieldsInput): RemoteFieldsOutput {
  return (config) => ({
    ...config,

    collections: config.collections?.map((collection) =>
      extendCollection(input, collection),
    ),
  });
}
