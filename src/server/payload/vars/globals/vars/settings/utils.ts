import type { TextField, ValidateOptions } from "payload";

import { text } from "payload/shared";

export async function validateRequiredWithSiblings(
  value: null | string | undefined,
  options: ValidateOptions<
    unknown,
    { [key: string]: unknown },
    TextField,
    string
  >,
) {
  const isStarted = Object.values(options.siblingData).some(Boolean);

  return await text(value, { ...options, required: isStarted });
}
