import type { CollectionConfig } from "payload";

import { createSlugFields } from "../../../../lib/create-slug-fields";

export const articles = {
  admin: {
    // Show only selected columns in list view by default
    defaultColumns: ["title", "slug", "updatedAt"],

    // Use title as document name in admin
    useAsTitle: "title",
  },

  // Return only selected fields when populated in other documents
  defaultPopulate: {
    slug: true,
  },

  fields: [
    {
      label: {
        en: "Title",
        pl: "Tytuł",
      },

      name: "title",
      required: true,
      type: "text",
    },

    ...createSlugFields({ collection: "articles", source: "title" }).fields,

    {
      // Exclude image types that can't be used in link previews
      filterOptions: {
        mimeType: {
          not_equals: "image/svg+xml",
        },
      },

      label: {
        en: "Cover",
        pl: "Okładka",
      },

      name: "cover",
      relationTo: "images",
      type: "upload",
    },

    {
      label: {
        en: "Content",
        pl: "Treść",
      },

      name: "content",
      required: true,
      type: "richText",
    },
  ],

  labels: {
    plural: {
      en: "Articles",
      pl: "Artykuły",
    },

    singular: {
      en: "Article",
      pl: "Artykuł",
    },
  },

  slug: "articles",
} satisfies CollectionConfig;
