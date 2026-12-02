"use client";

import { useRowLabel, useTranslation } from "@payloadcms/ui";

import type { TitleRowLabelInput } from "./types";

export function TitleRowLabel({ title }: TitleRowLabelInput) {
  const { data } = useRowLabel<{ [key: string]: unknown }>();
  const { t } = useTranslation();

  const value = data[title];
  const label =
    typeof value === "string" && value !== "" ? value : t("general:untitled");

  return <span>{label}</span>;
}
