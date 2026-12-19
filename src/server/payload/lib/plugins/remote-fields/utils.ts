import type {
  Access,
  CollectionAfterOperationHook,
  CollectionBeforeOperationHook,
  CollectionConfig,
  CollectionSlug,
  Field,
  FieldHook,
  FlattenedField,
  JoinField,
  JoinQuery,
  PathToQuery,
  Payload,
  PayloadRequest,
  PopulateType,
  Sort,
  Where,
} from "payload";

import { uniq } from "es-toolkit/array";
import { castArray, get, zipObjectDeep } from "es-toolkit/compat";
import { toMerged } from "es-toolkit/object";
import { isPlainObject } from "es-toolkit/predicate";
import { escapeRegExp } from "es-toolkit/string";
import {
  buildVersionCollectionFields,
  getLocalizedPaths,
  QueryError,
  sortableFieldTypes,
  ValidationError,
} from "payload";

import type {
  Context,
  DistinctRestore,
  Document,
  DocumentsRestore,
  Join,
  JoinRestore,
  Joins,
  JoinsRewrite,
  Key,
  Paging,
  Query,
  Remote,
  RemoteFieldsInput,
  RemoteValue,
  Resolution,
  Restore,
  Store,
  Tests,
  Uniques,
} from "./types";

import { constants } from "./constants";

function getStore(input: RemoteFieldsInput, req: PayloadRequest) {
  const key = `${constants.context.prefix}.${input.collection}`;
  const store = (req.context[key] as Store | undefined) ?? {
    restores: new WeakMap(),
  };

  req.context[key] = store;
  return store;
}

async function fetchRemote(input: RemoteFieldsInput) {
  const { documents } = await input.load();
  return new Map(Object.entries(documents));
}

function loadRemote(input: RemoteFieldsInput, req: PayloadRequest) {
  const store = getStore(input, req);
  const documents = store.documents ?? fetchRemote(input);

  store.documents = documents;
  return documents;
}

function isDocument(value: unknown): value is Document {
  return isPlainObject(value);
}

function toIdentifier(value: unknown) {
  return typeof value === "string" || typeof value === "number"
    ? String(value)
    : undefined;
}

function identify(value: unknown) {
  return toIdentifier(isDocument(value) ? value.id : value);
}

function identifyAll(values: unknown[]) {
  return uniq(values.map(identify).filter((id) => id !== undefined));
}

function lookup<T>(map: Map<string, T>, value: unknown) {
  const id = identify(value);
  return id === undefined ? undefined : map.get(id);
}

function setPath(value: Document, path: string, next: unknown): Document {
  const [segment, ...rest] = path.split(".");
  if (segment === undefined) return value;

  return {
    ...value,
    [segment]:
      rest.length === 0
        ? next
        : setPath(
            isDocument(value[segment]) ? value[segment] : {},
            rest.join("."),
            next,
          ),
  };
}

function resolvePaths(
  payload: Payload,
  collection: CollectionSlug,
  path: string,
  versions: boolean,
) {
  const { config } = payload.collections[collection];

  return getLocalizedPaths({
    collectionSlug: collection,
    fields: versions
      ? buildVersionCollectionFields(payload.config, config, true)
      : config.flattenedFields,
    incomingPath: path,
    overrideAccess: true,
    payload: payload,
  });
}

function resolve(
  payload: Payload,
  input: RemoteFieldsInput,
  collection: CollectionSlug,
  path: string,
  versions: boolean,
) {
  const paths = resolvePaths(payload, collection, path, versions);

  const parents = paths.slice(0, -1);
  const last = paths.at(-1);
  const parent = parents.at(-1);

  const prefix = versions && !parent ? `${constants.paths.version}.` : "";
  const field = input.fields.find((name) => last?.path === `${prefix}${name}`);

  if (
    field === undefined ||
    !last?.complete ||
    last.invalid ||
    last.collectionSlug !== input.collection
  )
    return undefined;

  const target = parent
    ? [
        ...parents.map((entry) => entry.path),
        ...(parent.field.type === "join" ? ["id"] : []),
      ].join(".")
    : versions
      ? constants.paths.parent
      : "id";

  return { field: field, target: target } satisfies Resolution;
}

