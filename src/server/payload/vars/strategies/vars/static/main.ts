import type { AuthStrategy } from "payload";

export const staticStrategy = {
  // Authenticate every request as the same user
  authenticate: async ({ payload }) => {
    const { docs } = await payload.find({
      collection: "users",
      limit: 1,
      pagination: false,
    });

    const user =
      docs[0] ?? (await payload.create({ collection: "users", data: {} }));

    return { user: { ...user, collection: "users" } };
  },

  name: "static",
} satisfies AuthStrategy;
