"use client";

import { Account, useAuth } from "@payloadcms/ui";
import Image from "next/image";

import type { User } from "../../../../server/payload/types";

export function Avatar() {
  const { user } = useAuth<User>();

  if (!user?.picture) return <Account />;

  return (
    <Image
      alt={user.name}
      height={25}
      src={user.picture}
      style={{ borderRadius: "50%" }}
      unoptimized={true}
      width={25}
    />
  );
}
