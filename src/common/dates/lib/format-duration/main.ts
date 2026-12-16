import type { FormatDurationInput, FormatDurationOutput } from "./types";

export function formatDuration({
  duration,
  locale,
}: FormatDurationInput): FormatDurationOutput {
  const minutes = Math.max(1, Math.round(duration / 60));

  const parts = [
    { unit: "hour", value: Math.floor(minutes / 60) },
    { unit: "minute", value: minutes % 60 },
  ].filter(({ value }) => value > 0);

  const formatted = new Intl.ListFormat(locale, {
    style: "short",
    type: "unit",
  }).format(
    parts.map(({ unit, value }) =>
      new Intl.NumberFormat(locale, {
        style: "unit",
        unit: unit,
        unitDisplay: "short",
      }).format(value),
    ),
  );

  return { formatted: formatted };
}
