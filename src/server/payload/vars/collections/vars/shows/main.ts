import type { CollectionConfig } from "payload";

import { publishedAccess } from "../../../../lib/access/published-access";
import { leadField } from "../../../../lib/fields/lead-field";
import { slugFields } from "../../../../lib/fields/slug-fields";

export const shows = {
  access: {
    // Allow reading only published shows without authentication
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

  // Show shows in alphabetical order by default
  defaultSort: "title",

  fields: [
    {
      admin: {
        components: {
          // Mark ended shows next to their titles in list view
          Cell: {
            clientProps: { badge: "ended" },
            path: "/src/client/payload/components/badge-cell#BadgeCell",
          },
        },
      },

      label: {
        en: "Title",
        pl: "Tytuł",
      },

      name: "title",
      required: true,
      type: "text",
    },

    ...slugFields({ collection: "shows", sources: ["title"] }),

    {
      admin: {
        description: {
          en: "No longer on air",
          pl: "Nie jest już nadawana",
        },

        position: "sidebar",
      },

      defaultValue: false,

      label: {
        en: "Ended",
        pl: "Zakończona",
      },

      name: "ended",
      type: "checkbox",
    },

    {
      hasMany: true,

      label: {
        en: "Hosts",
        pl: "Prowadzący",
      },

      name: "hosts",
      relationTo: "members",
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

    {
      admin: {
        // Hide in admin panel, because it only serves API queries
        disabled: true,
      },

      collection: "recordings",

      label: {
        en: "Recordings",
        pl: "Nagrania",
      },

      name: "recordings",
      on: "show",
      type: "join",
    },
  ],

  labels: {
    plural: {
      en: "Shows",
      pl: "Audycje",
    },

    singular: {
      en: "Show",
      pl: "Audycja",
    },
  },

  slug: "shows",

  versions: {
    // Allow saving changes as drafts before publishing
    drafts: {
      // Save drafts automatically while editing
      autosave: true,
    },
  },
} satisfies CollectionConfig;
