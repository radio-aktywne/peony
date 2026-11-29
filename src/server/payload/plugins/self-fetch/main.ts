import type { Plugin } from "payload";

import type { SelfFetchInput } from "./types";

export function selfFetch({ urls }: SelfFetchInput): Plugin {
  const hostnames = urls.map((url) => new URL(url).hostname);

  return (config) => ({
    ...config,

    collections: config.collections?.map((collection) => {
      if (!collection.upload) return collection;

      const upload =
        typeof collection.upload === "object" ? collection.upload : {};
      const pathname = `${config.routes?.api ?? "/api"}/${collection.slug}/file/*`;

      return {
        ...collection,

        upload: {
          ...upload,

          skipSafeFetch:
            upload.skipSafeFetch === true
              ? true
              : [
                  ...(upload.skipSafeFetch || []),
                  ...hostnames.map((hostname) => ({
                    hostname: hostname,
                    pathname: pathname,
                  })),
                ],
        },
      };
    }),
  });
}