function parseSort(sort: Sort | undefined) {
  return (
    sort === undefined ? [] : Array.isArray(sort) ? sort : sort.split(",")
  )
    .map((key) => key.trim())
    .filter((key) => key.length > 0)
    .map(
      (key) =>
        (key.startsWith("-")
          ? { order: "desc", path: key.slice(1) }
          : { order: "asc", path: key }) satisfies Key,
    );
}

function serializeSort(keys: Key[]) {
  return keys.length === 0
    ? "id"
    : keys.map((key) => (key.order === "desc" ? `-${key.path}` : key.path));
}

function hasRemoteWhere(
  payload: Payload,
  input: RemoteFieldsInput,
  collection: CollectionSlug,
  where: undefined | Where,
  versions: boolean,
): boolean {
  return Object.entries(where ?? {}).some(([key, value]) =>
    (key === "and" || key === "or") && Array.isArray(value)
      ? value.some((item: Where) =>
          hasRemoteWhere(payload, input, collection, item, versions),
        )
      : isDocument(value) &&
        resolve(payload, input, collection, key, versions) !== undefined,
  );
}

function findLastRemote(
  payload: Payload,
  input: RemoteFieldsInput,
  collection: CollectionSlug,
  keys: Key[],
  versions: boolean,
) {
  return keys.findLastIndex(
    (key) =>
      resolve(payload, input, collection, key.path, versions) !== undefined,
  );
}

function toPattern(expression: string) {
  return new RegExp(
    `^${expression.replace(/\\(.)|[%_]|[\s\S]/gu, (match, escaped?: string) =>
      escaped !== undefined
        ? escapeRegExp(escaped)
        : match === "%"
          ? "[\\s\\S]*"
          : match === "_"
            ? "[\\s\\S]"
            : escapeRegExp(match),
    )}$`,
    "iu",
  );
}

function matches(value: string, expression: string) {
  return toPattern(expression).test(value);
}

function toList(value: unknown) {
  return Array.isArray(value)
    ? (value as unknown[])
    : typeof value === "string"
      ? value.split(",").map((item) => item.trim())
      : [value];
}

function toText(value: unknown) {
  return typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
    ? String(value)
    : undefined;
}

function compareText(a: string, b: string) {
  return Buffer.compare(Buffer.from(a), Buffer.from(b));
}

function compareExpected(actual: RemoteValue, expected: unknown) {
  const text = toText(expected);
  return actual === null || text === undefined
    ? undefined
    : compareText(actual, text);
}

function createTests(): Tests {
  return {
    contains: (actual, expected) =>
      actual !== null && matches(actual, `%${toText(expected) ?? ""}%`),
    equals: (actual, expected) => actual === toText(expected),
    exists: (actual, expected) =>
      (expected === true || expected === "true") === (actual !== null),
    greater_than: (actual, expected) =>
      (compareExpected(actual, expected) ?? 0) > 0,
    greater_than_equal: (actual, expected) =>
      (compareExpected(actual, expected) ?? -1) >= 0,
    in: (actual, expected) =>
      toList(expected).some((item) => actual === toText(item)),
    less_than: (actual, expected) =>
      (compareExpected(actual, expected) ?? 0) < 0,
    less_than_equal: (actual, expected) =>
      (compareExpected(actual, expected) ?? 1) <= 0,
    like: (actual, expected) =>
      actual !== null &&
      (toText(expected) ?? "")
        .split(" ")
        .every((word) => matches(actual, `%${word}%`)),
    not_equals: (actual, expected) =>
      toText(expected) === undefined
        ? actual !== null
        : actual === null || actual !== toText(expected),
    not_in: (actual, expected) =>
      actual !== null &&
      !toList(expected).some((item) => actual === toText(item)),
    not_like: (actual, expected) =>
      actual !== null && !matches(actual, toText(expected) ?? ""),
  };
}

function toUniques(uniques: undefined | Uniques, ids: string[]) {
  return uniques
    ? ids.filter((id) => uniques.has(id)).map((id) => uniques.get(id))
    : ids;
}

function rewriteCondition(
  context: Context,
  resolution: Resolution,
  path: string,
  condition: Document,
) {
  const tests = createTests();
  const ids = [...context.remote.keys()];

  const uniques = resolution.target === "id" ? context.uniques : undefined;
  const target = uniques ? context.input.unique : resolution.target;

  return {
    and: Object.entries(condition).map(([operator, expected]) => {
      const test = tests[operator];
      if (!test) throw new QueryError([{ path: path }]);

      const included = {
        [target]: {
          in: toUniques(
            uniques,
            ids.filter((id) =>
              test(
                context.remote.get(id)?.[resolution.field] ?? null,
                expected,
              ),
            ),
          ),
        },
      };

      return test(null, expected)
        ? { or: [included, { [target]: { not_in: toUniques(uniques, ids) } }] }
        : included;
    }),
  };
}

