import type { ErrorResponse } from './common';
import type { TaskResponse } from './task';

export type AgentErrorDeleteMultiple = {
  data: Array<{
    id: number;
    type: 'agentError';
  }>;
};

export type AgentErrorResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  links: {
    self: string;
  };
  data: {
    id: number;
    type: 'agentError';
    attributes: {
      agentId: number;
      taskId: number;
      chunkId: number | null;
      time: number;
      error: string;
    };
    links: {
      self: string;
    };
    relationships: {
      task: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'task';
          id: number;
        } | null;
      };
    };
  };
  included?: Array<{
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
       * Six hex digits without a leading #, or null for no color. A create or update also accepts the digits with a leading #; any other value, an empty string included, means no color.
       */
      color: string | null;
      isSmall: boolean;
      isCpuTask: boolean;
      useNewBench: boolean;
      skipKeyspace: number;
      crackerBinaryId: number;
      crackerBinaryTypeId: number | null;
      taskWrapperId: number;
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
  }>;
};

export type AgentErrorListResponse = {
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
    type: 'agentError';
    attributes: {
      agentId: number;
      taskId: number;
      chunkId: number | null;
      time: number;
      error: string;
    };
    links: {
      self: string;
    };
    relationships: {
      task: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'task';
          id: number;
        } | null;
      };
    };
  }>;
  included?: Array<{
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
       * Six hex digits without a leading #, or null for no color. A create or update also accepts the digits with a leading #; any other value, an empty string included, means no color.
       */
      color: string | null;
      isSmall: boolean;
      isCpuTask: boolean;
      useNewBench: boolean;
      skipKeyspace: number;
      crackerBinaryId: number;
      crackerBinaryTypeId: number | null;
      taskWrapperId: number;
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
  }>;
};

