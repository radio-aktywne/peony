"use client";

import type { ReactSelectOption } from "@payloadcms/ui";

import { SelectInput, useField } from "@payloadcms/ui";
import { useCallback } from "react";

import type { ShowSelectInput } from "./types";

export function ShowSelect({ field, options, path }: ShowSelectInput) {
  const { setValue, showError, value } = useField<string>({ path: path });
  const { setValue: setLead } = useField<null | string>({ path: "lead" });
  const { setValue: setTitle } = useField<string>({ path: "title" });

  const handleChange = useCallback(
    (option: ReactSelectOption | ReactSelectOption[]) => {
      const selected = Array.isArray(option) ? option[0] : option;
      const show = options.find(
        (candidate) => candidate.value === selected?.value,
      );

      setValue(selected?.value);
      setLead(show?.lead);
      setTitle(show?.label);
    },
    [options, setLead, setTitle, setValue],
  );

  return (
    <SelectInput
      description={field.admin?.description}
      label={field.label}
      name={field.name}
      onChange={handleChange}
      options={options}
      path={path}
      required={field.required}
      showError={showError}
      value={value}
    />
  );
}
