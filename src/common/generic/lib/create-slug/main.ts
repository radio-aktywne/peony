import slugify from "slugify";

import type { CreateSlugInput, CreateSlugOutput } from "./types";

export function createSlug({ text }: CreateSlugInput): CreateSlugOutput {
  return { slug: slugify(text, { lower: true, strict: true }) };
}
