import type { FieldHookArgs } from "payload";

import type { PublishedDocument } from "./types";

export function clearPublishedAt() {
  return null;
}

export function fillPublishedAt({
  siblingData,
  value,
}: FieldHookArgs<
  PublishedDocument,
  null | string | undefined,
  PublishedDocument
>) {
  if (value || siblingData._status !== "published") return value;

  return new Date().toISOString();
}
