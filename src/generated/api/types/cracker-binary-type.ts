import type { ErrorResponse } from './common';
import type { CrackerBinaryListResponse } from './cracker-binary';
import type { TaskListResponse } from './task';

export type CrackerBinaryTypeCreate = {
  data: {
    type: 'crackerBinaryType';
    attributes: {
      typeName: string;
      /**
       * Whether crackers of this type support chunking. Hashtopolis only supports crackers that do, so a create sets it to true and ignores a value sent; an update stores the value sent.
       */
      isChunkingAvailable?: boolean | null;
    };
  };
};

export type CrackerBinaryTypePatch = {
  data: {
    type: 'crackerBinaryType';
    id: number;
    attributes: {
      isChunkingAvailable?: boolean | null;
      typeName?: string;
    };
  };
};

export type CrackerBinaryTypePatchMultiple = {
  data: Array<{
    id: number;
    type: 'crackerBinaryType';
    attributes: {
      isChunkingAvailable?: boolean | null;
      typeName?: string;
    };
  }>;
};

export type CrackerBinaryTypeDeleteMultiple = {
  data: Array<{
    id: number;
    type: 'crackerBinaryType';
  }>;
};

export type CrackerBinaryTypeResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  links: {
    self: string;
  };
  data: {
    id: number;
    type: 'crackerBinaryType';
    attributes: {
      typeName: string;
      /**
       * Whether crackers of this type support chunking. Hashtopolis only supports crackers that do, so a create sets it to true and ignores a value sent; an update stores the value sent.
       */
      isChunkingAvailable: boolean | null;
    };
    links: {
      self: string;
    };
    relationships: {
      crackerVersions: {
        links: {
          self: string;
          related: string;
        };
        data?: Array<{
          type: 'crackerBinary';
          id: number;
        }>;
      };
      tasks: {
        links: {
          self: string;
          related: string;
        };
        data?: Array<{
          type: 'task';
          id: number;
        }>;
      };
    };
  };
  included?: Array<
    | {
        id: number;
        type: 'crackerBinary';
        attributes: {
          crackerBinaryTypeId: number;
          version: string;
          /**
           * External http/https url where the agent downloads the binary archive from. The server keeps a local copy of the archive for later analysis: on creation it is downloaded from this url, and changing the url re-downloads it from the new url. The creation or change is rejected if that download fails or the archive is not a valid 7z file. Mutually exclusive with sourceType: when the archive is uploaded with sourceType, this url is set automatically to the download endpoint of this server and cannot be changed afterwards.
           */
          downloadUrl: string | null;
          binaryName: string;
          /**
           * Filename of the locally stored 7z archive, null when the binary is downloaded from the downloadUrl. Cannot be provided.
           */
          filename: string | null;
          /**
           * Access group containing this cracker binary. Required on creation; the requesting user must belong to the group. It can be changed only when the user belongs to both the current and new groups.
           */
          accessGroupId: number;
        };
      }
    | {
        id: number;
        type: 'task';
        attributes: {
          taskName: string;
          attackCmd: string;
          chunkTime: number;
          statusTimer: number;
          keyspace: number;
          keyspaceProgress: number;
          priority: number;
          maxAgents: number;
          /**
           * Six hex digits without a leading #, or null for no color. A create or update also accepts the digits with a leading #; any other string of up to 20 characters, an empty one included, means no color, and a longer string or a value that is not a string is refused with 400. Running a pretask or supertask copies the color of the pretask unchanged, so those tasks can hold other values.
           */
          color: string | null;
          isSmall: boolean;
          isCpuTask: boolean;
          useNewBench: boolean;
          skipKeyspace: number;
          crackerBinaryId: number;
          crackerBinaryTypeId: number | null;
          taskWrapperId: number;
          /**
           * Whether the task is archived; agents are not given archived tasks. A create with true creates the task and its wrapper archived.
           */
          isArchived: boolean;
          notes: string;
          staticChunks: number;
          chunkSize: number;
          forcePipe: boolean;
          preprocessorId: number;
          preprocessorCommand: string;
          totalAssignedAgents?: number;
          dispatched?: string;
          searched?: string;
          status?: 0 | 1 | 2 | 3 | 4;
          totalNumberOfChunks?: number;
          currentSpeed?: number;
          estimatedTime?: number;
          cprogress?: number;
          timeSpent?: number;
          cracked?: number;
        };
      }
  >;
};

export type CrackerBinaryTypePostPatchResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  links: {
    self: string;
  };
  data: {
    id: number;
    type: 'crackerBinaryType';
    attributes: {
      typeName: string;
      /**
       * Whether crackers of this type support chunking. Hashtopolis only supports crackers that do, so a create sets it to true and ignores a value sent; an update stores the value sent.
       */
      isChunkingAvailable: boolean | null;
    };
    links: {
      self: string;
    };
    relationships: {
      crackerVersions: {
        links: {
          self: string;
          related: string;
        };
        data?: Array<{
          type: 'crackerBinary';
          id: number;
        }>;
      };
      tasks: {
        links: {
          self: string;
          related: string;
        };
        data?: Array<{
          type: 'task';
          id: number;
        }>;
      };
    };
  };
  included?: Array<
    | {
        id: number;
        type: 'crackerBinary';
        attributes: {
          crackerBinaryTypeId: number;
          version: string;
          /**
           * External http/https url where the agent downloads the binary archive from. The server keeps a local copy of the archive for later analysis: on creation it is downloaded from this url, and changing the url re-downloads it from the new url. The creation or change is rejected if that download fails or the archive is not a valid 7z file. Mutually exclusive with sourceType: when the archive is uploaded with sourceType, this url is set automatically to the download endpoint of this server and cannot be changed afterwards.
           */
          downloadUrl: string | null;
          binaryName: string;
          /**
           * Filename of the locally stored 7z archive, null when the binary is downloaded from the downloadUrl. Cannot be provided.
           */
          filename: string | null;
          /**
           * Access group containing this cracker binary. Required on creation; the requesting user must belong to the group. It can be changed only when the user belongs to both the current and new groups.
           */
          accessGroupId: number;
        };
      }
    | {
        id: number;
        type: 'task';
        attributes: {
          taskName: string;
          attackCmd: string;
          chunkTime: number;
          statusTimer: number;
          keyspace: number;
          keyspaceProgress: number;
          priority: number;
          maxAgents: number;
          /**
           * Six hex digits without a leading #, or null for no color. A create or update also accepts the digits with a leading #; any other string of up to 20 characters, an empty one included, means no color, and a longer string or a value that is not a string is refused with 400. Running a pretask or supertask copies the color of the pretask unchanged, so those tasks can hold other values.
           */
          color: string | null;
          isSmall: boolean;
          isCpuTask: boolean;
          useNewBench: boolean;
          skipKeyspace: number;
          crackerBinaryId: number;
          crackerBinaryTypeId: number | null;
          taskWrapperId: number;
          /**
           * Whether the task is archived; agents are not given archived tasks. A create with true creates the task and its wrapper archived.
           */
          isArchived: boolean;
          notes: string;
          staticChunks: number;
          chunkSize: number;
          forcePipe: boolean;
          preprocessorId: number;
          preprocessorCommand: string;
          totalAssignedAgents?: number;
          dispatched?: string;
          searched?: string;
          status?: 0 | 1 | 2 | 3 | 4;
          totalNumberOfChunks?: number;
          currentSpeed?: number;
          estimatedTime?: number;
          cprogress?: number;
          timeSpent?: number;
          cracked?: number;
        };
      }
  >;
};

export type CrackerBinaryTypeListResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  links: {
    self: string;
    first: string;
    last: string | null;
    next: string | null;
    prev: string | null;
  };
  meta: {
    page: {
      total_elements: number;
    };
  };
  data: Array<{
    id: number;
    type: 'crackerBinaryType';
    attributes: {
      typeName: string;
      /**
       * Whether crackers of this type support chunking. Hashtopolis only supports crackers that do, so a create sets it to true and ignores a value sent; an update stores the value sent.
       */
      isChunkingAvailable: boolean | null;
    };
    links: {
      self: string;
    };
    relationships: {
      crackerVersions: {
        links: {
          self: string;
          related: string;
        };
        data?: Array<{
          type: 'crackerBinary';
          id: number;
        }>;
      };
      tasks: {
        links: {
          self: string;
          related: string;
        };
        data?: Array<{
          type: 'task';
          id: number;
        }>;
      };
    };
  }>;
  included?: Array<
    | {
        id: number;
        type: 'crackerBinary';
        attributes: {
          crackerBinaryTypeId: number;
          version: string;
          /**
           * External http/https url where the agent downloads the binary archive from. The server keeps a local copy of the archive for later analysis: on creation it is downloaded from this url, and changing the url re-downloads it from the new url. The creation or change is rejected if that download fails or the archive is not a valid 7z file. Mutually exclusive with sourceType: when the archive is uploaded with sourceType, this url is set automatically to the download endpoint of this server and cannot be changed afterwards.
           */
          downloadUrl: string | null;
          binaryName: string;
          /**
           * Filename of the locally stored 7z archive, null when the binary is downloaded from the downloadUrl. Cannot be provided.
           */
          filename: string | null;
          /**
           * Access group containing this cracker binary. Required on creation; the requesting user must belong to the group. It can be changed only when the user belongs to both the current and new groups.
           */
          accessGroupId: number;
        };
      }
    | {
        id: number;
        type: 'task';
        attributes: {
          taskName: string;
          attackCmd: string;
          chunkTime: number;
          statusTimer: number;
          keyspace: number;
          keyspaceProgress: number;
          priority: number;
          maxAgents: number;
          /**
           * Six hex digits without a leading #, or null for no color. A create or update also accepts the digits with a leading #; any other string of up to 20 characters, an empty one included, means no color, and a longer string or a value that is not a string is refused with 400. Running a pretask or supertask copies the color of the pretask unchanged, so those tasks can hold other values.
           */
          color: string | null;
          isSmall: boolean;
          isCpuTask: boolean;
          useNewBench: boolean;
          skipKeyspace: number;
          crackerBinaryId: number;
          crackerBinaryTypeId: number | null;
          taskWrapperId: number;
          /**
           * Whether the task is archived; agents are not given archived tasks. A create with true creates the task and its wrapper archived.
           */
          isArchived: boolean;
          notes: string;
          staticChunks: number;
          chunkSize: number;
          forcePipe: boolean;
          preprocessorId: number;
          preprocessorCommand: string;
          totalAssignedAgents?: number;
          dispatched?: string;
          searched?: string;
          status?: 0 | 1 | 2 | 3 | 4;
          totalNumberOfChunks?: number;
          currentSpeed?: number;
          estimatedTime?: number;
          cprogress?: number;
          timeSpent?: number;
          cracked?: number;
        };
      }
  >;
};

export type CrackerBinaryTypeCountResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  meta: {
    /**
     * Number of objects accessible to the current user matching the given filters
     */
    count: number;
    /**
     * Number of objects accessible to the current user without any filter applied, only present when `include_total=true` was requested
     */
    total_count?: number;
  };
  /**
   * Always empty: the count is reported under meta.
   */
  data: Array<{
    [key: string]: unknown;
  }>;
};

export type CrackerBinaryTypeRelationCrackerVersions = {
  data: Array<{
    type: 'crackerBinary';
    id: number;
  }>;
};

export type CrackerBinaryTypeRelationCrackerVersionsGetResponse = {
  data: Array<{
    type: 'crackerBinary';
    id: number;
  }>;
};

export type CrackerBinaryTypeRelationTasks = {
  data: Array<{
    type: 'task';
    id: number;
  }>;
};

export type CrackerBinaryTypeRelationTasksGetResponse = {
  data: Array<{
    type: 'task';
    id: number;
  }>;
};

export type DeleteCrackertypesData = {
  body: CrackerBinaryTypeDeleteMultiple;
  path?: never;
  query?: never;
  url: '/api/v2/ui/crackertypes';
};

export type DeleteCrackertypesErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
};

export type DeleteCrackertypesError = DeleteCrackertypesErrors[keyof DeleteCrackertypesErrors];

export type DeleteCrackertypesResponses = {
  /**
   * successfully deleted
   */
  204: void;
};

export type DeleteCrackertypesResponse = DeleteCrackertypesResponses[keyof DeleteCrackertypesResponses];

