import type { CollectionConfig } from "payload";

export const audio = {
  access: {
    // Allow reading without authentication
    read: () => true,
  },

  admin: {
    // Show only selected columns in list view by default
    defaultColumns: ["filename", "updatedAt"],
  },

  fields: [],

  labels: {
    plural: {
      en: "Audio",
      pl: "Audio",
    },

    singular: {
      en: "Audio",
      pl: "Audio",
    },
  },

  slug: "audio",

  upload: {
    // Accept only audio
    mimeTypes: ["audio/*"],
  },
} satisfies CollectionConfig;
