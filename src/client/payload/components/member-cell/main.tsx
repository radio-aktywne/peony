"use client";

import { getTranslation } from "@payloadcms/translations";
import { useTranslation } from "@payloadcms/ui";
import { compact } from "es-toolkit/array";

import type { MemberCellInput } from "./types";

import { BadgeCell } from "../badge-cell";

export function MemberCell({ former, ...input }: MemberCellInput) {
  const { i18n } = useTranslation();

  const labels = compact([
    Boolean(input.rowData.former) && getTranslation(former, i18n),
  ]);

  return <BadgeCell {...input} labels={labels} />;
}
