import type { TextFieldClientProps } from "payload";

export type ShowOption = {
  label: string;
  lead: null | string;
  value: string;
};

export type ShowSelectInput = TextFieldClientProps & {
  options: ShowOption[];
};
