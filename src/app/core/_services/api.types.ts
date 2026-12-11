/**
 * Types that check hand-written API URLs, JSON:API types and relationship names against the generated OpenAPI code.
 *
 * The generated zod module only holds values, so `typeof Z` lists every schema the spec defines. Their names follow
 * the server's operationIds: the HTTP method, then the path below /api/v2/ui/ in PascalCase, then the part of the
 * operation, e.g. GET /api/v2/ui/hashtypes/{id} is zGetHashtypesByIdResponse. Helper operations keep their segment,
 * e.g. POST /api/v2/helper/abortChunk is zPostHelperAbortChunkBody. Nothing here exists at runtime.
 */
import type * as Z from '@generated/api/zod';
import type { z } from 'zod';

type Schemas = typeof Z;

/** 'agents/count' becomes 'AgentsCount' */
type Pascal<S extends string> = S extends `${infer Head}/${infer Tail}`
  ? `${Capitalize<Head>}${Pascal<Tail>}`
  : Capitalize<S>;

/** The operation name of a /ui URL, e.g. 'Hashtypes' for '/ui/hashtypes' */
type OperationName<U extends string> = U extends `/ui/${infer Path}` ? Pascal<Path> : never;

/** Whether a schema exists; a name built from a URL that is not a /ui URL is never and does not exist */
type Has<Name extends string> = [Name] extends [never] ? false : [Name] extends [keyof Schemas] ? true : false;

/** The JSON:API type of the resource objects or identifiers in a schema's data, never if the schema has none */
type DataTypeOf<Name extends string> =
  Has<Name> extends true
    ? Name extends keyof Schemas
      ? z.infer<Schemas[Name]> extends { data: Array<{ type: infer T extends string }> }
        ? T
        : never
      : never
    : never;

/** A /ui URL the spec has a GET operation for, never for any other URL */
export type UiUrl<U extends string> = Has<`zGet${OperationName<U>}Response`> extends true ? U : never;

/** The JSON:API type of the resources a /ui collection serves, never for an endpoint without resources */
export type ResourceTypeOf<U extends string> = DataTypeOf<`zGet${OperationName<U>}Response`>;

/** The GlobalService operations on a collection URL */
export type ServiceMethod = 'getAll' | 'get' | 'create' | 'update' | 'delete' | 'bulkUpdate' | 'bulkDelete';

/** The GlobalService operations the spec allows on a /ui URL */
export type MethodsOf<U extends string> =
  | (Has<`zGet${OperationName<U>}Response`> extends true ? 'getAll' : never)
  | (Has<`zGet${OperationName<U>}ByIdResponse`> extends true ? 'get' : never)
  | (Has<`zPost${OperationName<U>}Body`> extends true ? 'create' : never)
  | (Has<`zPatch${OperationName<U>}ByIdBody`> extends true ? 'update' : never)
  | (Has<`zDelete${OperationName<U>}ByIdResponse`> extends true ? 'delete' : never)
  | (Has<`zPatch${OperationName<U>}Body`> extends true ? 'bulkUpdate' : never)
  | (Has<`zDelete${OperationName<U>}Body`> extends true ? 'bulkDelete' : never);

/** Relationship names of a /ui URL that accept the method, e.g. 'pretasks' for POST on '/ui/supertasks' */
export type RelationshipOf<
  U extends string,
  M extends 'Get' | 'Post' | 'Patch' | 'Delete'
> = keyof Schemas extends infer Name
  ? Name extends `z${M}${OperationName<U>}ByIdRelationships${infer Relationship}${'Body' | 'Response'}`
    ? Uncapitalize<Relationship>
    : never
  : never;

/** Related resources that can be fetched below a /ui URL, e.g. 'hashtypes' for '/ui/crackers/{id}/hashtypes' */
export type RelatedOf<U extends string> = keyof Schemas extends infer Name
  ? Name extends `zGet${OperationName<U>}ById${infer Related}Response`
    ? Related extends '' | `Relationships${string}`
      ? never
      : Uncapitalize<Related>
    : never
  : never;

/** The JSON:API type of the resource identifiers a relationship takes, e.g. 'user' for 'userMembers' */
export type RelatedTypeOf<U extends string, R extends string> =
  Has<`zPost${OperationName<U>}ByIdRelationships${Capitalize<R>}Body`> extends true
    ? DataTypeOf<`zPost${OperationName<U>}ByIdRelationships${Capitalize<R>}Body`>
    : DataTypeOf<`zDelete${OperationName<U>}ByIdRelationships${Capitalize<R>}Body`>;

/**
 * Accepts every URL that is not a literal /ui URL, so configs held in variables of the general type stay unchecked.
 * For a literal /ui URL, the operation has to exist in the spec.
 */
export type Allow<U extends string, M extends ServiceMethod> = string extends U
  ? unknown
  : U extends `/ui/${string}`
    ? M extends MethodsOf<U>
      ? unknown
      : { error: `${U} does not support ${M}` }
    : unknown;

/** Relationship names allowed for a config, any string when its URL is not a literal /ui URL */
export type RelationshipName<U extends string, M extends 'Get' | 'Post' | 'Patch' | 'Delete'> = string extends U
  ? string
  : U extends `/ui/${string}`
    ? RelationshipOf<U, M>
    : string;

