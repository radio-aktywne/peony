import type { CollectionConfig } from "payload";

export const images = {
  fields: [
    {
      label: {
        en: "Alternative text",
        pl: "Tekst alternatywny",
      },

      name: "alt",
      required: true,
      type: "text",
    },
  ],

  labels: {
    plural: {
      en: "Images",
      pl: "Obrazy",
    },

    singular: {
      en: "Image",
      pl: "Obraz",
    },
  },

  slug: "images",

  upload: {
    // Accept only images
    mimeTypes: ["image/*"],
  },
} satisfies CollectionConfig;
