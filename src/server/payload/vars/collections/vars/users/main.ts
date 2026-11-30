import type { CollectionConfig } from "payload";

import { payloadStrategies } from "../../../strategies";

export const users = {
  access: {
    // Create users only through authentication
    create: () => false,

    // Update users only through authentication
    update: () => false,
  },

  admin: {
    // Use name as document name in admin
    useAsTitle: "name",
  },

  auth: {
    // Disable email and password login
    disableLocalStrategy: true,

    // Use custom authentication strategies
    strategies: payloadStrategies,
  },

  fields: [
    {
      label: {
        en: "Identifier",
        pl: "Identyfikator",
      },

      name: "id",
      type: "text",
    },

    {
      label: {
        en: "Name",
        pl: "Nazwa",
      },

      name: "name",
      required: true,
      type: "text",
    },

    {
      label: {
        en: "Profile picture",
        pl: "Zdjęcie profilowe",
      },

      name: "picture",
      type: "text",
    },
  ],

  labels: {
    plural: {
      en: "Users",
      pl: "Użytkownicy",
    },

    singular: {
      en: "User",
      pl: "Użytkownik",
    },
  },

  slug: "users",
} satisfies CollectionConfig;