export type GetCrackertypesData = {
  body?: never;
  path?: never;
  query?: {
    /**
     * Pointer to paginate to retrieve the data after the object provided. Specify the `base64` encoded JSON string in a **uniquely identifiable** manner (e.g. object IDs), i.e. by using one (primary) or two (primary and secondary) fields that allow for **stable** sorting.
     *
     *
     * Format: `{"primary":{"someField": 123},"secondary":{"someOtherOptionalField": "Foo"}}`
     *
     *
     * Example: `{"primary":{"crackerBinaryTypeId": 123}}` -> `eyJwcmltYXJ5Ijp7ImNyYWNrZXJCaW5hcnlUeXBlSWQiOiAxMjN9fQ==`
     */
    'page[after]'?: string;
    /**
     * Pointer to paginate to retrieve the data before the object provided. Specify the `base64` encoded JSON string in a **uniquely identifiable** manner (e.g. object IDs), i.e. by using one (primary) or two (primary and secondary) fields that allow for **stable** sorting.
     *
     *
     * Format: `{"primary":{"someField": 123},"secondary":{"someOtherOptionalField": "Foo"}}`
     *
     *
     * Example: `{"primary":{"crackerBinaryTypeId": 123}}` -> `eyJwcmltYXJ5Ijp7ImNyYWNrZXJCaW5hcnlUeXBlSWQiOiAxMjN9fQ==`
     */
    'page[before]'?: string;
    /**
     * Amount of data to retrieve inside a single page
     */
    'page[size]'?: number;
    /**
     * Filters results using a query. Every key is an attribute name optionally suffixed with a comparison operator, e.g. `filter[crackerBinaryTypeId__gt]=200`.
     */
    filter?: {
      [key: string]: string;
    };
    /**
     * Attributes to sort by, comma separated and applied in order. Prefix an attribute with `-` to sort it descending. `id` stands for the primary key, and a related resource's attribute can be given as `<relationship>.<attribute>` (one level). Without the primary key in the list, it is added as the last sort key, so equal values keep a stable order.
     */
    sort?: Array<string>;
    /**
     * Relationships to include in the response, comma seperated. Possible options: crackerVersions, tasks
     */
    include?: Array<'crackerVersions' | 'tasks'>;
    /**
     * Computed fields to add to every `task` in the response, included ones as well.
     */
    'aggregate[task]'?: Array<
      | 'totalAssignedAgents'
      | 'dispatched'
      | 'searched'
      | 'status'
      | 'totalNumberOfChunks'
      | 'currentSpeed'
      | 'estimatedTime'
      | 'cprogress'
      | 'timeSpent'
      | 'cracked'
    >;
  };
  url: '/api/v2/ui/crackertypes';
};

export type GetCrackertypesErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
};

export type GetCrackertypesError = GetCrackertypesErrors[keyof GetCrackertypesErrors];

export type GetCrackertypesResponses = {
  /**
   * successful operation
   */
  200: CrackerBinaryTypeListResponse;
};

export type GetCrackertypesResponse = GetCrackertypesResponses[keyof GetCrackertypesResponses];

export type PatchCrackertypesData = {
  body: CrackerBinaryTypePatchMultiple;
  path?: never;
  query?: never;
  url: '/api/v2/ui/crackertypes';
};

export type PatchCrackertypesErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
  /**
   * Resource already exists
   */
  409: ErrorResponse;
};

export type PatchCrackertypesError = PatchCrackertypesErrors[keyof PatchCrackertypesErrors];

export type PatchCrackertypesResponses = {
  /**
   * successfully updated
   */
  204: void;
};

export type PatchCrackertypesResponse = PatchCrackertypesResponses[keyof PatchCrackertypesResponses];

export type PostCrackertypesData = {
  body: CrackerBinaryTypeCreate;
  path?: never;
  query?: never;
  url: '/api/v2/ui/crackertypes';
};

export type PostCrackertypesErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Resource already exists
   */
  409: ErrorResponse;
};

export type PostCrackertypesError = PostCrackertypesErrors[keyof PostCrackertypesErrors];

export type PostCrackertypesResponses = {
  /**
   * successful operation
   */
  201: CrackerBinaryTypePostPatchResponse;
};

export type PostCrackertypesResponse = PostCrackertypesResponses[keyof PostCrackertypesResponses];