function rewriteWhere(
  context: Context,
  collection: CollectionSlug,
  where: Where,
  versions: boolean,
): Where {
  return {
    and: Object.entries(where).map(([key, value]) => {
      if ((key === "and" || key === "or") && Array.isArray(value))
        return {
          [key]: value.map((item: Where) =>
            rewriteWhere(context, collection, item, versions),
          ),
        };

      if (!isDocument(value)) return { [key]: value };

      const resolution = resolve(
        context.payload,
        context.input,
        collection,
        key,
        versions,
      );

      return resolution
        ? rewriteCondition(context, resolution, key, value)
        : { [key]: value };
    }),
  };
}

function rewriteRemoteWhere(
  context: Context,
  collection: CollectionSlug,
  where: undefined | Where,
  versions: boolean,
) {
  return where &&
    hasRemoteWhere(context.payload, context.input, collection, where, versions)
    ? rewriteWhere(context, collection, where, versions)
    : where;
}

function pluck(value: unknown, path: string) {
  return path
    .split(".")
    .reduce<unknown[]>(
      (values, segment) =>
        values.flatMap((item) =>
          isDocument(item) ? castArray(item[segment] ?? null) : [],
        ),
      [value],
    );
}

function unwrap(value: unknown, field: FlattenedField) {
  return field.type === "join" && isDocument(value)
    ? castArray(value.docs)
    : [value];
}

function mergePopulate(paths: PathToQuery[]) {
  return paths
    .slice(1)
    .flatMap((entry) =>
      entry.collectionSlug
        ? [{ [entry.collectionSlug]: zipObjectDeep([entry.path], [true]) }]
        : [],
    )
    .reduce<PopulateType>((populate, select) => toMerged(populate, select), {});
}

async function fetchPopulated(
  context: Context,
  collection: CollectionSlug,
  ids: string[],
  paths: PathToQuery[],
  versions: boolean,
  draft: boolean,
) {
  const options = {
    collection: collection,
    depth: paths.length - 1,
    overrideAccess: true,
    pagination: false,
    populate: mergePopulate(paths),
    req: context.req,
    sort: "id",
    trash: true,
    where: { id: { in: ids } },
  } as const;

  const { docs } = versions
    ? await context.payload.findVersions(options)
    : await context.payload.find({
        ...options,
        draft: draft,
        joins: Object.fromEntries(
          paths
            .filter(
              (entry) =>
                entry.field.type === "join" &&
                entry.collectionSlug === collection,
            )
            .map((entry) => [entry.path, { limit: 0 }]),
        ) as JoinQuery,
      });

  return new Map(docs.map((doc) => [String(doc.id), doc]));
}

async function collect(
  context: Context,
  collection: CollectionSlug,
  ids: string[],
  path: string,
  versions: boolean,
  draft: boolean,
) {
  const paths = resolvePaths(context.payload, collection, path, versions);
  if (paths.some((entry) => entry.invalid))
    throw new QueryError([{ path: path }]);

  const docs = await fetchPopulated(
    context,
    collection,
    ids,
    paths,
    versions,
    draft,
  );

  return ids.map((id) => {
    const values = paths.reduce<unknown[]>(
      (current, entry) =>
        current
          .flatMap((value) => pluck(value, entry.path))
          .flatMap((value) => unwrap(value, entry.field)),
      [docs.get(id)],
    );

    return values.length > 0 ? values : [null];
  });
}

function compareValues(order: Key["order"]) {
  return (a: unknown, b: unknown) => {
    if (a === b) return 0;
    if (a === null || a === undefined) return order === "asc" ? 1 : -1;
    if (b === null || b === undefined) return order === "asc" ? -1 : 1;

    const result =
      typeof a === "string" && typeof b === "string"
        ? compareText(a, b)
        : Math.sign(Number(a) - Number(b));

    return order === "asc" ? result : -result;
  };
}

