import type { PublishedAccessInput, PublishedAccessOutput } from "./types";

export function publishedAccess({}: PublishedAccessInput = {}): PublishedAccessOutput {
  return ({ req }) => Boolean(req.user) || { _status: { equals: "published" } };
}
