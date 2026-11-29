import type { CollectionSlug, Field } from "payload";

export type SluggedDocument = {
  [key: string]: unknown;
  id: number | string;
  previousSlugs?: null | string[];
  slug?: string;
};

export type CreateSlugFieldsInput = {
  collection: CollectionSlug;
  source: string;
};

export type CreateSlugFieldsOutput = {
  fields: Field[];
};
