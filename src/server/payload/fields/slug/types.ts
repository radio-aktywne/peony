import type { CollectionSlug, Field } from "payload";

export type SluggedDocument = {
  [key: string]: unknown;
  id: string;
  previousSlugs?: null | string[];
  slug?: null | string;
};

export type SlugFieldsInput = {
  collection: CollectionSlug;
  sources: string[];
};

export type SlugFieldsOutput = Field[];
