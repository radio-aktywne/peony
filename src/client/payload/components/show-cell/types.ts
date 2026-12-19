import type { DefaultCellComponentProps, StaticLabel } from "payload";

export type ShowCellInput = DefaultCellComponentProps & {
  ended: StaticLabel;
  missing: StaticLabel;
};