export type GetCrackertypesCountData = {
  body?: never;
  path?: never;
  query?: {
    /**
     * Filters results using a query. Every key is an attribute name optionally suffixed with a comparison operator, e.g. `filter[crackerBinaryTypeId__gt]=200`.
     */
    filter?: {
      [key: string]: string;
    };
    /**
     * Also report the number of accessible objects without any filter applied, as `meta.total_count`
     */
    include_total?: boolean;
  };
  url: '/api/v2/ui/crackertypes/count';
};

export type GetCrackertypesCountErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
};

export type GetCrackertypesCountError = GetCrackertypesCountErrors[keyof GetCrackertypesCountErrors];

export type GetCrackertypesCountResponses = {
  /**
   * successful operation
   */
  200: CrackerBinaryTypeCountResponse;
};

export type GetCrackertypesCountResponse = GetCrackertypesCountResponses[keyof GetCrackertypesCountResponses];

export type GetCrackertypesByIdCrackerVersionsData = {
  body?: never;
  path: {
    id: number;
  };
  query?: {
    /**
     * Pointer to paginate to retrieve the data after the object provided. Specify the `base64` encoded JSON string in a **uniquely identifiable** manner (e.g. object IDs), i.e. by using one (primary) or two (primary and secondary) fields that allow for **stable** sorting.
     *
     *
     * Format: `{"primary":{"someField": 123},"secondary":{"someOtherOptionalField": "Foo"}}`
     *
     *
     * Example: `{"primary":{"crackerBinaryId": 123}}` -> `eyJwcmltYXJ5Ijp7ImNyYWNrZXJCaW5hcnlJZCI6IDEyM319`
     */
    'page[after]'?: string;
    /**
     * Pointer to paginate to retrieve the data before the object provided. Specify the `base64` encoded JSON string in a **uniquely identifiable** manner (e.g. object IDs), i.e. by using one (primary) or two (primary and secondary) fields that allow for **stable** sorting.
     *
     *
     * Format: `{"primary":{"someField": 123},"secondary":{"someOtherOptionalField": "Foo"}}`
     *
     *
     * Example: `{"primary":{"crackerBinaryId": 123}}` -> `eyJwcmltYXJ5Ijp7ImNyYWNrZXJCaW5hcnlJZCI6IDEyM319`
     */
    'page[before]'?: string;
    /**
     * Amount of data to retrieve inside a single page
     */
    'page[size]'?: number;
    /**
     * Filters results using a query. Every key is an attribute name optionally suffixed with a comparison operator, e.g. `filter[crackerBinaryId__gt]=200`.
     */
    filter?: {
      [key: string]: string;
    };
    /**
     * Attributes to sort by, comma separated and applied in order. Prefix an attribute with `-` to sort it descending. `id` stands for the primary key, and a related resource's attribute can be given as `<relationship>.<attribute>` (one level). Without the primary key in the list, it is added as the last sort key, so equal values keep a stable order.
     */
    sort?: Array<string>;
    /**
     * Relationships to include in the response, comma seperated. Possible options: crackerBinaryType, accessGroup, tasks, hashtypes
     */
    include?: Array<'crackerBinaryType' | 'accessGroup' | 'tasks' | 'hashtypes'>;
    /**
     * Computed fields to add to every `task` in the response, included ones as well.
     */
    'aggregate[task]'?: Array<
      | 'totalAssignedAgents'
      | 'dispatched'
      | 'searched'
      | 'status'
      | 'totalNumberOfChunks'
      | 'currentSpeed'
      | 'estimatedTime'
      | 'cprogress'
      | 'timeSpent'
      | 'cracked'
    >;
  };
  url: '/api/v2/ui/crackertypes/{id}/crackerVersions';
};

export type GetCrackertypesByIdCrackerVersionsErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
};

export type GetCrackertypesByIdCrackerVersionsError =
  GetCrackertypesByIdCrackerVersionsErrors[keyof GetCrackertypesByIdCrackerVersionsErrors];

export type GetCrackertypesByIdCrackerVersionsResponses = {
  /**
   * successful operation
   */
  200: CrackerBinaryListResponse;
};

export type GetCrackertypesByIdCrackerVersionsResponse =
  GetCrackertypesByIdCrackerVersionsResponses[keyof GetCrackertypesByIdCrackerVersionsResponses];

