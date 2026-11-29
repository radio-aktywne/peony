import type {
  CollectionSlug,
  FieldHook,
  TextFieldSingleValidation,
} from "payload";

import { text } from "payload/shared";

import type { SluggedDocument } from "./types";

import { createSlug } from "../../../../common/generic/lib/create-slug";

export function generateSlug(
  source: string,
): FieldHook<SluggedDocument, string | undefined, SluggedDocument> {
  return ({ operation, originalDoc, siblingData, value }) => {
    // Keep the slug when it is not being updated
    if (operation === "update" && value === undefined) return value;

    // Generate from the source field when empty and make it safe for URLs
    const input = value || siblingData[source] || originalDoc?.[source];
    const { slug } = createSlug({
      text: typeof input === "string" ? input : "",
    });

    return slug;
  };
}

export const updatePreviousSlugs: FieldHook<
  SluggedDocument,
  string[],
  SluggedDocument
> = ({ operation, originalDoc, siblingData }) => {
  // Start without previous slugs in new documents, also when duplicating
  if (operation !== "update") return [];

  const previousSlugs = originalDoc?.previousSlugs ?? [];
  const oldSlug = originalDoc?.slug;
  const newSlug = siblingData.slug;

  // Keep the previous slugs when the slug doesn't change
  if (oldSlug === undefined || newSlug === undefined || newSlug === oldSlug)
    return previousSlugs;

  // Remember the old slug and forget the new one if it was used before
  return [
    ...previousSlugs.filter((slug) => slug !== oldSlug && slug !== newSlug),
    oldSlug,
  ];
};

export function validateSlug(
  collection: CollectionSlug,
): TextFieldSingleValidation {
  return async (value, options) => {
    // Apply default text field validation first
    const result = await text(value, options);
    if (result !== true) return result;

    const { id, req } = options;

    // Check that no other document uses the slug
    const { totalDocs } = await req.payload.count({
      collection: collection,
      req: req,
      where:
        id === undefined
          ? { slug: { equals: value } }
          : { and: [{ id: { not_equals: id } }, { slug: { equals: value } }] },
    });

    return totalDocs === 0 || req.t("error:valueMustBeUnique");
  };
}
