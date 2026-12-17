import type { CollectionConfig } from "payload";

import { publishedAccess } from "../../../../lib/access/published-access";
import { leadField } from "../../../../lib/fields/lead-field";
import { publishedAtField } from "../../../../lib/fields/published-at-field";
import { slugFields } from "../../../../lib/fields/slug-fields";

export const recordings = {
  access: {
    // Allow reading only published recordings without authentication
    read: publishedAccess(),
  },

  admin: {
    // Show only selected columns in list view by default
    defaultColumns: ["title", "slug", "_status", "updatedAt"],

    // Use title as document name in admin
    useAsTitle: "title",
  },

  // Return only selected fields when populated in other documents
  defaultPopulate: {
    cover: true,
    slug: true,
    title: true,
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

    ...slugFields({ collection: "recordings", sources: ["title"] }),

    publishedAtField(),

    {
      label: {
        en: "Audio",
        pl: "Audio",
      },

      name: "audio",
      relationTo: "audio",
      required: true,
      type: "upload",
    },

    {
      label: {
        en: "Show",
        pl: "Audycja",
      },

      name: "show",
      relationTo: "shows",
      type: "relationship",
    },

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

    leadField(),

    {
      label: {
        en: "Description",
        pl: "Opis",
      },

      name: "description",
      type: "richText",
    },
  ],

  labels: {
    plural: {
      en: "Recordings",
      pl: "Nagrania",
    },

    singular: {
      en: "Recording",
      pl: "Nagranie",
    },
  },

  slug: "recordings",

  versions: {
    // Allow saving changes as drafts before publishing
    drafts: {
      // Save drafts automatically while editing
      autosave: true,
    },
  },
} satisfies CollectionConfig;
