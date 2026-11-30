import type { AuthStrategy } from "payload";

import { getUser } from "../../../../../identity/lib/get-user";
import { state } from "../../../../../state/vars/state";
import { syncUser } from "./utils";

export const headersStrategy = {
  // Authenticate requests with users from identity headers
  authenticate: async ({ headers, payload }) => {
    const { user: resolvedUser } = await getUser({ headers: headers });
    const fallbackUser = state.current.config.debug
      ? state.current.config.identity.users.debug
      : null;
    const identityUser = resolvedUser ?? fallbackUser;

    if (!identityUser) return { user: null };

    const user = await syncUser(payload, identityUser);

    return { user: { ...user, collection: "users" } };
  },

  name: "headers",
} satisfies AuthStrategy;
