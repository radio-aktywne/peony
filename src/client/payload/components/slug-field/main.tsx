"use client";

import { TextField, useField, useFormFields } from "@payloadcms/ui";
import { useEffect, useRef } from "react";

import type { SlugFieldInput } from "./types";

import { createSlug } from "../../../../common/generic/lib/create-slug";

export function SlugField({ sources, ...input }: SlugFieldInput) {
  const { setValue, value } = useField<string>({ path: input.path });
  const sourceText = useFormFields(([fields]) =>
    sources
      .map((source) => fields[source]?.value)
      .filter((part) => typeof part === "string")
      .join(" "),
  );

  const generatedSlug = useRef<string>(undefined);
  const previousSourceText = useRef(sourceText);

  useEffect(() => {
    if (sourceText === previousSourceText.current) return;
    previousSourceText.current = sourceText;

    if (value && value !== generatedSlug.current) return;

    const { slug } = createSlug({ text: sourceText });
    generatedSlug.current = slug;
    setValue(slug);
  }, [setValue, sourceText, value]);

  return <TextField {...input} />;
}
