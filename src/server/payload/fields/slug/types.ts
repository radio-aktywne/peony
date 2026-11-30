import type { CollectionSlug } from "payload";

export type SluggedDocument = {
  [key: string]: unknown;
  id: string;
  previousSlugs?: null | string[];
  slug?: null | string;
};

export type SlugFieldsInput = {
  collection: CollectionSlug;
  source: string;
};
