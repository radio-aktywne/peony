import type { TextField, ValidateOptions } from "payload";

import { text } from "payload/shared";

import { constants } from "./constants";

export async function validateUrl(
  value: null | string | undefined,
  options: ValidateOptions<unknown, unknown, TextField, string>,
) {
  const result = await text(value, options);
  if (result !== true || !value) return result;

  const protocol = URL.parse(value)?.protocol;

  return (
    constants.protocols.some((allowed) => allowed === protocol) ||
    options.req.t("validation:invalidInput")
  );
}
