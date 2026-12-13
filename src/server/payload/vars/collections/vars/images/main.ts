import type { CollectionConfig } from "payload";

import { measureSvg } from "../../../../lib/hooks/measure-svg";

export const images = {
  access: {
    // Allow reading without authentication
    read: () => true,
  },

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

  hooks: {
    // Measure SVG images correctly, because Payload misreads some of them
    beforeChange: [measureSvg()],
  },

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
    // Use smaller versions of images as thumbnails in admin panel
    adminThumbnail: "thumbnail",

    // Generate smaller versions of images on upload
    imageSizes: [
      {
        name: "thumbnail",
        width: 300,
      },
    ],

    // Accept only images
    mimeTypes: ["image/*"],
  },
} satisfies CollectionConfig;
