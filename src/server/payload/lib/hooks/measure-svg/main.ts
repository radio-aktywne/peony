import sharp from "sharp";

import type { MeasureSvgInput, MeasureSvgOutput } from "./types";

export function measureSvg({}: MeasureSvgInput = {}): MeasureSvgOutput {
  return async ({ data, req }) => {
    if (!req.file || data.mimeType !== "image/svg+xml") return data;

    const { height, width } = await sharp(
      req.file.tempFilePath || req.file.data,
    ).metadata();

    return width && height ? { ...data, height: height, width: width } : data;
  };
}
