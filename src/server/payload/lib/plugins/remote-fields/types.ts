import type {
  CollectionSlug,
  Payload,
  PayloadRequest,
  Plugin,
  Sort,
  Where,
} from "payload";

export type Context = {
  input: RemoteFieldsInput;
  payload: Payload;
  remote: Remote;
  req: PayloadRequest;
  uniques?: Uniques;
};

export type DistinctRestore = {
  field: string;
  kind: "distinct";
  paging: Paging;
  values: unknown[];
};

export type Document = { [key: string]: unknown };

export type DocumentsRestore = {
  ids: string[];
  kind: "documents";
  paging: Paging;
};

export type Join = {
  count?: boolean;
  limit?: number;
  page?: number;
  sort?: Sort;
  where?: Where;
};

export type JoinRestore = {
  collection: CollectionSlug;
  keys: Key[];
  kind: "join";
  limit: number;
  page: number;
  path: string;
};

export type Joins = false | { [key: string]: false | Join | undefined };

export type JoinsRewrite = {
  joins: Joins | undefined;
  restores: Restore[];
};

export type Key = {
  order: "asc" | "desc";
  path: string;
};

export type Paging = {
  limit: number;
  page: number;
  pagination: boolean;
  total: number;
};

export type Query = {
  data?: unknown;
  draft?: boolean;
  field?: string;
  id?: number | string;
  joins?: Joins;
  limit?: number;
  overrideAccess?: boolean;
  page?: number;
  pagination?: boolean;
  sort?: Sort;
  trash?: boolean;
  where?: Where;
};

export type Remote = Map<string, RemoteDocument>;

export type RemoteDocument = { [key: string]: RemoteValue };

export type RemoteDocuments = { [id: string]: RemoteDocument };

export type RemoteLoadOutput = {
  documents: RemoteDocuments;
};

export type RemoteValue = null | string;

export type Resolution = {
  field: string;
  target: string;
};

export type Restore = DistinctRestore | DocumentsRestore | JoinRestore;

export type Store = {
  documents?: Promise<Remote>;
  restores: WeakMap<object, Restore[]>;
  uniques?: Promise<Uniques>;
};

export type Test = (actual: RemoteValue, expected: unknown) => boolean;

export type Tests = { [key: string]: Test };

export type Uniques = Map<string, unknown>;

export type RemoteFieldsInput = {
  collection: CollectionSlug;
  fields: string[];
  load: () => Promise<RemoteLoadOutput>;
  unique: string;
};

export type RemoteFieldsOutput = Plugin;
