import type { User } from "../../../../common/identity/types";

export type ResolveUserInput = {
  headers: Headers;
};

export type ResolveUserOutput = {
  user: null | User;
};