async function sortIdentifiers(
  context: Context,
  collection: CollectionSlug,
  ids: string[],
  keys: Key[],
  versions: boolean,
  draft: boolean,
) {
  const columns = await Promise.all(
    keys.map(async (key) =>
      (await collect(context, collection, ids, key.path, versions, draft)).map(
        (values) => values.toSorted(compareValues(key.order))[0] ?? null,
      ),
    ),
  );

  return ids
    .map((id, index) => ({ id: id, index: index }))
    .toSorted(
      (a, b) =>
        keys.reduce(
          (result, key, column) =>
            result ||
            compareValues(key.order)(
              columns[column]?.[a.index],
              columns[column]?.[b.index],
            ),
          0,
        ) || a.index - b.index,
    )
    .map(({ id }) => id);
}

function createPaging(
  limit: number | undefined,
  page: number | undefined,
  pagination: boolean | undefined,
  total: number,
) {
  const paginated = pagination !== false && limit !== 0;

  return {
    limit: limit ?? (paginated ? constants.limits.default : 0),
    page: page || 1,
    pagination: paginated,
    total: total,
  };
}

function slicePage<T>(items: T[], paging: Paging) {
  return paging.pagination
    ? items.slice((paging.page - 1) * paging.limit, paging.page * paging.limit)
    : items;
}

function describePage(paging: Paging) {
  const paginated = paging.pagination && paging.total > 0;
  const totalPages = paginated ? Math.ceil(paging.total / paging.limit) : 1;
  const hasNextPage = paginated && totalPages > paging.page;
  const hasPrevPage = paginated && paging.page > 1;

  return {
    hasNextPage: hasNextPage,
    hasPrevPage: hasPrevPage,
    limit: paging.limit,
    nextPage: hasNextPage ? paging.page + 1 : null,
    page: paging.page,
    pagingCounter: paginated ? (paging.page - 1) * paging.limit + 1 : 1,
    prevPage: hasPrevPage ? paging.page - 1 : null,
    totalDocs: paging.total,
    totalPages: totalPages,
  };
}

function isVersionsQuery(query: Query) {
  return !("draft" in query) && !("joins" in query);
}

async function fetchAll(
  context: Context,
  collection: CollectionSlug,
  query: Query,
  where: undefined | Where,
  keys: Key[],
  versions: boolean,
) {
  const options = {
    collection: collection,
    depth: 0,
    overrideAccess: query.overrideAccess === true,
    pagination: false,
    req: context.req,
    sort: serializeSort(keys),
    trash: query.trash === true,
    where: where,
  } as const;

  const { docs } = versions
    ? await context.payload.findVersions(options)
    : await context.payload.find({
        ...options,
        draft: query.draft === true,
      });

  return docs as Document[];
}

async function fetchUniques(input: RemoteFieldsInput, req: PayloadRequest) {
  const remote = await loadRemote(input, req);

  const { docs } = await req.payload.find({
    collection: input.collection,
    depth: 0,
    overrideAccess: true,
    pagination: false,
    req: req,
    select: { [input.unique]: true },
    where: { id: { in: [...remote.keys()] } },
  });

  return new Map(docs.map((doc) => [String(doc.id), get(doc, input.unique)]));
}

function loadUniques(input: RemoteFieldsInput, req: PayloadRequest) {
  const store = getStore(input, req);
  const uniques = store.uniques ?? fetchUniques(input, req);

  store.uniques = uniques;
  return uniques;
}

async function createContext(input: RemoteFieldsInput, req: PayloadRequest) {
  return {
    input: input,
    payload: req.payload,
    remote: await loadRemote(input, req),
    req: req,
  };
}

function listJoins(payload: Payload, collection: CollectionSlug) {
  return Object.values(payload.collections[collection].config.joins).flat();
}

function parseJoinSort(
  payload: Payload,
  collection: CollectionSlug,
  field: JoinField,
  join: Join | undefined,
) {
  return parseSort(
    join?.sort ??
      field.defaultSort ??
      payload.collections[collection].config.defaultSort,
  );
}

function hasRemoteJoins(
  payload: Payload,
  input: RemoteFieldsInput,
  collection: CollectionSlug,
  joins: Joins | undefined,
) {
  return (
    joins !== false &&
    listJoins(payload, collection).some(({ field, joinPath }) => {
      const join = joins?.[joinPath];
      if (join === false || typeof field.collection !== "string") return false;

      const keys = parseJoinSort(payload, field.collection, field, join);

      return (
        hasRemoteWhere(payload, input, field.collection, join?.where, false) ||
        findLastRemote(payload, input, field.collection, keys, false) >= 0
      );
    })
  );
}

