import { toMerged } from "es-toolkit/object";
import { configToJSONSchema } from "payload";

import type {
  Schema,
  SpecificationModifierInput,
  SpecificationModifierOutput,
} from "./types";

import { constants } from "./constants";
import {
  getFilters,
  getGlobalName,
  getJoins,
  getName,
  getParameters,
  getPopulate,
  getQuery,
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

    const globals = payload.config.globals.flatMap((config) => {
      const path = `${payload.config.routes.api}/globals/${config.slug}`;
      const name = getGlobalName(specification, path);
      return name ? [{ config: config, name: name, path: path }] : [];
    });

    const populated = collections.flatMap(({ config, name }) => {
      const schema = schemas[name];
      return config.defaultPopulate && schema
        ? [{ config: config, name: name, schema: schema }]
        : [];
    });

    const filters = Object.fromEntries(
      collections
        .filter(
          ({ name }) => schemas[`${name}${constants.suffixes.queryOperations}`],
        )
        .map(({ config, name }) => [
          `${name}${constants.suffixes.queryOperations}`,
          { properties: getFilters(config.fields, payload.config, id) },
        ]),
    );

    const references = Object.fromEntries(
      populated.map(({ config, name, schema }) => [
        `${name}${constants.suffixes.reference}`,
        getReference(schema, config),
      ]),
    );

    const definitions =
      configToJSONSchema(payload.config, payload.db.defaultIDType)
        .definitions ?? {};

    const selects = Object.fromEntries(
      [...collections, ...globals].flatMap(({ config, name }) => {
        const select = definitions[`${config.slug}_select`];
        return select
          ? [[`${name}${constants.suffixes.select}`, select as Schema] as const]
          : [];
      }),
    );

    const queries = Object.fromEntries(
      collections.map(({ config, path }) => [
        config.slug,
        getQuery(paths[path]?.get?.parameters ?? []),
      ]),
    );

    const joins = Object.fromEntries(
      collections.flatMap(({ config, name }) => {
        const schema = getJoins(config.fields, payload.config, queries);
        return schema
          ? [[`${name}${constants.suffixes.joins}`, schema] as const]
          : [];
      }),
    );

    const reads = Object.fromEntries(
      [...collections, ...globals].map(({ name, path }) => [
        path,
        {
          get: {
            parameters: [
              ...(paths[path]?.get?.parameters ?? []),
              ...getParameters(name, joins),
            ],
          },
        },
      ]),
    );

    const bodies = Object.fromEntries(
      collections.flatMap(({ config, name }) => {
        const type = payload.collections[config.slug].customIDType;
        const custom =
          type && ({ type: type === "number" ? "number" : "string" } as const);

        return [
          {
            id: custom,
            key: `${name}${constants.suffixes.requestBody}`,
          },
          {
            id: undefined,
            key: `${name}${constants.suffixes.patchRequestBody}`,
          },
        ].flatMap(({ id, key }) => {
          const body = requestBodies[key];
          return body ? [[key, getRequestBody(body, config, id)] as const] : [];
        });
      }),
    );

    const finds = Object.fromEntries(
      collections
        .filter(
          ({ name, path }) =>
            paths[`${path}/{id}`] &&
            responses[`${name}${constants.suffixes.response}`],
        )
        .map(({ name, path }) => [
          `${path}/{id}`,
          {
            get: {
              parameters: getParameters(name, joins),
              responses: {
                200: {
                  $ref: `${constants.prefixes.responses}${name}${constants.suffixes.response}`,
                },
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
      components: {
        schemas: {
          ...filters,
          ...references,
          ...selects,
          ...joins,
          [constants.names.populate]: getPopulate(collections),
        },
      },
      paths: { ...reads, ...finds },
    });

    return link(
      merged,
      populated.map(({ name }) => name),
    );
  };
}
