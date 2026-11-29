import "server-only";
import * as z from "zod";

export const ConfigSchemas = {
  Config: z
    .object({
      jade: z
        .object({
          s3: z
            .object({
              host: z.string().default("localhost"),
              password: z.string().default("password"),
              port: z.coerce
                .number()
                .min(0)
                .max(65535)
                .nullish()
                .default(40010),
              secure: z.stringbool().default(false),
              user: z.string().default("readwrite"),
            })
            .prefault({}),
        })
        .prefault({}),
      secret: z.string().default("XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"),
      server: z
        .object({
          host: z.string().default("0.0.0.0"),
          port: z.coerce.number().min(0).max(65535).default(40000),
        })
        .prefault({}),
      zircon: z
        .object({
          sql: z
            .object({
              host: z.string().default("localhost"),
              password: z.string().default("password"),
              port: z.coerce.number().min(0).max(65535).default(40020),
            })
            .prefault({}),
        })
        .prefault({}),
    })
    .prefault({}),
};
