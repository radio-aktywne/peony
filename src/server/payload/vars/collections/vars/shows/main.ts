import type { CollectionConfig } from "payload";

import { publishedAccess } from "../../../../lib/access/published-access";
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

  // Disable duplicating, because identifiers can only be chosen when creating
  disableDuplicate: true,

  fields: [
    {
      admin: {
        components: {
          // Choose the show when creating
          Field: "/src/server/payload/components/show-field#ShowField",
        },
      },

      label: {
        en: "Show",
        pl: "Audycja",
      },

      // Use custom identifiers
      name: "id",

      required: true,
      type: "text",
    },

    {
      admin: {
        components: {
          // Mark ended and missing shows in list view
          Cell: {
            clientProps: {
              ended: {
                en: "Ended",
                pl: "Zakończona",
              },

              missing: {
                en: "Show not found",
                pl: "Nie znaleziono audycji",
              },
            },

            path: "/src/client/payload/components/show-cell#ShowCell",
          },

          // Show title or mark missing shows while editing
          Field: {
            clientProps: {
              missing: {
                en: "Show not found",
                pl: "Nie znaleziono audycji",
              },
            },

            path: "/src/client/payload/components/remote-field#RemoteField",
          },
        },

        position: "sidebar",
        readOnly: true,
      },

      label: {
        en: "Title",
        pl: "Tytuł",
      },

      // Keep an always empty column, because Payload uses only stored fields as document names
      name: "title",

      type: "text",
    },

    {
      admin: {
        description: {
          en: "A short summary of the content",
          pl: "Krótkie podsumowanie treści",
        },

        position: "sidebar",
        readOnly: true,
      },

      label: {
        en: "Lead",
        pl: "Wstęp",
      },

      name: "lead",
      type: "textarea",

      // Load on every read instead of storing
      virtual: true,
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

      // Require choosing the show before the first save
      validate: true,
    },
  },
} satisfies CollectionConfig;
