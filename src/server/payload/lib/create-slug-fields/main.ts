import type { CreateSlugFieldsInput, CreateSlugFieldsOutput } from "./types";

import { generateSlug, updatePreviousSlugs, validateSlug } from "./utils";

export function createSlugFields({
  collection,
  source,
}: CreateSlugFieldsInput): CreateSlugFieldsOutput {
  return {
    fields: [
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
    ],
  };
}
