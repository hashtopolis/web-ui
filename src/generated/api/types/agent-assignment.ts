import type { AgentResponse } from './agent';
import type { ErrorResponse } from './common';
import type { TaskResponse } from './task';

export type AgentAssignmentCreate = {
  data: {
    type: 'agentAssignment';
    attributes: {
      taskId: number;
      agentId: number;
      benchmark: string;
    };
  };
};

export type AgentAssignmentPatch = {
  data: {
    type: 'agentAssignment';
    id: number;
    attributes: {
      benchmark?: string;
    };
  };
};

export type AgentAssignmentPatchMultiple = {
  data: Array<{
    id: number;
    type: 'agentAssignment';
    attributes: {
      benchmark?: string;
    };
  }>;
};

export type AgentAssignmentDeleteMultiple = {
  data: Array<{
    id: number;
    type: 'agentAssignment';
  }>;
};

export type AgentAssignmentResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  links: {
    self: string;
  };
  data: {
    id: number;
    type: 'agentAssignment';
    attributes: {
      taskId: number;
      agentId: number;
      benchmark: string;
      crackingTime?: number;
      cracked?: number;
      currentSpeed?: number;
      currentChunkId?: number;
      searched?: number;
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

export type AgentAssignmentPostPatchResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  links: {
    self: string;
  };
  data: {
    id: number;
    type: 'agentAssignment';
    attributes: {
      taskId: number;
      agentId: number;
      benchmark: string;
      crackingTime?: number;
      cracked?: number;
      currentSpeed?: number;
      currentChunkId?: number;
      searched?: number;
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

export type AgentAssignmentListResponse = {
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
    type: 'agentAssignment';
    attributes: {
      taskId: number;
      agentId: number;
      benchmark: string;
      crackingTime?: number;
      cracked?: number;
      currentSpeed?: number;
      currentChunkId?: number;
      searched?: number;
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

export type AgentAssignmentCountResponse = {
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

export type AgentAssignmentRelationAgentGetResponse = {
  data: {
    type: 'agent';
    id: number;
  } | null;
};

export type AgentAssignmentRelationTaskGetResponse = {
  data: {
    type: 'task';
    id: number;
  } | null;
};

export type DeleteAgentassignmentsData = {
  body: AgentAssignmentDeleteMultiple;
  path?: never;
  query?: never;
  url: '/api/v2/ui/agentassignments';
};

export type DeleteAgentassignmentsErrors = {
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

export type DeleteAgentassignmentsError = DeleteAgentassignmentsErrors[keyof DeleteAgentassignmentsErrors];

export type DeleteAgentassignmentsResponses = {
  /**
   * successfully deleted
   */
  204: void;
};

export type DeleteAgentassignmentsResponse = DeleteAgentassignmentsResponses[keyof DeleteAgentassignmentsResponses];

export type GetAgentassignmentsData = {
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
     * Example: `{"primary":{"assignmentId": 123}}` -> `eyJwcmltYXJ5Ijp7ImFzc2lnbm1lbnRJZCI6IDEyM319`
     */
    'page[after]'?: string;
    /**
     * Pointer to paginate to retrieve the data before the object provided. Specify the `base64` encoded JSON string in a **uniquely identifiable** manner (e.g. object IDs), i.e. by using one (primary) or two (primary and secondary) fields that allow for **stable** sorting.
     *
     *
     * Format: `{"primary":{"someField": 123},"secondary":{"someOtherOptionalField": "Foo"}}`
     *
     *
     * Example: `{"primary":{"assignmentId": 123}}` -> `eyJwcmltYXJ5Ijp7ImFzc2lnbm1lbnRJZCI6IDEyM319`
     */
    'page[before]'?: string;
    /**
     * Amount of data to retrieve inside a single page
     */
    'page[size]'?: number;
    /**
     * Filters results using a query. Every key is an attribute name optionally suffixed with a comparison operator, e.g. `filter[assignmentId__gt]=200`.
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
     * Computed fields to add to every `agentAssignment` in the response, included ones as well.
     */
    'aggregate[assignment]'?: Array<'crackingTime' | 'cracked' | 'currentSpeed' | 'currentChunkId' | 'searched'>;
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
  url: '/api/v2/ui/agentassignments';
};

export type GetAgentassignmentsErrors = {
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

export type GetAgentassignmentsError = GetAgentassignmentsErrors[keyof GetAgentassignmentsErrors];

export type GetAgentassignmentsResponses = {
  /**
   * successful operation
   */
  200: AgentAssignmentListResponse;
};

export type GetAgentassignmentsResponse = GetAgentassignmentsResponses[keyof GetAgentassignmentsResponses];

export type PatchAgentassignmentsData = {
  body: AgentAssignmentPatchMultiple;
  path?: never;
  query?: never;
  url: '/api/v2/ui/agentassignments';
};

export type PatchAgentassignmentsErrors = {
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

export type PatchAgentassignmentsError = PatchAgentassignmentsErrors[keyof PatchAgentassignmentsErrors];

export type PatchAgentassignmentsResponses = {
  /**
   * successfully updated
   */
  204: void;
};

export type PatchAgentassignmentsResponse = PatchAgentassignmentsResponses[keyof PatchAgentassignmentsResponses];

export type PostAgentassignmentsData = {
  body: AgentAssignmentCreate;
  path?: never;
  query?: never;
  url: '/api/v2/ui/agentassignments';
};

export type PostAgentassignmentsErrors = {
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

export type PostAgentassignmentsError = PostAgentassignmentsErrors[keyof PostAgentassignmentsErrors];

export type PostAgentassignmentsResponses = {
  /**
   * successful operation
   */
  201: AgentAssignmentPostPatchResponse;
};

export type PostAgentassignmentsResponse = PostAgentassignmentsResponses[keyof PostAgentassignmentsResponses];

export type GetAgentassignmentsCountData = {
  body?: never;
  path?: never;
  query?: {
    /**
     * Filters results using a query. Every key is an attribute name optionally suffixed with a comparison operator, e.g. `filter[assignmentId__gt]=200`.
     */
    filter?: {
      [key: string]: string;
    };
    /**
     * Also report the number of accessible objects without any filter applied, as `meta.total_count`
     */
    include_total?: boolean;
  };
  url: '/api/v2/ui/agentassignments/count';
};

export type GetAgentassignmentsCountErrors = {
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

export type GetAgentassignmentsCountError = GetAgentassignmentsCountErrors[keyof GetAgentassignmentsCountErrors];

export type GetAgentassignmentsCountResponses = {
  /**
   * successful operation
   */
  200: AgentAssignmentCountResponse;
};

export type GetAgentassignmentsCountResponse =
  GetAgentassignmentsCountResponses[keyof GetAgentassignmentsCountResponses];

export type GetAgentassignmentsByIdAgentData = {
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
  url: '/api/v2/ui/agentassignments/{id}/agent';
};

export type GetAgentassignmentsByIdAgentErrors = {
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

export type GetAgentassignmentsByIdAgentError =
  GetAgentassignmentsByIdAgentErrors[keyof GetAgentassignmentsByIdAgentErrors];

export type GetAgentassignmentsByIdAgentResponses = {
  /**
   * successful operation
   */
  200: AgentResponse;
};

export type GetAgentassignmentsByIdAgentResponse =
  GetAgentassignmentsByIdAgentResponses[keyof GetAgentassignmentsByIdAgentResponses];

export type GetAgentassignmentsByIdRelationshipsAgentData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/agentassignments/{id}/relationships/agent';
};

export type GetAgentassignmentsByIdRelationshipsAgentErrors = {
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

export type GetAgentassignmentsByIdRelationshipsAgentError =
  GetAgentassignmentsByIdRelationshipsAgentErrors[keyof GetAgentassignmentsByIdRelationshipsAgentErrors];

export type GetAgentassignmentsByIdRelationshipsAgentResponses = {
  /**
   * successful operation
   */
  200: AgentAssignmentRelationAgentGetResponse;
};

export type GetAgentassignmentsByIdRelationshipsAgentResponse =
  GetAgentassignmentsByIdRelationshipsAgentResponses[keyof GetAgentassignmentsByIdRelationshipsAgentResponses];

export type GetAgentassignmentsByIdTaskData = {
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
  url: '/api/v2/ui/agentassignments/{id}/task';
};

export type GetAgentassignmentsByIdTaskErrors = {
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

export type GetAgentassignmentsByIdTaskError =
  GetAgentassignmentsByIdTaskErrors[keyof GetAgentassignmentsByIdTaskErrors];

export type GetAgentassignmentsByIdTaskResponses = {
  /**
   * successful operation
   */
  200: TaskResponse;
};

export type GetAgentassignmentsByIdTaskResponse =
  GetAgentassignmentsByIdTaskResponses[keyof GetAgentassignmentsByIdTaskResponses];

export type GetAgentassignmentsByIdRelationshipsTaskData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/agentassignments/{id}/relationships/task';
};

export type GetAgentassignmentsByIdRelationshipsTaskErrors = {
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

export type GetAgentassignmentsByIdRelationshipsTaskError =
  GetAgentassignmentsByIdRelationshipsTaskErrors[keyof GetAgentassignmentsByIdRelationshipsTaskErrors];

export type GetAgentassignmentsByIdRelationshipsTaskResponses = {
  /**
   * successful operation
   */
  200: AgentAssignmentRelationTaskGetResponse;
};

export type GetAgentassignmentsByIdRelationshipsTaskResponse =
  GetAgentassignmentsByIdRelationshipsTaskResponses[keyof GetAgentassignmentsByIdRelationshipsTaskResponses];

export type DeleteAgentassignmentsByIdData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/agentassignments/{id}';
};

export type DeleteAgentassignmentsByIdErrors = {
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

export type DeleteAgentassignmentsByIdError = DeleteAgentassignmentsByIdErrors[keyof DeleteAgentassignmentsByIdErrors];

export type DeleteAgentassignmentsByIdResponses = {
  /**
   * successfully deleted
   */
  204: void;
};

export type DeleteAgentassignmentsByIdResponse =
  DeleteAgentassignmentsByIdResponses[keyof DeleteAgentassignmentsByIdResponses];

export type GetAgentassignmentsByIdData = {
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
     * Computed fields to add to every `agentAssignment` in the response, included ones as well.
     */
    'aggregate[assignment]'?: Array<'crackingTime' | 'cracked' | 'currentSpeed' | 'currentChunkId' | 'searched'>;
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
  url: '/api/v2/ui/agentassignments/{id}';
};

export type GetAgentassignmentsByIdErrors = {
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

export type GetAgentassignmentsByIdError = GetAgentassignmentsByIdErrors[keyof GetAgentassignmentsByIdErrors];

export type GetAgentassignmentsByIdResponses = {
  /**
   * successful operation
   */
  200: AgentAssignmentResponse;
};

export type GetAgentassignmentsByIdResponse = GetAgentassignmentsByIdResponses[keyof GetAgentassignmentsByIdResponses];

export type PatchAgentassignmentsByIdData = {
  body: AgentAssignmentPatch;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/agentassignments/{id}';
};

export type PatchAgentassignmentsByIdErrors = {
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

export type PatchAgentassignmentsByIdError = PatchAgentassignmentsByIdErrors[keyof PatchAgentassignmentsByIdErrors];

export type PatchAgentassignmentsByIdResponses = {
  /**
   * successful operation
   */
  200: AgentAssignmentPostPatchResponse;
};

export type PatchAgentassignmentsByIdResponse =
  PatchAgentassignmentsByIdResponses[keyof PatchAgentassignmentsByIdResponses];
