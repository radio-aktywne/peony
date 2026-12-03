import type { Block } from "payload";

import { urlField } from "../../../../lib/fields/url-field";

export const embed = {
  admin: {
    // Hide names of blocks
    disableBlockName: true,
  },

  fields: [
    urlField({
      label: { en: "Link", pl: "Link" },
      name: "url",
      required: true,
    }),
  ],

  labels: {
    plural: {
      en: "Embeds",
      pl: "Osadzenia",
    },

    singular: {
      en: "Embed",
      pl: "Osadzenie",
    },
  },

  slug: "embed",
} satisfies Block;