export type AgentErrorCountResponse = {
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

export type AgentErrorRelationTaskGetResponse = {
  data: {
    type: 'task';
    id: number;
  } | null;
};

export type DeleteAgenterrorsData = {
  body: AgentErrorDeleteMultiple;
  path?: never;
  query?: never;
  url: '/api/v2/ui/agenterrors';
};

export type DeleteAgenterrorsErrors = {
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

export type DeleteAgenterrorsError = DeleteAgenterrorsErrors[keyof DeleteAgenterrorsErrors];

export type DeleteAgenterrorsResponses = {
  /**
   * successfully deleted
   */
  204: void;
};

export type DeleteAgenterrorsResponse = DeleteAgenterrorsResponses[keyof DeleteAgenterrorsResponses];

export type GetAgenterrorsData = {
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
     * Example: `{"primary":{"agentErrorId": 123}}` -> `eyJwcmltYXJ5Ijp7ImFnZW50RXJyb3JJZCI6IDEyM319`
     */
    'page[after]'?: string;
    /**
     * Pointer to paginate to retrieve the data before the object provided. Specify the `base64` encoded JSON string in a **uniquely identifiable** manner (e.g. object IDs), i.e. by using one (primary) or two (primary and secondary) fields that allow for **stable** sorting.
     *
     *
     * Format: `{"primary":{"someField": 123},"secondary":{"someOtherOptionalField": "Foo"}}`
     *
     *
     * Example: `{"primary":{"agentErrorId": 123}}` -> `eyJwcmltYXJ5Ijp7ImFnZW50RXJyb3JJZCI6IDEyM319`
     */
    'page[before]'?: string;
    /**
     * Amount of data to retrieve inside a single page
     */
    'page[size]'?: number;
    /**
     * Filters results using a query. Every key is an attribute name optionally suffixed with a comparison operator, e.g. `filter[agentErrorId__gt]=200`.
     */
    filter?: {
      [key: string]: string;
    };
    /**
     * Attributes to sort by, comma separated and applied in order. Prefix an attribute with `-` to sort it descending. `id` stands for the primary key, and a related resource's attribute can be given as `<relationship>.<attribute>` (one level). Without the primary key in the list, it is added as the last sort key, so equal values keep a stable order.
     */
    sort?: Array<string>;
    /**
     * Relationships to include in the response, comma seperated. Possible options: task
     */
    include?: Array<'task'>;
    /**
     * Computed fields to add, per resource type: `aggregate[<type>]=<field>,<field>`. They are added to every resource of that type in the response, included resources as well.
     */
    aggregate?: {
      /**
       * Comma separated, any of: totalAssignedAgents, dispatched, searched, status, totalNumberOfChunks, currentSpeed, estimatedTime, cprogress, timeSpent, cracked
       */
      task?: string;
    };
  };
  url: '/api/v2/ui/agenterrors';
};

export type GetAgenterrorsErrors = {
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

export type GetAgenterrorsError = GetAgenterrorsErrors[keyof GetAgenterrorsErrors];

export type GetAgenterrorsResponses = {
  /**
   * successful operation
   */
  200: AgentErrorListResponse;
};

export type GetAgenterrorsResponse = GetAgenterrorsResponses[keyof GetAgenterrorsResponses];

export type GetAgenterrorsCountData = {
  body?: never;
  path?: never;
  query?: {
    /**
     * Filters results using a query. Every key is an attribute name optionally suffixed with a comparison operator, e.g. `filter[agentErrorId__gt]=200`.
     */
    filter?: {
      [key: string]: string;
    };
    /**
     * Also report the number of accessible objects without any filter applied, as `meta.total_count`
     */
    include_total?: boolean;
  };
  url: '/api/v2/ui/agenterrors/count';
};

export type GetAgenterrorsCountErrors = {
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

export type GetAgenterrorsCountError = GetAgenterrorsCountErrors[keyof GetAgenterrorsCountErrors];

export type GetAgenterrorsCountResponses = {
  /**
   * successful operation
   */
  200: AgentErrorCountResponse;
};

export type GetAgenterrorsCountResponse = GetAgenterrorsCountResponses[keyof GetAgenterrorsCountResponses];

export type GetAgenterrorsByIdTaskData = {
  body?: never;
  path: {
    id: number;
  };
  query?: {
    /**
     * Relationships to include in the response, comma seperated. Possible options: crackerBinary, crackerBinaryType, hashlist, assignedAgents, files, speeds
     */
    include?: Array<'crackerBinary' | 'crackerBinaryType' | 'hashlist' | 'assignedAgents' | 'files' | 'speeds'>;
    /**
     * Computed fields to add, per resource type: `aggregate[<type>]=<field>,<field>`. They are added to every resource of that type in the response, included resources as well.
     */
    aggregate?: {
      /**
       * Comma separated, any of: totalAssignedAgents, dispatched, searched, status, totalNumberOfChunks, currentSpeed, estimatedTime, cprogress, timeSpent, cracked
       */
      task?: string;
      /**
       * Comma separated, any of: crackingTime
       */
      agent?: string;
    };
  };
  url: '/api/v2/ui/agenterrors/{id}/task';
};

export type GetAgenterrorsByIdTaskErrors = {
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

export type GetAgenterrorsByIdTaskError = GetAgenterrorsByIdTaskErrors[keyof GetAgenterrorsByIdTaskErrors];

export type GetAgenterrorsByIdTaskResponses = {
  /**
   * successful operation
   */
  200: TaskResponse;
};

export type GetAgenterrorsByIdTaskResponse = GetAgenterrorsByIdTaskResponses[keyof GetAgenterrorsByIdTaskResponses];

export type GetAgenterrorsByIdRelationshipsTaskData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/agenterrors/{id}/relationships/task';
};

export type GetAgenterrorsByIdRelationshipsTaskErrors = {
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

export type GetAgenterrorsByIdRelationshipsTaskError =
  GetAgenterrorsByIdRelationshipsTaskErrors[keyof GetAgenterrorsByIdRelationshipsTaskErrors];

export type GetAgenterrorsByIdRelationshipsTaskResponses = {
  /**
   * successful operation
   */
  200: AgentErrorRelationTaskGetResponse;
};

export type GetAgenterrorsByIdRelationshipsTaskResponse =
  GetAgenterrorsByIdRelationshipsTaskResponses[keyof GetAgenterrorsByIdRelationshipsTaskResponses];

export type DeleteAgenterrorsByIdData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/agenterrors/{id}';
};

export type DeleteAgenterrorsByIdErrors = {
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

export type DeleteAgenterrorsByIdError = DeleteAgenterrorsByIdErrors[keyof DeleteAgenterrorsByIdErrors];

export type DeleteAgenterrorsByIdResponses = {
  /**
   * successfully deleted
   */
  204: void;
};

export type DeleteAgenterrorsByIdResponse = DeleteAgenterrorsByIdResponses[keyof DeleteAgenterrorsByIdResponses];

export type GetAgenterrorsByIdData = {
  body?: never;
  path: {
    id: number;
  };
  query?: {
    /**
     * Relationships to include in the response, comma seperated. Possible options: task
     */
    include?: Array<'task'>;
    /**
     * Computed fields to add, per resource type: `aggregate[<type>]=<field>,<field>`. They are added to every resource of that type in the response, included resources as well.
     */
    aggregate?: {
      /**
       * Comma separated, any of: totalAssignedAgents, dispatched, searched, status, totalNumberOfChunks, currentSpeed, estimatedTime, cprogress, timeSpent, cracked
       */
      task?: string;
    };
  };
  url: '/api/v2/ui/agenterrors/{id}';
};

export type GetAgenterrorsByIdErrors = {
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

export type GetAgenterrorsByIdError = GetAgenterrorsByIdErrors[keyof GetAgenterrorsByIdErrors];

export type GetAgenterrorsByIdResponses = {
  /**
   * successful operation
   */
  200: AgentErrorResponse;
};

export type GetAgenterrorsByIdResponse = GetAgenterrorsByIdResponses[keyof GetAgenterrorsByIdResponses];
