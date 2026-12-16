import { attemptAsync } from "es-toolkit/util";
import { parseBuffer, parseFile } from "music-metadata";

import type { MeasureAudioInput, MeasureAudioOutput } from "./types";

export function measureAudio({}: MeasureAudioInput = {}): MeasureAudioOutput {
  return async ({ data, req }) => {
    const { file } = req;

    if (!file) return data;

    const [, metadata] = await attemptAsync(() =>
      file.tempFilePath
        ? parseFile(file.tempFilePath, { duration: true })
        : parseBuffer(file.data, file.mimetype, { duration: true }),
    );

    return { ...data, duration: metadata?.format.duration ?? null };
  };
}
