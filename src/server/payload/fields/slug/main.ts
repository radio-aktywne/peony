import type { Field } from "payload";

import type { SlugFieldsInput } from "./types";

import {
  duplicateSlug,
  generateSlug,
  updatePreviousSlugs,
  validateSlug,
} from "./utils";

export function slugFields({ collection, source }: SlugFieldsInput): Field[] {
  return [
    {
      admin: {
        components: {
          // Fill in the slug from the source field while editing
          Field: {
            clientProps: { source: source },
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
        beforeValidate: [generateSlug(source)],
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