async function rewriteJoins(
  context: Context,
  collection: CollectionSlug,
  joins: Joins | undefined,
): Promise<JoinsRewrite> {
  if (joins === false) return { joins: joins, restores: [] };

  const entries = await Promise.all(
    listJoins(context.payload, collection).map(async ({ field, joinPath }) => {
      const join = joins?.[joinPath];
      if (join === false || typeof field.collection !== "string")
        return { join: join, path: joinPath, restores: [] };

      const where = rewriteRemoteWhere(
        field.collection === context.input.collection
          ? {
              ...context,
              uniques: await loadUniques(context.input, context.req),
            }
          : context,
        field.collection,
        join?.where,
        false,
      );

      const keys = parseJoinSort(
        context.payload,
        field.collection,
        field,
        join,
      );
      const last = findLastRemote(
        context.payload,
        context.input,
        field.collection,
        keys,
        false,
      );

      if (last < 0)
        return {
          join: join && { ...join, where: where },
          path: joinPath,
          restores: [],
        };

      return {
        join: {
          ...join,
          limit: 0,
          page: 1,
          sort: serializeSort(keys.slice(last + 1)),
          where: where,
        },
        path: joinPath,
        restores: [
          {
            collection: field.collection,
            keys: keys.slice(0, last + 1),
            kind: "join",
            limit:
              join?.limit ?? field.defaultLimit ?? constants.limits.default,
            page: join?.page ?? 1,
            path: joinPath,
          } satisfies Restore,
        ],
      };
    }),
  );

  return {
    joins: {
      ...joins,
      ...Object.fromEntries(entries.map(({ join, path }) => [path, join])),
    },
    restores: entries.flatMap(({ restores }) => restores),
  };
}

async function rewriteDocuments(
  context: Context,
  collection: CollectionSlug,
  query: Query,
  keys: Key[],
  versions: boolean,
) {
  const rewritten = rewriteRemoteWhere(
    context,
    collection,
    query.where,
    versions,
  );

  const joined = await rewriteJoins(context, collection, query.joins);
  const last = findLastRemote(
    context.payload,
    context.input,
    collection,
    keys,
    versions,
  );

  if (last < 0)
    return {
      args: { ...query, joins: joined.joins, where: rewritten },
      restores: joined.restores,
    };

  const docs = await fetchAll(
    context,
    collection,
    query,
    rewritten,
    keys.slice(last + 1),
    versions,
  );

  const sorted = await sortIdentifiers(
    context,
    collection,
    docs.map((doc) => String(doc.id)),
    keys.slice(0, last + 1),
    versions,
    query.draft === true,
  );

  const paging = createPaging(
    query.limit,
    query.page,
    query.pagination,
    sorted.length,
  );
  const ids = slicePage(sorted, paging);

  return {
    args: {
      ...query,
      joins: joined.joins,
      limit: undefined,
      page: undefined,
      pagination: false,
      sort: "id",
      where: { id: { in: ids } },
    },
    restores: [
      { ids: ids, kind: "documents", paging: paging } satisfies Restore,
      ...joined.restores,
    ],
  };
}

function findPlaceholder(payload: Payload, collection: CollectionSlug) {
  return payload.collections[collection].config.flattenedFields.find(
    (field) =>
      sortableFieldTypes.includes(field.type) &&
      !("virtual" in field && field.virtual) &&
      !field.hidden &&
      !field.access?.read,
  )?.name;
}

async function rewriteDistinct(
  context: Context,
  collection: CollectionSlug,
  query: Query,
  field: string,
  keys: Key[],
) {
  const rewritten = rewriteRemoteWhere(context, collection, query.where, false);

  const remote =
    resolve(context.payload, context.input, collection, field, false) !==
      undefined ||
    findLastRemote(context.payload, context.input, collection, keys, false) >=
      0;

  if (!remote) return { args: { ...query, where: rewritten }, restores: [] };

  const placeholder = findPlaceholder(context.payload, collection);
  if (placeholder === undefined) throw new QueryError([{ path: field }]);

  const docs = await fetchAll(context, collection, query, rewritten, [], false);

  const sorted = await sortIdentifiers(
    context,
    collection,
    docs.map((doc) => String(doc.id)),
    keys,
    false,
    query.draft === true,
  );

  const values = uniq(
    (
      await collect(
        context,
        collection,
        sorted,
        field,
        false,
        query.draft === true,
      )
    ).flat(),
  );

  const paging = createPaging(
    query.limit,
    query.page,
    Boolean(query.limit),
    values.length,
  );

  return {
    args: {
      ...query,
      field: placeholder,
      sort: placeholder,
      where: { id: { exists: false } },
    },
    restores: [
      {
        field: field,
        kind: "distinct",
        paging: paging,
        values: slicePage(values, paging),
      } satisfies Restore,
    ],
  };
}

