import type { StaticLabel, TextFieldClientProps } from "payload";

export type RemoteFieldInput = TextFieldClientProps & {
  missing: StaticLabel;
};
