"use client";

import { getTranslation } from "@payloadcms/translations";
import { useTranslation } from "@payloadcms/ui";
import { compact } from "es-toolkit/array";

import type { ShowCellInput } from "./types";

import { BadgeCell } from "../badge-cell";

export function ShowCell({ ended, missing, ...input }: ShowCellInput) {
  const { i18n } = useTranslation();

  const labels = compact([
    Boolean(input.rowData.ended) && getTranslation(ended, i18n),
    !input.cellData && getTranslation(missing, i18n),
  ]);

  return <BadgeCell {...input} labels={labels} />;
}