function rewriteQuery(input: RemoteFieldsInput) {
  return (async ({ args, collection: config, operation, req }) => {
    const { payload } = req;
    const collection = config.slug;
    const query = args as Query;
    const { where } = query;

    const versions =
      operation === "countVersions" ||
      (operation === "read" && isVersionsQuery(query));
    const remoteWhere = hasRemoteWhere(
      payload,
      input,
      collection,
      where,
      versions,
    );

    switch (operation) {
      case "count":
      case "countVersions":
      case "delete":
      case "update": {
        if (!remoteWhere) return args;

        const context = await createContext(input, req);
        return {
          ...args,
          where: rewriteRemoteWhere(context, collection, where, versions),
        };
      }

      case "read": {
        const defaultSort =
          query.id === undefined && !versions ? config.defaultSort : undefined;
        const keys = parseSort(query.sort ?? defaultSort);
        const remoteSort =
          query.id === undefined &&
          findLastRemote(payload, input, collection, keys, versions) >= 0;
        const remoteJoins = hasRemoteJoins(
          payload,
          input,
          collection,
          query.joins,
        );

        if (!remoteWhere && !remoteJoins && !remoteSort) return args;

        const context = await createContext(input, req);
        const result = await rewriteDocuments(
          context,
          collection,
          query,
          keys,
          versions,
        );

        getStore(input, req).restores.set(result.args, result.restores);
        return result.args as typeof args;
      }

      case "readDistinct": {
        const { field } = query;
        if (field === undefined) return args;

        const keys = parseSort(query.sort ?? field);
        const remote =
          remoteWhere ||
          resolve(payload, input, collection, field, false) !== undefined ||
          findLastRemote(payload, input, collection, keys, false) >= 0;

        if (!remote) return args;

        const context = await createContext(input, req);
        const result = await rewriteDistinct(
          context,
          collection,
          query,
          field,
          keys,
        );

        getStore(input, req).restores.set(result.args, result.restores);
        return result.args as typeof args;
      }

      default:
        return args;
    }
  }) satisfies CollectionBeforeOperationHook;
}

async function restoreJoin(
  context: Context,
  doc: Document,
  restore: JoinRestore,
) {
  const join = get(doc, restore.path);
  if (!isDocument(join) || !Array.isArray(join.docs)) return doc;

  const items = join.docs as unknown[];
  const order = await sortIdentifiers(
    context,
    restore.collection,
    identifyAll(items),
    restore.keys,
    false,
    false,
  );

  const sorted = order.map((id) => items.find((item) => identify(item) === id));
  const start = (restore.page - 1) * restore.limit;
  const end = restore.limit === 0 ? undefined : start + restore.limit;

  return setPath(doc, restore.path, {
    ...join,
    docs: sorted.slice(start, end),
    hasNextPage: end !== undefined && sorted.length > end,
  });
}

function restoreDistinct(result: Document, restore: DistinctRestore) {
  return {
    ...result,
    ...describePage(restore.paging),
    values: restore.values.map((value) => ({ [restore.field]: value })),
  };
}

function restoreDocuments(result: Document, restore: DocumentsRestore) {
  const docs = Array.isArray(result.docs) ? (result.docs as Document[]) : [];

  return {
    ...result,
    ...describePage(restore.paging),
    docs: restore.ids
      .map((id) => docs.find((doc) => String(doc.id) === id))
      .filter((doc) => doc !== undefined),
  };
}

async function restoreJoins(
  context: Context,
  result: Document,
  restore: JoinRestore,
) {
  return Array.isArray(result.docs)
    ? {
        ...result,
        docs: await Promise.all(
          (result.docs as Document[]).map((doc) =>
            restoreJoin(context, doc, restore),
          ),
        ),
      }
    : restoreJoin(context, result, restore);
}