export type DeleteCrackertypesByIdRelationshipsCrackerVersionsData = {
  body: CrackerBinaryTypeRelationCrackerVersions;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/crackertypes/{id}/relationships/crackerVersions';
};

export type DeleteCrackertypesByIdRelationshipsCrackerVersionsErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
};

export type DeleteCrackertypesByIdRelationshipsCrackerVersionsError =
  DeleteCrackertypesByIdRelationshipsCrackerVersionsErrors[keyof DeleteCrackertypesByIdRelationshipsCrackerVersionsErrors];

export type DeleteCrackertypesByIdRelationshipsCrackerVersionsResponses = {
  /**
   * successfully deleted
   */
  204: void;
};

export type DeleteCrackertypesByIdRelationshipsCrackerVersionsResponse =
  DeleteCrackertypesByIdRelationshipsCrackerVersionsResponses[keyof DeleteCrackertypesByIdRelationshipsCrackerVersionsResponses];

export type GetCrackertypesByIdRelationshipsCrackerVersionsData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/crackertypes/{id}/relationships/crackerVersions';
};

export type GetCrackertypesByIdRelationshipsCrackerVersionsErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
};

export type GetCrackertypesByIdRelationshipsCrackerVersionsError =
  GetCrackertypesByIdRelationshipsCrackerVersionsErrors[keyof GetCrackertypesByIdRelationshipsCrackerVersionsErrors];

export type GetCrackertypesByIdRelationshipsCrackerVersionsResponses = {
  /**
   * successful operation
   */
  200: CrackerBinaryTypeRelationCrackerVersionsGetResponse;
};

export type GetCrackertypesByIdRelationshipsCrackerVersionsResponse =
  GetCrackertypesByIdRelationshipsCrackerVersionsResponses[keyof GetCrackertypesByIdRelationshipsCrackerVersionsResponses];

export type PatchCrackertypesByIdRelationshipsCrackerVersionsData = {
  body: CrackerBinaryTypeRelationCrackerVersions;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/crackertypes/{id}/relationships/crackerVersions';
};

export type PatchCrackertypesByIdRelationshipsCrackerVersionsErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
  /**
   * Resource already exists
   */
  409: ErrorResponse;
};

export type PatchCrackertypesByIdRelationshipsCrackerVersionsError =
  PatchCrackertypesByIdRelationshipsCrackerVersionsErrors[keyof PatchCrackertypesByIdRelationshipsCrackerVersionsErrors];

export type PatchCrackertypesByIdRelationshipsCrackerVersionsResponses = {
  /**
   * Successfull operation
   */
  204: void;
};

export type PatchCrackertypesByIdRelationshipsCrackerVersionsResponse =
  PatchCrackertypesByIdRelationshipsCrackerVersionsResponses[keyof PatchCrackertypesByIdRelationshipsCrackerVersionsResponses];

export type PostCrackertypesByIdRelationshipsCrackerVersionsData = {
  body: CrackerBinaryTypeRelationCrackerVersions;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/crackertypes/{id}/relationships/crackerVersions';
};

export type PostCrackertypesByIdRelationshipsCrackerVersionsErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
  /**
   * Resource already exists
   */
  409: ErrorResponse;
};

export type PostCrackertypesByIdRelationshipsCrackerVersionsError =
  PostCrackertypesByIdRelationshipsCrackerVersionsErrors[keyof PostCrackertypesByIdRelationshipsCrackerVersionsErrors];

export type PostCrackertypesByIdRelationshipsCrackerVersionsResponses = {
  /**
   * successfully created
   */
  204: void;
};

export type PostCrackertypesByIdRelationshipsCrackerVersionsResponse =
  PostCrackertypesByIdRelationshipsCrackerVersionsResponses[keyof PostCrackertypesByIdRelationshipsCrackerVersionsResponses];

