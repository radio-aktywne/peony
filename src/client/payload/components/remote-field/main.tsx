"use client";

import { getTranslation } from "@payloadcms/translations";
import {
  TextInput,
  useDocumentInfo,
  useField,
  useTranslation,
} from "@payloadcms/ui";

import type { RemoteFieldInput } from "./types";

export function RemoteField({ field, missing, path }: RemoteFieldInput) {
  const { id } = useDocumentInfo();
  const { value } = useField<string>({ path: path });
  const { i18n } = useTranslation();

  const fallback = id ? getTranslation(missing, i18n) : undefined;

  return (
    <TextInput
      description={field.admin?.description}
      label={field.label}
      path={path}
      readOnly={true}
      value={value || fallback}
    />
  );
}
