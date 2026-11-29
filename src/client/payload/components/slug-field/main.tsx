"use client";

import { TextField, useField, useFormFields } from "@payloadcms/ui";
import { useEffect, useRef } from "react";

import type { SlugFieldInput } from "./types";

import { createSlug } from "../../../../common/generic/lib/create-slug";

export function SlugField({ source, ...input }: SlugFieldInput) {
  const { setValue, value } = useField<string>({ path: input.path });
  const sourceValue = useFormFields(([fields]) => fields[source]?.value);

  const generatedSlug = useRef<string>(undefined);
  const previousSourceValue = useRef(sourceValue);

  useEffect(() => {
    if (sourceValue === previousSourceValue.current) return;
    previousSourceValue.current = sourceValue;

    // Follow the source field only while the slug is empty or was generated
    if (value && value !== generatedSlug.current) return;

    const { slug } = createSlug({
      text: typeof sourceValue === "string" ? sourceValue : "",
    });
    generatedSlug.current = slug;
    setValue(slug);
  }, [setValue, sourceValue, value]);

  return <TextField {...input} />;
}
