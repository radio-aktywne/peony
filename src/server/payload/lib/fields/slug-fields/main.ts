import type { SlugFieldsInput, SlugFieldsOutput } from "./types";

import {
  duplicateSlug,
  generateSlug,
  updatePreviousSlugs,
  validateSlug,
} from "./utils";

export function slugFields({
  collection,
  sources,
}: SlugFieldsInput): SlugFieldsOutput {
  return [
    {
      admin: {
        components: {
          // Fill in the slug from the source fields while editing
          Field: {
            clientProps: { sources: sources },
            path: "/src/client/payload/components/slug-field#SlugField",
          },
        },

        description: {
          en: "Created automatically, but can be changed",
          pl: "Tworzona automatycznie, ale można ją zmienić",
        },

        position: "sidebar",
      },

      hooks: {
        beforeDuplicate: [duplicateSlug(collection)],
        beforeValidate: [generateSlug(sources)],
      },

      label: {
        en: "Slug",
        pl: "Uproszczona nazwa",
      },

      name: "slug",
      required: true,
      type: "text",
      unique: true,

      // Show a clear error when another document uses the slug
      validate: validateSlug(collection),
    },

    {
      // Hide everywhere in admin panel
      admin: {
        disableBulkEdit: true,
        disableGroupBy: true,
        disableListColumn: true,
        disableListFilter: true,
        hidden: true,
      },

      hasMany: true,

      hooks: {
        beforeChange: [updatePreviousSlugs],
      },

      label: {
        en: "Previous slugs",
        pl: "Poprzednie uproszczone nazwy",
      },

      name: "previousSlugs",
      type: "text",
    },
  ];
}
