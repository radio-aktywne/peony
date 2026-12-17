"use client";

import { TextInput, useField, useTranslation } from "@payloadcms/ui";

import type { DurationFieldInput } from "./types";

import { formatDuration } from "../../../../common/dates/lib/format-duration";

export function DurationField({ field, path }: DurationFieldInput) {
  const { value } = useField<number>({ path: path });
  const { i18n } = useTranslation();

  const formatted =
    typeof value === "number"
      ? formatDuration({ duration: value, locale: i18n.language }).formatted
      : undefined;

  return (
    <TextInput
      description={field.admin?.description}
      label={field.label}
      path={path}
      readOnly={true}
      value={formatted}
    />
  );
}
