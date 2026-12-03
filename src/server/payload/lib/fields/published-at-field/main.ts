import type { PublishedAtFieldInput, PublishedAtFieldOutput } from "./types";

import { clearPublishedAt, fillPublishedAt } from "./utils";

export function publishedAtField({}: PublishedAtFieldInput = {}): PublishedAtFieldOutput {
  return {
    admin: {
      date: {
        // Format dates according to the language
        displayFormat: "PPP, p",

        // Pick both date and time
        pickerAppearance: "dayAndTime",

        // Format times according to the language
        timeFormat: "p",
      },

      description: {
        en: "Set automatically when first published, but can be changed",
        pl: "Ustawiana automatycznie przy pierwszej publikacji, ale można ją zmienić",
      },

      position: "sidebar",
    },

    hooks: {
      beforeChange: [fillPublishedAt],
      beforeDuplicate: [clearPublishedAt],
    },

    // Speed up sorting by the date
    index: true,

    label: {
      en: "Published at",
      pl: "Data publikacji",
    },

    name: "publishedAt",
    type: "date",
  };
}
