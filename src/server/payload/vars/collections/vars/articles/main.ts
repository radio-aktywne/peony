import type { CollectionConfig } from "payload";

import { createSlugFields } from "../../../../lib/create-slug-fields";

export const articles = {
  admin: {
    // Use title as document name in admin
    useAsTitle: "title",
  },

  fields: [
    {
      label: {
        en: "Title",
        pl: "Tytuł",
      },

      name: "title",
      required: true,
      type: "text",
    },

    ...createSlugFields({ collection: "articles", source: "title" }).fields,

    {
      label: {
        en: "Content",
        pl: "Treść",
      },

      name: "content",
      required: true,
      type: "textarea",
    },
  ],

  labels: {
    plural: {
      en: "Articles",
      pl: "Artykuły",
    },

    singular: {
      en: "Article",
      pl: "Artykuł",
    },
  },

  slug: "articles",
} satisfies CollectionConfig;
