import type { AuthStrategy } from "payload";

import { resolveUser } from "../../../../../identity/lib/resolve-user";
import { syncUser } from "./utils";

export const headersStrategy = {
  // Authenticate requests with users from identity headers
  authenticate: async ({ headers, payload }) => {
    const { user: identityUser } = await resolveUser({ headers: headers });

    if (!identityUser) return { user: null };

    const user = await syncUser(payload, identityUser);

    return { user: { ...user, collection: "users" } };
  },

  name: "headers",
} satisfies AuthStrategy;
