import type { CollectionConfig } from "payload";

import { publishedAtField } from "../../../../fields/published-at";
import { slugFields } from "../../../../fields/slug";

export const articles = {
  access: {
    // Allow reading only published articles without authentication
    read: ({ req }) =>
      Boolean(req.user) || { _status: { equals: "published" } },
  },

  admin: {
    // Show only selected columns in list view by default
    defaultColumns: ["title", "slug", "_status", "updatedAt"],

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

    ...slugFields({ collection: "articles", source: "title" }),

    publishedAtField(),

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

  versions: {
    // Allow saving changes as drafts before publishing
    drafts: {
      // Save drafts automatically while editing
      autosave: true,

      // Allow scheduling publishing and unpublishing
      schedulePublish: {
        // Format times according to the language
        timeFormat: "p",
      },
    },
  },
} satisfies CollectionConfig;
