import type { openapi } from "payload-oapi";

export type Specification = Parameters<SpecificationModifierOutput>[0];

export type Schema = NonNullable<
  NonNullable<Specification["components"]>["schemas"]
>[string];

export type RequestBody = NonNullable<
  NonNullable<Specification["components"]>["requestBodies"]
>[string];

export type SpecificationModifierInput = object;

export type SpecificationModifierOutput = NonNullable<
  Parameters<typeof openapi>[0]["adjustGeneratedSpec"]
>;
