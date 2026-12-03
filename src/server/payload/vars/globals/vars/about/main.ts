import type { GlobalConfig } from "payload";

import { publishedAccess } from "../../../../lib/access/published-access";

export const about = {
  access: {
    // Allow reading only published content without authentication
    read: publishedAccess(),
  },

  fields: [
    {
      label: {
        en: "Content",
        pl: "Treść",
      },

      name: "content",
      type: "richText",
    },
  ],

  label: {
    en: "About Us",
    pl: "O nas",
  },

  slug: "about",

  versions: {
    // Allow saving changes as drafts before publishing
    drafts: {
      // Save drafts automatically while editing
      autosave: true,
    },
  },
} satisfies GlobalConfig;
