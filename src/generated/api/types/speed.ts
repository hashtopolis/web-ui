import type { AgentResponse } from './agent';
import type { ErrorResponse } from './common';
import type { TaskResponse } from './task';

export type SpeedResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  links: {
    self: string;
  };
  data: {
    id: number;
    type: 'speed';
    attributes: {
      agentId: number;
      taskId: number;
      speed: number;
      time: number;
    };
    links: {
      self: string;
    };
    relationships: {
      agent: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'agent';
          id: number;
        } | null;
      };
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
  included?: Array<
    | {
        id: number;
        type: 'agent';
        attributes: {
          agentName: string;
          uid: string;
          os: 0 | 1 | 2;
          devices: string;
          cmdPars: string;
          ignoreErrors: 0 | 1 | 2;
          isActive: boolean;
          isTrusted: boolean;
          token: string;
          lastAct: string;
          lastTime: number;
          lastIp: string;
          userId: number | null;
          cpuOnly: boolean;
          clientSignature: string;
          crackingTime?: number;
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

export type SpeedListResponse = {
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
    type: 'speed';
    attributes: {
      agentId: number;
      taskId: number;
      speed: number;
      time: number;
    };
    links: {
      self: string;
    };
    relationships: {
      agent: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'agent';
          id: number;
        } | null;
      };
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
  included?: Array<
    | {
        id: number;
        type: 'agent';
        attributes: {
          agentName: string;
          uid: string;
          os: 0 | 1 | 2;
          devices: string;
          cmdPars: string;
          ignoreErrors: 0 | 1 | 2;
          isActive: boolean;
          isTrusted: boolean;
          token: string;
          lastAct: string;
          lastTime: number;
          lastIp: string;
          userId: number | null;
          cpuOnly: boolean;
          clientSignature: string;
          crackingTime?: number;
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

export type SpeedCountResponse = {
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

export type SpeedRelationAgentGetResponse = {
  data: {
    type: 'agent';
    id: number;
  } | null;
};

export type SpeedRelationTaskGetResponse = {
  data: {
    type: 'task';
    id: number;
  } | null;
};

export type GetSpeedsData = {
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
     * Example: `{"primary":{"speedId": 123}}` -> `eyJwcmltYXJ5Ijp7InNwZWVkSWQiOiAxMjN9fQ==`
     */
    'page[after]'?: string;
    /**
     * Pointer to paginate to retrieve the data before the object provided. Specify the `base64` encoded JSON string in a **uniquely identifiable** manner (e.g. object IDs), i.e. by using one (primary) or two (primary and secondary) fields that allow for **stable** sorting.
     *
     *
     * Format: `{"primary":{"someField": 123},"secondary":{"someOtherOptionalField": "Foo"}}`
     *
     *
     * Example: `{"primary":{"speedId": 123}}` -> `eyJwcmltYXJ5Ijp7InNwZWVkSWQiOiAxMjN9fQ==`
     */
    'page[before]'?: string;
    /**
     * Amount of data to retrieve inside a single page
     */
    'page[size]'?: number;
    /**
     * Filters results using a query. Every key is an attribute name optionally suffixed with a comparison operator, e.g. `filter[speedId__gt]=200`.
     */
    filter?: {
      [key: string]: string;
    };
    /**
     * Attributes to sort by, comma separated and applied in order. Prefix an attribute with `-` to sort it descending. `id` stands for the primary key, and a related resource's attribute can be given as `<relationship>.<attribute>` (one level). Without the primary key in the list, it is added as the last sort key, so equal values keep a stable order.
     */
    sort?: Array<string>;
    /**
     * Relationships to include in the response, comma seperated. Possible options: agent, task
     */
    include?: Array<'agent' | 'task'>;
    /**
     * Computed fields to add to every `agent` in the response, included ones as well.
     */
    'aggregate[agent]'?: Array<'crackingTime'>;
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
  url: '/api/v2/ui/speeds';
};

export type GetSpeedsErrors = {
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

export type GetSpeedsError = GetSpeedsErrors[keyof GetSpeedsErrors];

export type GetSpeedsResponses = {
  /**
   * successful operation
   */
  200: SpeedListResponse;
};

export type GetSpeedsResponse = GetSpeedsResponses[keyof GetSpeedsResponses];

export type GetSpeedsCountData = {
  body?: never;
  path?: never;
  query?: {
    /**
     * Filters results using a query. Every key is an attribute name optionally suffixed with a comparison operator, e.g. `filter[speedId__gt]=200`.
     */
    filter?: {
      [key: string]: string;
    };
    /**
     * Also report the number of accessible objects without any filter applied, as `meta.total_count`
     */
    include_total?: boolean;
  };
  url: '/api/v2/ui/speeds/count';
};

export type GetSpeedsCountErrors = {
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

export type GetSpeedsCountError = GetSpeedsCountErrors[keyof GetSpeedsCountErrors];

export type GetSpeedsCountResponses = {
  /**
   * successful operation
   */
  200: SpeedCountResponse;
};

export type GetSpeedsCountResponse = GetSpeedsCountResponses[keyof GetSpeedsCountResponses];

export type GetSpeedsByIdAgentData = {
  body?: never;
  path: {
    id: number;
  };
  query?: {
    /**
     * Relationships to include in the response, comma seperated. Possible options: user, accessGroups, agentStats, agentErrors, chunks, tasks, assignments
     */
    include?: Array<'user' | 'accessGroups' | 'agentStats' | 'agentErrors' | 'chunks' | 'tasks' | 'assignments'>;
    /**
     * Computed fields to add to every `agent` in the response, included ones as well.
     */
    'aggregate[agent]'?: Array<'crackingTime'>;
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
     * Computed fields to add to every `agentAssignment` in the response, included ones as well.
     */
    'aggregate[assignment]'?: Array<'crackingTime' | 'cracked' | 'currentSpeed' | 'currentChunkId' | 'searched'>;
  };
  url: '/api/v2/ui/speeds/{id}/agent';
};

export type GetSpeedsByIdAgentErrors = {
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

export type GetSpeedsByIdAgentError = GetSpeedsByIdAgentErrors[keyof GetSpeedsByIdAgentErrors];

export type GetSpeedsByIdAgentResponses = {
  /**
   * successful operation
   */
  200: AgentResponse;
};

export type GetSpeedsByIdAgentResponse = GetSpeedsByIdAgentResponses[keyof GetSpeedsByIdAgentResponses];

export type GetSpeedsByIdRelationshipsAgentData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/speeds/{id}/relationships/agent';
};

export type GetSpeedsByIdRelationshipsAgentErrors = {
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

export type GetSpeedsByIdRelationshipsAgentError =
  GetSpeedsByIdRelationshipsAgentErrors[keyof GetSpeedsByIdRelationshipsAgentErrors];

export type GetSpeedsByIdRelationshipsAgentResponses = {
  /**
   * successful operation
   */
  200: SpeedRelationAgentGetResponse;
};

export type GetSpeedsByIdRelationshipsAgentResponse =
  GetSpeedsByIdRelationshipsAgentResponses[keyof GetSpeedsByIdRelationshipsAgentResponses];

export type GetSpeedsByIdTaskData = {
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
  url: '/api/v2/ui/speeds/{id}/task';
};

export type GetSpeedsByIdTaskErrors = {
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

export type GetSpeedsByIdTaskError = GetSpeedsByIdTaskErrors[keyof GetSpeedsByIdTaskErrors];

export type GetSpeedsByIdTaskResponses = {
  /**
   * successful operation
   */
  200: TaskResponse;
};

export type GetSpeedsByIdTaskResponse = GetSpeedsByIdTaskResponses[keyof GetSpeedsByIdTaskResponses];

export type GetSpeedsByIdRelationshipsTaskData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/speeds/{id}/relationships/task';
};

export type GetSpeedsByIdRelationshipsTaskErrors = {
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

export type GetSpeedsByIdRelationshipsTaskError =
  GetSpeedsByIdRelationshipsTaskErrors[keyof GetSpeedsByIdRelationshipsTaskErrors];

export type GetSpeedsByIdRelationshipsTaskResponses = {
  /**
   * successful operation
   */
  200: SpeedRelationTaskGetResponse;
};

export type GetSpeedsByIdRelationshipsTaskResponse =
  GetSpeedsByIdRelationshipsTaskResponses[keyof GetSpeedsByIdRelationshipsTaskResponses];

export type GetSpeedsByIdData = {
  body?: never;
  path: {
    id: number;
  };
  query?: {
    /**
     * Relationships to include in the response, comma seperated. Possible options: agent, task
     */
    include?: Array<'agent' | 'task'>;
    /**
     * Computed fields to add to every `agent` in the response, included ones as well.
     */
    'aggregate[agent]'?: Array<'crackingTime'>;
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
  url: '/api/v2/ui/speeds/{id}';
};

export type GetSpeedsByIdErrors = {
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

export type GetSpeedsByIdError = GetSpeedsByIdErrors[keyof GetSpeedsByIdErrors];

export type GetSpeedsByIdResponses = {
  /**
   * successful operation
   */
  200: SpeedResponse;
};

export type GetSpeedsByIdResponse = GetSpeedsByIdResponses[keyof GetSpeedsByIdResponses];
