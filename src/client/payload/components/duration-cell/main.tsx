"use client";

import { DefaultCell, useTranslation } from "@payloadcms/ui";

import type { DurationCellInput } from "./types";

import { formatDuration } from "../../../../common/dates/lib/format-duration";

export function DurationCell({ cellData, ...input }: DurationCellInput) {
  const { i18n } = useTranslation();

  const formatted =
    typeof cellData === "number"
      ? formatDuration({ duration: cellData, locale: i18n.language }).formatted
      : undefined;

  return <DefaultCell cellData={formatted} {...input} />;
}
