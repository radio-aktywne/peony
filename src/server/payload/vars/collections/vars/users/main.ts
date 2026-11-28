import type { CollectionConfig } from "payload";

import { payloadStrategies } from "../../../strategies";

export const users = {
  auth: {
    // Disable email and password login
    disableLocalStrategy: true,

    // Use custom authentication strategies
    strategies: payloadStrategies,
  },

  fields: [],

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
