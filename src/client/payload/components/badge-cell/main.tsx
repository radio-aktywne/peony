"use client";

import { Pill, RenderDefaultCell } from "@payloadcms/ui";

import type { BadgeCellInput } from "./types";

export function BadgeCell({ labels, ...input }: BadgeCellInput) {
  return (
    <span
      style={{
        alignItems: "center",
        display: "flex",
        gap: "calc(var(--base) / 2)",
      }}
    >
      <RenderDefaultCell
        clientProps={input}
        columnIndex={input.columnIndex ?? 0}
        isLinkedColumn={input.link}
      />
      {labels.map((label) => (
        <Pill key={label} size="small">
          {label}
        </Pill>
      ))}
    </span>
  );
}
