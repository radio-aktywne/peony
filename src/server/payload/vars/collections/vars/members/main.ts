import type { CollectionConfig } from "payload";

import { publishedAccess } from "../../../../lib/access/published-access";
import { slugFields } from "../../../../lib/fields/slug-fields";

export const members = {
  access: {
    // Allow reading only published members without authentication
    read: publishedAccess(),
  },

  admin: {
    // Show only selected columns in list view by default
    defaultColumns: ["name", "slug", "_status", "updatedAt"],

    // Use name as document name in admin
    useAsTitle: "name",
  },

  // Return only selected fields when populated in other documents
  defaultPopulate: {
    name: true,
    photo: true,
    slug: true,
  },

  // Show members in manual order by default
  defaultSort: "_order",

  fields: [
    {
      admin: {
        components: {
          // Mark former members next to their names in list view
          Cell: {
            clientProps: {
              former: {
                en: "Former member",
                pl: "Były radiowiec",
              },
            },

            path: "/src/client/payload/components/member-cell#MemberCell",
          },
        },
      },

      label: {
        en: "Name",
        pl: "Imię i nazwisko",
      },

      name: "name",
      required: true,
      type: "text",
    },

    ...slugFields({ collection: "members", sources: ["name"] }),

    {
      admin: {
        description: {
          en: "Not shown among current members, but links elsewhere still work",
          pl: "Nie pojawia się wśród obecnych radiowców, ale linki w innych miejscach nadal działają",
        },

        position: "sidebar",
      },

      defaultValue: false,

      label: {
        en: "Former member",
        pl: "Były radiowiec",
      },

      name: "former",
      type: "checkbox",
    },

    {
      label: {
        en: "Role",
        pl: "Rola",
      },

      name: "role",
      type: "text",
    },

    {
      // Exclude image types that can't be used in link previews
      filterOptions: {
        mimeType: {
          not_equals: "image/svg+xml",
        },
      },

      label: {
        en: "Photo",
        pl: "Zdjęcie",
      },

      name: "photo",
      relationTo: "images",
      type: "upload",
    },

    {
      label: {
        en: "Bio",
        pl: "Opis",
      },

      name: "bio",
      type: "richText",
    },

    {
      admin: {
        // Hide in admin panel, because it only serves API queries
        disabled: true,
      },

      collection: "articles",

      label: {
        en: "Articles",
        pl: "Artykuły",
      },

      name: "articles",
      on: "authors",
      type: "join",
    },

    {
      admin: {
        // Hide in admin panel, because it only serves API queries
        disabled: true,
      },

      collection: "albums",

      label: {
        en: "Reviewed albums",
        pl: "Zrecenzowane płyty",
      },

      name: "albums",
      on: "reviewers",
      type: "join",
    },

    {
      admin: {
        // Hide in admin panel, because it only serves API queries
        disabled: true,
      },

      collection: "shows",

      label: {
        en: "Hosted shows",
        pl: "Prowadzone audycje",
      },

      name: "shows",
      on: "hosts",
      type: "join",
    },
  ],

  labels: {
    plural: {
      en: "Members",
      pl: "Radiowcy",
    },

    singular: {
      en: "Member",
      pl: "Radiowiec",
    },
  },

  // Allow ordering members manually
  orderable: true,

  slug: "members",

  versions: {
    // Allow saving changes as drafts before publishing
    drafts: {
      // Save drafts automatically while editing
      autosave: true,
    },
  },
} satisfies CollectionConfig;
