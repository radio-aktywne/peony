import type {
  Field,
  SanitizedCollectionConfig,
  SanitizedConfig,
} from "payload";

import {
  cloneDeepWith,
  mapValues,
  omit,
  pickBy,
  toMerged,
} from "es-toolkit/object";
import { isPlainObject } from "es-toolkit/predicate";
import { traverseFields } from "payload";
import { getSelectMode } from "payload/shared";

import type { Parameter, RequestBody, Schema, Specification } from "./types";

import { constants } from "./constants";

function isReference(value: unknown): value is { $ref: string } {
  return isPlainObject(value) && typeof value.$ref === "string";
}

export function getName(specification: Specification, path: string) {
  const response = specification.paths?.[path]?.get?.responses?.["200"];
  const resolved = isReference(response)
    ? specification.components?.responses?.[
        response.$ref.replace(constants.prefixes.responses, "")
      ]
    : response;
  const schema =
    resolved && "content" in resolved
      ? resolved.content?.["application/json"]?.schema
      : undefined;
  const docs =
    schema && "properties" in schema ? schema.properties?.docs : undefined;
  const items = docs && "items" in docs ? docs.items : undefined;

  return isReference(items)
    ? items.$ref.replace(constants.prefixes.schemas, "")
    : undefined;
}

export function getGlobalName(specification: Specification, path: string) {
  const response = specification.paths?.[path]?.get?.responses?.["200"];
  const name = isReference(response)
    ? response.$ref.replace(constants.prefixes.responses, "")
    : undefined;

  return name?.endsWith(constants.suffixes.response)
    ? name.slice(0, -constants.suffixes.response.length)
    : undefined;
}

export function getQuery(parameters: Parameter[]) {
  return Object.fromEntries(
    parameters.flatMap((parameter) =>
      !isReference(parameter) &&
      parameter.schema &&
      ["sort", "where"].includes(parameter.name)
        ? [[parameter.name, parameter.schema]]
        : [],
    ),
  );
}

function getJoin(query: ReturnType<typeof getQuery>): Schema {
  return {
    oneOf: [
      { const: false, type: "boolean" },
      {
        additionalProperties: false,
        properties: {
          count: { type: "boolean" },
          limit: { type: "number" },
          page: { type: "number" },
          ...query,
        },
        type: "object",
      },
    ],
  };
}

export function getJoins(
  fields: Field[],
  config: SanitizedConfig,
  queries: { [slug: string]: ReturnType<typeof getQuery> },
): Schema | undefined {
  const joins: [string, Schema][] = [];

  traverseFields({
    callback: ({ field, next, parentPath }) => {
      if ("hidden" in field && field.hidden) return next?.();
      if (field.type !== "join" || Array.isArray(field.collection)) return;

      joins.push([
        `${parentPath}${field.name}`,
        getJoin(queries[field.collection] ?? {}),
      ]);
    },
    config: config,
    fields: fields,
  });

  return joins.length > 0
    ? {
        additionalProperties: false,
        properties: Object.fromEntries(joins),
        type: "object",
      }
    : undefined;
}

export function getPopulate(
  collections: { config: SanitizedCollectionConfig; name: string }[],
) {
  return {
    additionalProperties: false,
    properties: Object.fromEntries(
      collections.map(({ config, name }) => [
        config.slug,
        {
          $ref: `${constants.prefixes.schemas}${name}${constants.suffixes.select}`,
        },
      ]),
    ),
    type: "object",
  };
}

function getParameter(name: string, schema: string) {
  return {
    in: "query",
    name: name,
    schema: { $ref: `${constants.prefixes.schemas}${schema}` },
    style: "deepObject",
  };
}

export function getParameters(name: string, joins: { [name: string]: Schema }) {
  const select = `${name}${constants.suffixes.select}`;
  const join = `${name}${constants.suffixes.joins}`;

  return [
    getParameter("select", select),
    getParameter("populate", constants.names.populate),
    ...(join in joins ? [getParameter("joins", join)] : []),
  ];
}

export function link(specification: Specification, names: string[]) {
  const refs = names.map((name) => `${constants.prefixes.schemas}${name}`);

  const relink = (value: unknown, key?: PropertyKey): unknown =>
    key === "oneOf" && Array.isArray(value)
      ? value.map((item: unknown) =>
          isReference(item) && refs.includes(item.$ref)
            ? { $ref: `${item.$ref}${constants.suffixes.reference}` }
            : cloneDeepWith(item, relink),
        )
      : undefined;

  return cloneDeepWith(specification, relink);
}

function loosen<T>(schema: T) {
  return cloneDeepWith(schema, (value, key) => {
    if (isReference(value)) return {};
    if (key === "required" && Array.isArray(value)) return [];
  });
}

export function getReference(
  schema: Schema,
  { defaultPopulate = {}, forceSelect = {} }: SanitizedCollectionConfig,
) {
  const include = getSelectMode(defaultPopulate) === "include";
  const select = include
    ? toMerged(defaultPopulate, forceSelect)
    : defaultPopulate;

  const properties = pickBy(schema.properties ?? {}, (_, key) =>
    include ? key === "id" || Boolean(select[key]) : select[key] !== false,
  );

  return {
    ...schema,
    properties: mapValues(properties, (value, key) =>
      isPlainObject(select[key]) ? loosen(value) : value,
    ),
    required: schema.required?.filter((key) => key in properties),
    title: `${schema.title} reference`,
  };
}

export function getRequestBody(
  requestBody: RequestBody,
  { flattenedFields }: SanitizedCollectionConfig,
  id?: Schema,
) {
  if (isReference(requestBody)) return requestBody;

  const joins = flattenedFields
    .filter((field) => field.type === "join")
    .map((field) => field.name);

  return {
    ...requestBody,
    content: mapValues(requestBody.content, (media) =>
      media.schema && "properties" in media.schema
        ? {
            ...media,
            schema: {
              ...media.schema,
              properties: {
                ...(id ? { id: id } : {}),
                ...omit(media.schema.properties ?? {}, joins),
              },
              required: [
                ...(id ? ["id"] : []),
                ...(media.schema.required ?? []).filter(
                  (key) => !joins.includes(key),
                ),
              ],
            },
          }
        : media,
    ),
  };
}

function getOperations(schema: Schema) {
  return {
    properties: {
      equals: schema,
      in: { type: "string" },
      not_equals: schema,
      not_in: { type: "string" },
    },
    type: "object",
  } as const;
}

export function getFilters(
  fields: Field[],
  config: SanitizedConfig,
  id: Schema,
) {
  const filters: [string, Schema][] = [];

  traverseFields({
    callback: ({ field, next, parentPath }) => {
      if ("hidden" in field && field.hidden) return next?.();
      if (field.type !== "relationship" && field.type !== "upload") return;

      const path = `${parentPath}${field.name}`;

      if (Array.isArray(field.relationTo)) {
        filters.push(
          [
            `${path}.relationTo`,
            getOperations({ enum: field.relationTo, type: "string" }),
          ],
          [`${path}.value`, getOperations(id)],
        );
      } else {
        filters.push([path, getOperations(id)]);
      }
    },
    config: config,
    fields: fields,
  });

  return Object.fromEntries(filters);
}
