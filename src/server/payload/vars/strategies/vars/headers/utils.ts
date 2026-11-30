import type { Payload } from "payload";

import type { User } from "../../../../../../common/identity/types";

export async function syncUser(payload: Payload, identityUser: User) {
  const data = {
    id: identityUser.id,
    name: identityUser.traits.names.display,
    picture: identityUser.traits.pictures?.profile?.url ?? null,
  };

  const existingUser = await payload.findByID({
    collection: "users",
    depth: 0,
    disableErrors: true,
    id: data.id,
  });

  if (existingUser?.name === data.name && existingUser.picture === data.picture)
    return existingUser;

  await payload.db.upsert({
    collection: "users",
    data: data,
    returning: false,
    where: { id: { equals: data.id } },
  });

  return await payload.findByID({
    collection: "users",
    depth: 0,
    id: data.id,
  });
}
