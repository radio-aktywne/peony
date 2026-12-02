"use client";

import { FieldLabel, useFormFields } from "@payloadcms/ui";

import type { RequiredWithSiblingsLabelInput } from "./types";

export function RequiredWithSiblingsLabel({
  field,
  path,
}: RequiredWithSiblingsLabelInput) {
  const parentPath = path?.slice(0, path.lastIndexOf("."));

  const isStarted = useFormFields(([fields]) =>
    Object.entries(fields).some(
      ([fieldPath, { value }]) =>
        fieldPath.startsWith(`${parentPath}.`) && Boolean(value),
    ),
  );

  return <FieldLabel label={field?.label} path={path} required={isStarted} />;
}