export type GetCrackertypesByIdTasksData = {
  body?: never;
  path: {
    id: number;
  };
  query?: {
    /**
     * Pointer to paginate to retrieve the data after the object provided. Specify the `base64` encoded JSON string in a **uniquely identifiable** manner (e.g. object IDs), i.e. by using one (primary) or two (primary and secondary) fields that allow for **stable** sorting.
     *
     *
     * Format: `{"primary":{"someField": 123},"secondary":{"someOtherOptionalField": "Foo"}}`
     *
     *
     * Example: `{"primary":{"taskId": 123}}` -> `eyJwcmltYXJ5Ijp7InRhc2tJZCI6IDEyM319`
     */
    'page[after]'?: string;
    /**
     * Pointer to paginate to retrieve the data before the object provided. Specify the `base64` encoded JSON string in a **uniquely identifiable** manner (e.g. object IDs), i.e. by using one (primary) or two (primary and secondary) fields that allow for **stable** sorting.
     *
     *
     * Format: `{"primary":{"someField": 123},"secondary":{"someOtherOptionalField": "Foo"}}`
     *
     *
     * Example: `{"primary":{"taskId": 123}}` -> `eyJwcmltYXJ5Ijp7InRhc2tJZCI6IDEyM319`
     */
    'page[before]'?: string;
    /**
     * Amount of data to retrieve inside a single page
     */
    'page[size]'?: number;
    /**
     * Filters results using a query. Every key is an attribute name optionally suffixed with a comparison operator, e.g. `filter[taskId__gt]=200`.
     */
    filter?: {
      [key: string]: string;
    };
    /**
     * Attributes to sort by, comma separated and applied in order. Prefix an attribute with `-` to sort it descending. `id` stands for the primary key, and a related resource's attribute can be given as `<relationship>.<attribute>` (one level). Without the primary key in the list, it is added as the last sort key, so equal values keep a stable order.
     */
    sort?: Array<string>;
    /**
     * Relationships to include in the response, comma seperated. Possible options: crackerBinary, crackerBinaryType, hashlist, assignedAgents, files, speeds
     */
    include?: Array<'crackerBinary' | 'crackerBinaryType' | 'hashlist' | 'assignedAgents' | 'files' | 'speeds'>;
    /**
     * Computed fields to add to every `task` in the response, included ones as well.
     */
    'aggregate[task]'?: Array<
      | 'totalAssignedAgents'
      | 'dispatched'
      | 'searched'
      | 'status'
      | 'totalNumberOfChunks'
      | 'currentSpeed'
      | 'estimatedTime'
      | 'cprogress'
      | 'timeSpent'
      | 'cracked'
    >;
    /**
     * Computed fields to add to every `agent` in the response, included ones as well.
     */
    'aggregate[agent]'?: Array<'crackingTime'>;
  };
  url: '/api/v2/ui/crackertypes/{id}/tasks';
};

export type GetCrackertypesByIdTasksErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
};

export type GetCrackertypesByIdTasksError = GetCrackertypesByIdTasksErrors[keyof GetCrackertypesByIdTasksErrors];

export type GetCrackertypesByIdTasksResponses = {
  /**
   * successful operation
   */
  200: TaskListResponse;
};

export type GetCrackertypesByIdTasksResponse =
  GetCrackertypesByIdTasksResponses[keyof GetCrackertypesByIdTasksResponses];

export type DeleteCrackertypesByIdRelationshipsTasksData = {
  body: CrackerBinaryTypeRelationTasks;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/crackertypes/{id}/relationships/tasks';
};

export type DeleteCrackertypesByIdRelationshipsTasksErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
};

export type DeleteCrackertypesByIdRelationshipsTasksError =
  DeleteCrackertypesByIdRelationshipsTasksErrors[keyof DeleteCrackertypesByIdRelationshipsTasksErrors];

export type DeleteCrackertypesByIdRelationshipsTasksResponses = {
  /**
   * successfully deleted
   */
  204: void;
};

export type DeleteCrackertypesByIdRelationshipsTasksResponse =
  DeleteCrackertypesByIdRelationshipsTasksResponses[keyof DeleteCrackertypesByIdRelationshipsTasksResponses];

export type GetCrackertypesByIdRelationshipsTasksData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/crackertypes/{id}/relationships/tasks';
};

export type GetCrackertypesByIdRelationshipsTasksErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
};

export type GetCrackertypesByIdRelationshipsTasksError =
  GetCrackertypesByIdRelationshipsTasksErrors[keyof GetCrackertypesByIdRelationshipsTasksErrors];

export type GetCrackertypesByIdRelationshipsTasksResponses = {
  /**
   * successful operation
   */
  200: CrackerBinaryTypeRelationTasksGetResponse;
};

