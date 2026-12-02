"use client";

import { getTranslation } from "@payloadcms/translations";
import { DefaultCell, Pill, useConfig, useTranslation } from "@payloadcms/ui";

import type { BadgeCellInput } from "./types";

export function BadgeCell({ badge, ...input }: BadgeCellInput) {
  const { getEntityConfig } = useConfig();
  const { i18n } = useTranslation();

  if (!input.rowData[badge]) return <DefaultCell {...input} />;

  const badgeField = getEntityConfig({
    collectionSlug: input.collectionSlug,
  }).fields.find((field) => "name" in field && field.name === badge);
  const label =
    badgeField && "label" in badgeField ? badgeField.label : undefined;

  return (
    <span
      style={{
        alignItems: "center",
        display: "flex",
        gap: "calc(var(--base) / 2)",
      }}
    >
      <DefaultCell {...input} />
      <Pill size="small">{getTranslation(label ?? badge, i18n)}</Pill>
    </span>
  );
}
