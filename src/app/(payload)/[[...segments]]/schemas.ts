import * as z from "zod";

export const Schemas = {
  Path: z.object({
    segments: z.array(z.string()).default([]),
  }),
  Query: z.object({}).catchall(z.union([z.string(), z.array(z.string())])),
};
