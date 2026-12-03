import type {
  CollectionSlug,
  FieldHook,
  FieldHookArgs,
  PayloadRequest,
  TextFieldSingleValidation,
} from "payload";

import { difference } from "es-toolkit/array";
import { range } from "es-toolkit/math";
import { text } from "payload/shared";

import type { SluggedDocument } from "./types";

import { createSlug } from "../../../../../common/generic/lib/create-slug";

async function getPublishedSlug(
  collection: CollectionSlug,
  id: string,
  req: PayloadRequest,
) {
  const { docs } = await req.payload.findVersions({
    collection: collection,
    depth: 0,
    limit: 1,
    req: req,
    sort: "-updatedAt",
    where: {
      and: [
        { parent: { equals: id } },
        { "version._status": { equals: "published" } },
      ],
    },
  });

  const version = docs[0]?.version;
  return version && "slug" in version ? version.slug : undefined;
}

export function duplicateSlug(collection: CollectionSlug) {
  return (async ({ req, value }) => {
    if (!value) return value;

    const { docs } = await req.payload.find({
      collection: collection,
      depth: 0,
      pagination: false,
      req: req,
      select: { slug: true },
      where: { slug: { contains: `${value}-copy` } },
    });

    const usedSlugs = docs.map((doc) => ("slug" in doc ? doc.slug : null));
    const copySlugs = range(1, docs.length + 2).map((number) =>
      number === 1 ? `${value}-copy` : `${value}-copy-${number}`,
    );

    return difference(copySlugs, usedSlugs)[0];
  }) satisfies FieldHook<
    SluggedDocument,
    null | string | undefined,
    SluggedDocument
  >;
}

export function generateSlug(sources: string[]) {
  return (({ operation, originalDoc, siblingData, value }) => {
    if (operation === "update" && value === undefined) return value;

    const sourceText = sources
      .map((source) => siblingData[source] ?? originalDoc?.[source])
      .filter((part) => typeof part === "string")
      .join(" ");
    const { slug } = createSlug({ text: value || sourceText });

    return slug || null;
  }) satisfies FieldHook<
    SluggedDocument,
    null | string | undefined,
    SluggedDocument
  >;
}

export async function updatePreviousSlugs({
  collection,
  operation,
  originalDoc,
  req,
  siblingData,
}: FieldHookArgs<SluggedDocument, string[], SluggedDocument>) {
  if (operation !== "update") return [];

  const previousSlugs = originalDoc?.previousSlugs ?? [];

  if (siblingData._status === "draft") return previousSlugs;

  const oldSlug =
    collection?.versions?.drafts && originalDoc
      ? await getPublishedSlug(collection.slug, originalDoc.id, req)
      : originalDoc?.slug;
  const newSlug = siblingData.slug;

  if (!oldSlug || !newSlug || newSlug === oldSlug) return previousSlugs;

  return [
    ...previousSlugs.filter((slug) => slug !== oldSlug && slug !== newSlug),
    oldSlug,
  ];
}

export function validateSlug(collection: CollectionSlug) {
  return (async (value, options) => {
    const result = await text(value, options);
    if (result !== true) return result;

    const { id, req } = options;

    const { totalDocs } = await req.payload.count({
      collection: collection,
      req: req,
      where:
        id === undefined
          ? { slug: { equals: value } }
          : { and: [{ id: { not_equals: id } }, { slug: { equals: value } }] },
    });

    return totalDocs === 0 || req.t("error:valueMustBeUnique");
  }) satisfies TextFieldSingleValidation;
}
