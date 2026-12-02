import type { Field } from "payload";

export type PublishedDocument = {
  _status?: "draft" | "published" | null;
  id: string;
};

export type PublishedAtFieldInput = object;

export type PublishedAtFieldOutput = Field;
