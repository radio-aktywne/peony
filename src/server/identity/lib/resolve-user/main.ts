import type { ResolveUserInput, ResolveUserOutput } from "./types";

import { state } from "../../../state/vars/state";
import { getUser } from "../get-user";

export async function resolveUser({
  headers,
}: ResolveUserInput): Promise<ResolveUserOutput> {
  const { user: resolvedUser } = await getUser({ headers: headers });
  const fallbackUser = state.current.config.debug
    ? state.current.config.identity.users.debug
    : null;
  const user = resolvedUser ?? fallbackUser;

  return { user: user };
}
