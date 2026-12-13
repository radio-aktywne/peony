import { toMerged } from "es-toolkit/object";

import type {
  SpecificationModifierInput,
  SpecificationModifierOutput,
} from "./types";

import { constants } from "./constants";
import {
  getFilters,
  getName,
  getReference,
  getRequestBody,
  link,
} from "./utils";

export function specificationModifier({}: SpecificationModifierInput = {}): SpecificationModifierOutput {
  return (specification, { payload }) => {
    const id = {
      type: payload.db.defaultIDType === "number" ? "number" : "string",
    } as const;

    const paths = specification.paths ?? {};
    const requestBodies = specification.components?.requestBodies ?? {};
    const responses = specification.components?.responses ?? {};
    const schemas = specification.components?.schemas ?? {};

    const collections = Object.values(payload.collections).flatMap(
      ({ config }) => {
        const path = `${payload.config.routes.api}/${config.slug}`;
        const name = getName(specification, path);
        return name ? [{ config: config, name: name, path: path }] : [];
      },
    );

    const populated = collections.flatMap(({ config, name }) => {
      const schema = schemas[name];
      return config.defaultPopulate && schema
        ? [{ config: config, name: name, schema: schema }]
        : [];
    });

    const filters = Object.fromEntries(
      collections
        .filter(({ name }) => schemas[`${name}QueryOperations`])
        .map(({ config, name }) => [
          `${name}QueryOperations`,
          { properties: getFilters(config.fields, payload.config, id) },
        ]),
    );

    const references = Object.fromEntries(
      populated.map(({ config, name, schema }) => [
        `${name}Reference`,
        getReference(schema, config),
      ]),
    );

    const bodies = Object.fromEntries(
      collections.flatMap(({ config, name }) =>
        [`${name}RequestBody`, `${name}PatchRequestBody`].flatMap((key) => {
          const body = requestBodies[key];
          return body ? [[key, getRequestBody(body, config)] as const] : [];
        }),
      ),
    );

    const finds = Object.fromEntries(
      collections
        .filter(
          ({ name, path }) =>
            paths[`${path}/{id}`] && responses[`${name}Response`],
        )
        .map(({ name, path }) => [
          `${path}/{id}`,
          {
            get: {
              responses: {
                200: { $ref: `${constants.prefixes.responses}${name}Response` },
              },
            },
          },
        ]),
    );

    const replaced = {
      ...specification,
      components: {
        ...specification.components,
        requestBodies: { ...requestBodies, ...bodies },
      },
    };

    const merged = toMerged(replaced, {
      components: { schemas: { ...filters, ...references } },
      paths: finds,
    });

    return link(
      merged,
      populated.map(({ name }) => name),
    );
  };
}
