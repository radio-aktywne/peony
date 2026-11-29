import type { PropsWithChildren, ReactNode } from "react";
import type { Simplify } from "type-fest";

export type PathParameters<KeysType extends string = never> = Simplify<
  {
    [
      KeyType in KeysType as KeyType extends `...${infer CatchAllKeyType}`
        ? CatchAllKeyType
        : never
    ]: string[];
  } & {
    [
      KeyType in KeysType as KeyType extends `...${string}` | `[...${string}]`
        ? never
        : KeyType
    ]: string;
  } & {
    [
      KeyType in KeysType as KeyType extends `[...${infer OptionalCatchAllKeyType}]`
        ? OptionalCatchAllKeyType
        : never
    ]?: string[];
  }
>;

export type QueryParameters<KeysType extends string = never> = {
  [KeyType in KeysType]?: string | string[];
};

export type Slots<KeysType extends string = never> = {
  [Key in KeysType]: ReactNode;
};

export type LayoutInput<
  PathParametersKeysType extends string = never,
  SlotsKeysType extends string = never,
> = Simplify<
  PropsWithChildren<
    Slots<SlotsKeysType> & {
      params: Promise<PathParameters<PathParametersKeysType>>;
    }
  >
>;

export type NotFoundInput = object;

export type PageInput<
  PathParametersKeysType extends string = never,
  QueryParametersKeysType extends string = never,
> = {
  params: Promise<PathParameters<PathParametersKeysType>>;
  searchParams: Promise<QueryParameters<QueryParametersKeysType>>;
};

export type RouteInput<PathParametersKeysType extends string = never> = {
  params: Promise<PathParameters<PathParametersKeysType>>;
};

export type PageMetadataInput<
  PathParametersKeysType extends string = never,
  QueryParametersKeysType extends string = never,
> = {
  params: Promise<PathParameters<PathParametersKeysType>>;
  searchParams: Promise<QueryParameters<QueryParametersKeysType>>;
};

export type LayoutViewportInput<PathParametersKeysType extends string = never> =
  {
    params: Promise<PathParameters<PathParametersKeysType>>;
  };
