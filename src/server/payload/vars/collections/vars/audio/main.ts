import type { CollectionConfig } from "payload";

import { measureAudio } from "../../../../lib/hooks/measure-audio";

export const audio = {
  access: {
    // Allow reading without authentication
    read: () => true,
  },

  admin: {
    // Show only selected columns in list view by default
    defaultColumns: ["filename", "duration", "updatedAt"],
  },

  fields: [
    {
      admin: {
        components: {
          // Show duration with units in list view
          Cell: "/src/client/payload/components/duration-cell#DurationCell",

          // Show duration with units while editing
          Field: "/src/client/payload/components/duration-field#DurationField",
        },

        description: {
          en: "Measured automatically from the file",
          pl: "Mierzona automatycznie z pliku",
        },

        position: "sidebar",

        readOnly: true,
      },

      label: {
        en: "Duration",
        pl: "Długość",
      },

      name: "duration",
      type: "number",
    },
  ],

  hooks: {
    // Measure duration of uploaded audio files
    beforeChange: [measureAudio()],
  },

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
