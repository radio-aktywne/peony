import type { CollectionConfig } from "payload";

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