export type GetCrackertypesByIdRelationshipsTasksResponse =
  GetCrackertypesByIdRelationshipsTasksResponses[keyof GetCrackertypesByIdRelationshipsTasksResponses];

export type PatchCrackertypesByIdRelationshipsTasksData = {
  body: CrackerBinaryTypeRelationTasks;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/crackertypes/{id}/relationships/tasks';
};

export type PatchCrackertypesByIdRelationshipsTasksErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
  /**
   * Resource already exists
   */
  409: ErrorResponse;
};

export type PatchCrackertypesByIdRelationshipsTasksError =
  PatchCrackertypesByIdRelationshipsTasksErrors[keyof PatchCrackertypesByIdRelationshipsTasksErrors];

export type PatchCrackertypesByIdRelationshipsTasksResponses = {
  /**
   * Successfull operation
   */
  204: void;
};

export type PatchCrackertypesByIdRelationshipsTasksResponse =
  PatchCrackertypesByIdRelationshipsTasksResponses[keyof PatchCrackertypesByIdRelationshipsTasksResponses];

export type PostCrackertypesByIdRelationshipsTasksData = {
  body: CrackerBinaryTypeRelationTasks;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/crackertypes/{id}/relationships/tasks';
};

export type PostCrackertypesByIdRelationshipsTasksErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
  /**
   * Resource already exists
   */
  409: ErrorResponse;
};

export type PostCrackertypesByIdRelationshipsTasksError =
  PostCrackertypesByIdRelationshipsTasksErrors[keyof PostCrackertypesByIdRelationshipsTasksErrors];

export type PostCrackertypesByIdRelationshipsTasksResponses = {
  /**
   * successfully created
   */
  204: void;
};

export type PostCrackertypesByIdRelationshipsTasksResponse =
  PostCrackertypesByIdRelationshipsTasksResponses[keyof PostCrackertypesByIdRelationshipsTasksResponses];

export type DeleteCrackertypesByIdData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/crackertypes/{id}';
};

export type DeleteCrackertypesByIdErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
};

export type DeleteCrackertypesByIdError = DeleteCrackertypesByIdErrors[keyof DeleteCrackertypesByIdErrors];

export type DeleteCrackertypesByIdResponses = {
  /**
   * successfully deleted
   */
  204: void;
};

export type DeleteCrackertypesByIdResponse = DeleteCrackertypesByIdResponses[keyof DeleteCrackertypesByIdResponses];

export type GetCrackertypesByIdData = {
  body?: never;
  path: {
    id: number;
  };
  query?: {
    /**
     * Relationships to include in the response, comma seperated. Possible options: crackerVersions, tasks
     */
    include?: Array<'crackerVersions' | 'tasks'>;
    /**
     * Computed fields to add to every `task` in the response, included ones as well.
     */
    'aggregate[task]'?: Array<
      | 'totalAssignedAgents'
      | 'dispatched'
      | 'searched'
      | 'status'
      | 'totalNumberOfChunks'
      | 'currentSpeed'
      | 'estimatedTime'
      | 'cprogress'
      | 'timeSpent'
      | 'cracked'
    >;
  };
  url: '/api/v2/ui/crackertypes/{id}';
};

export type GetCrackertypesByIdErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
};

export type GetCrackertypesByIdError = GetCrackertypesByIdErrors[keyof GetCrackertypesByIdErrors];

export type GetCrackertypesByIdResponses = {
  /**
   * successful operation
   */
  200: CrackerBinaryTypeResponse;
};

export type GetCrackertypesByIdResponse = GetCrackertypesByIdResponses[keyof GetCrackertypesByIdResponses];

export type PatchCrackertypesByIdData = {
  body: CrackerBinaryTypePatch;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/crackertypes/{id}';
};

export type PatchCrackertypesByIdErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
  /**
   * Resource already exists, or data.id does not match the id in the path
   */
  409: ErrorResponse;
};

export type PatchCrackertypesByIdError = PatchCrackertypesByIdErrors[keyof PatchCrackertypesByIdErrors];

export type PatchCrackertypesByIdResponses = {
  /**
   * successful operation
   */
  200: CrackerBinaryTypePostPatchResponse;
};

export type PatchCrackertypesByIdResponse = PatchCrackertypesByIdResponses[keyof PatchCrackertypesByIdResponses];
