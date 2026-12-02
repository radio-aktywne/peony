import type { Field, StaticLabel } from "payload";

export type UrlFieldInput = {
  label: StaticLabel;
  name: string;
  required?: boolean;
};

export type UrlFieldOutput = Field;
