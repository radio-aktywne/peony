import type { UrlFieldInput, UrlFieldOutput } from "./types";

import { validateUrl } from "./utils";

export function urlField({
  label,
  name,
  required,
}: UrlFieldInput): UrlFieldOutput {
  return {
    label: label,
    name: name,
    required: required,
    type: "text",

    // Allow only web addresses
    validate: validateUrl,
  };
}