/** Related resource names allowed for a config, any string when its URL is not a literal /ui URL */
export type RelatedName<U extends string> = string extends U
  ? string
  : U extends `/ui/${string}`
    ? RelatedOf<U>
    : string;

/** Resource identifiers a relationship request carries */
export interface RelationshipData<T extends string = string> {
  data: { type: T; id: number }[];
}

/** The relationship data a relationship of a config takes, unchecked when its URL is not a literal /ui URL */
export type RelationshipDataOf<U extends string, R extends string> = string extends U
  ? RelationshipData
  : U extends `/ui/${string}`
    ? RelationshipData<RelatedTypeOf<U, R>>
    : RelationshipData;

type HttpVerb = 'Get' | 'Post' | 'Patch' | 'Delete' | 'Head';

/** The operation an operation schema belongs to, e.g. 'AbortChunk' for 'AbortChunkBody' */
type OperationOf<Rest extends string> = Rest extends `${infer Operation}Response`
  ? Operation
  : Rest extends `${infer Operation}Body`
    ? Operation
    : Rest extends `${infer Operation}Query`
      ? Operation
      : Rest extends `${infer Operation}Path`
        ? Operation
        : Rest extends `${infer Operation}Headers`
          ? Operation
          : never;

/**
 * Helpers below /api/v2/helper/ that accept the method, e.g. 'currentUser' for 'Patch'. The upload helper's
 * /importFile/{id} routes are left out, they are not called through the GlobalService helper methods.
 */
export type HelperFor<M extends HttpVerb> = keyof Schemas extends infer Name
  ? Name extends `z${M}Helper${infer Rest}`
    ? OperationOf<Rest> extends `${string}ById${string}`
      ? never
      : Uncapitalize<OperationOf<Rest>>
    : never
  : never;

/** Every helper below /api/v2/helper/ */
export type HelperEndpoint = HelperFor<HttpVerb>;

/** The include names a query schema lists, never when the operation takes no include */
type IncludeListOf<Name extends string> =
  Has<Name> extends true
    ? Name extends keyof Schemas
      ? NonNullable<z.infer<Schemas[Name]> extends { include?: infer List } ? List : never> extends Array<infer Include>
        ? Include
        : never
      : never
    : never;

/** Relationships a GET on a /ui URL accepts in ?include=, for the collection ('getAll') or one resource ('get') */
export type IncludeOf<U extends string, M extends 'getAll' | 'get' = 'getAll'> = IncludeListOf<
  M extends 'get' ? `zGet${OperationName<U>}ByIdQuery` : `zGet${OperationName<U>}Query`
>;

/**
 * Accepts the includes of a request when its URL is not a literal /ui URL or its includes are not literal (plain
 * `RequestParams`). Otherwise every include has to be one the spec lists for the operation.
 */
export type AllowIncludes<U extends string, Includes, M extends 'getAll' | 'get'> = string extends U
  ? unknown
  : U extends `/ui/${string}`
    ? [Includes] extends [never]
      ? unknown
      : string extends Includes
        ? unknown
        : [Exclude<Includes, IncludeOf<U, M>>] extends [never]
          ? unknown
          : { error: `${U} cannot include ${Exclude<Includes, IncludeOf<U, M>> & string}` }
    : unknown;

/** The input type of a request schema (optional where the schema has a default), never if the spec has none */
type InputOf<Name extends string> =
  Has<Name> extends true ? (Name extends keyof Schemas ? z.input<Schemas[Name]> : never) : never;

/** The attributes a create on a /ui URL accepts, from the spec's `<Model>Create` body */
export type CreateAttributesOf<U extends string> = string extends U
  ? Record<string, unknown>
  : InputOf<`zPost${OperationName<U>}Body`> extends { data: { attributes: infer A } }
    ? A
    : never;

/** The attributes an update of a single object on a /ui URL accepts, from the spec's `<Model>Patch` body */
export type UpdateAttributesOf<U extends string> = string extends U
  ? Record<string, unknown>
  : InputOf<`zPatch${OperationName<U>}ByIdBody`> extends { data: { attributes: infer A } }
    ? A
    : never;

/** The attributes a bulk update on a /ui URL accepts, from the spec's `<Model>PatchMultiple` body */
export type BulkUpdateAttributesOf<U extends string> = string extends U
  ? Record<string, unknown>
  : InputOf<`zPatch${OperationName<U>}Body`> extends { data: Array<{ attributes: infer A }> }
    ? A
    : never;

/** The body a POST helper accepts, e.g. `{ chunkId: number }` for 'abortChunk' */
export type HelperBodyOf<H extends string> = InputOf<`zPostHelper${Capitalize<H>}Body`>;

/** The query parameters a GET helper accepts, e.g. `{ task: number }` for 'getCracksOfTask' */
export type HelperQueryOf<H extends string> = InputOf<`zGetHelper${Capitalize<H>}Query`>;

/** The attributes a PATCH helper accepts, e.g. email and sessionLifetime for 'currentUser' */
export type HelperPatchAttributesOf<H extends string> =
  InputOf<`zPatchHelper${Capitalize<H>}Body`> extends { data: { attributes: infer A } } ? A : never;
