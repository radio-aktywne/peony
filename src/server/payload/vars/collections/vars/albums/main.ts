import type { CollectionConfig } from "payload";

import { publishedAccess } from "../../../../lib/access/published-access";
import { leadField } from "../../../../lib/fields/lead-field";
import { publishedAtField } from "../../../../lib/fields/published-at-field";
import { slugFields } from "../../../../lib/fields/slug-fields";
import { urlField } from "../../../../lib/fields/url-field";

export const albums = {
  access: {
    // Allow reading only published albums without authentication
    read: publishedAccess(),
  },

  admin: {
    // Show only selected columns in list view by default
    defaultColumns: ["title", "artist", "slug", "_status", "updatedAt"],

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

    {
      label: {
        en: "Artist",
        pl: "Wykonawca",
      },

      name: "artist",
      required: true,
      type: "text",
    },

    ...slugFields({ collection: "albums", sources: ["artist", "title"] }),

    publishedAtField(),

    {
      hasMany: true,

      label: {
        en: "Reviewers",
        pl: "Recenzenci",
      },

      name: "reviewers",
      relationTo: "members",
      type: "relationship",
    },

    urlField({
      label: { en: "Album link", pl: "Link do płyty" },
      name: "url",
    }),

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
      en: "Albums",
      pl: "Płyty",
    },

    singular: {
      en: "Album",
      pl: "Płyta",
    },
  },

  slug: "albums",

  versions: {
    // Allow saving changes as drafts before publishing
    drafts: {
      // Save drafts automatically while editing
      autosave: true,
    },
  },
} satisfies CollectionConfig;
