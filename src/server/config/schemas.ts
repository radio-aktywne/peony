import "server-only";
import * as z from "zod";

import { commonLocalizationConstants } from "../../common/localization/constants";

export const ConfigSchemas = {
  Config: z
    .object({
      apis: z
        .object({
          beaver: z
            .object({
              host: z.string().default("localhost"),
              path: z.string().nullish(),
              port: z.coerce
                .number()
                .min(0)
                .max(65535)
                .nullish()
                .default(10500),
              scheme: z.string().default("http"),
            })
            .prefault({}),
        })
        .prefault({}),
      debug: z.stringbool().default(true),
      identity: z
        .object({
          users: z
            .object({
              debug: z
                .object({
                  id: z.string().default("debug"),
                  traits: z
                    .object({
                      locales: z
                        .object({
                          preferred: z
                            .string()
                            .nullish()
                            .transform((value) => value ?? undefined),
                        })
                        .optional(),
                      names: z
                        .object({
                          display: z.string().default("Debug User"),
                        })
                        .prefault({}),
                      pictures: z
                        .object({
                          profile: z
                            .object({
                              url: z
                                .url()
                                .nullish()
                                .transform((value) => value ?? undefined),
                            })
                            .optional(),
                        })
                        .optional(),
                    })
                    .prefault({}),
                })
                .prefault({}),
            })
            .prefault({}),
        })
        .prefault({}),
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
      localization: z
        .object({
          locales: z
            .object({
              default: z
                .enum(commonLocalizationConstants.locales.supported)
                .default("pl"),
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
      uploads: z
        .object({
          limit: z.coerce
            .number()
            .int()
            .min(0)
            .default(1024 ** 3),
        })
        .prefault({}),
      urls: z
        .object({
          public: z
            .preprocess(
              (value) => (typeof value === "string" ? value.split(",") : value),
              z.array(z.url({ protocol: /^https?$/ })),
            )
            .default(["http://localhost:40000", "http://127.0.0.1:40000"]),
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