async function applyRestore(
  context: Context,
  result: Document,
  restore: Restore,
) {
  switch (restore.kind) {
    case "distinct":
      return restoreDistinct(result, restore);

    case "documents":
      return restoreDocuments(result, restore);

    case "join":
      return restoreJoins(context, result, restore);
  }
}

function restoreResult(input: RemoteFieldsInput) {
  return (async ({ args, req, result }) => {
    const pending = getStore(input, req).restores.get(args);
    if (!pending || pending.length === 0) return result;

    const context = await createContext(input, req);

    return await pending.reduce<Promise<Document>>(
      async (previous, restore) =>
        applyRestore(context, await previous, restore),
      Promise.resolve(result as Document),
    );
  }) satisfies CollectionAfterOperationHook;
}

function fillData(input: RemoteFieldsInput) {
  return (async ({ args, operation, req }) => {
    const query = args as Query;
    const data = isDocument(query.data) ? query.data : undefined;

    const id = toIdentifier(
      operation === "create"
        ? data?.id
        : operation === "update"
          ? query.id
          : undefined,
    );

    if (id === undefined || data === undefined) return args;

    const document = (await loadRemote(input, req)).get(id);

    if (!document && operation === "create")
      throw new ValidationError(
        {
          collection: input.collection,
          errors: [{ message: req.t("error:notFound"), path: "id" }],
        },
        req.t,
      );

    return document ? { ...args, data: { ...data, ...document } } : args;
  }) satisfies CollectionBeforeOperationHook;
}

function fillValue(input: RemoteFieldsInput, field: string) {
  return (async ({ data, req }) => {
    const id = identify(data);
    if (id === undefined) return null;

    return (await loadRemote(input, req)).get(id)?.[field] ?? null;
  }) satisfies FieldHook;
}

function restrictAccess(input: RemoteFieldsInput, access: Access | undefined) {
  return (async (args) => {
    const result = access ? await access(args) : Boolean(args.req.user);
    if (typeof result === "boolean") return result;

    const values = [...(await loadUniques(input, args.req)).values()];

    return { and: [result, { [input.unique]: { in: values } }] };
  }) satisfies Access;
}

function fillVersion(input: RemoteFieldsInput, remote: Remote, doc: unknown) {
  return isDocument(doc) && isDocument(doc.version)
    ? {
        ...doc,
        version: {
          ...doc.version,
          ...Object.fromEntries(
            input.fields.map((field) => [
              field,
              lookup(remote, doc.parent)?.[field] ?? null,
            ]),
          ),
        },
      }
    : doc;
}

function fillVersions(input: RemoteFieldsInput) {
  return (async ({ operation, req, result }) => {
    if (operation !== "findVersions" && operation !== "findVersionByID")
      return result;

    const remote = await loadRemote(input, req);
    const output = result as unknown;

    return isDocument(output) && Array.isArray(output.docs)
      ? {
          ...output,
          docs: output.docs.map((doc) => fillVersion(input, remote, doc)),
        }
      : fillVersion(input, remote, output);
  }) satisfies CollectionAfterOperationHook;
}

function clearValue() {
  return (() => null) satisfies FieldHook;
}

function extendField(input: RemoteFieldsInput, field: Field) {
  return "name" in field &&
    field.type !== "ui" &&
    input.fields.includes(field.name)
    ? {
        ...field,

        hooks: {
          ...field.hooks,

          afterRead: [
            ...(field.hooks?.afterRead ?? []),
            fillValue(input, field.name),
          ],

          beforeChange: [...(field.hooks?.beforeChange ?? []), clearValue()],
        },
      }
    : field;
}

export function extendCollection(
  input: RemoteFieldsInput,
  collection: CollectionConfig,
) {
  const target = collection.slug === input.collection;

  return {
    ...collection,

    access: target
      ? {
          ...collection.access,
          read: restrictAccess(input, collection.access?.read),
        }
      : collection.access,

    fields: target
      ? collection.fields.map((field) => extendField(input, field))
      : collection.fields,

    hooks: {
      ...collection.hooks,

      afterOperation: [
        ...(collection.hooks?.afterOperation ?? []),
        ...(target ? [fillVersions(input)] : []),
        restoreResult(input),
      ],

      beforeOperation: [
        ...(collection.hooks?.beforeOperation ?? []),
        ...(target ? [fillData(input)] : []),
        rewriteQuery(input),
      ],
    },
  };
}
