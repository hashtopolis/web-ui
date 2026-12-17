import type { AccessGroupResponse } from './access-group';
import type { ErrorResponse } from './common';
import type { HashTypeResponse } from './hash-type';
import type { HashlistResponse } from './hashlist';
import type { TaskListResponse, TaskResponse } from './task';

export type TaskWrapperPatch = {
  data: {
    type: 'taskWrapper';
    id: number;
    attributes: {
      accessGroupId?: number;
      isArchived?: boolean;
      maxAgents?: number;
      priority?: number;
      taskWrapperName?: string;
    };
  };
};

export type TaskWrapperPatchMultiple = {
  data: Array<{
    id: number;
    type: 'taskWrapper';
    attributes: {
      accessGroupId?: number;
      isArchived?: boolean;
      maxAgents?: number;
      priority?: number;
      taskWrapperName?: string;
    };
  }>;
};

export type TaskWrapperDeleteMultiple = {
  data: Array<{
    id: number;
    type: 'taskWrapper';
  }>;
};

export type TaskWrapperResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  links: {
    self: string;
  };
  data: {
    id: number;
    type: 'taskWrapper';
    attributes: {
      priority: number;
      maxAgents: number;
      taskType: 0 | 1;
      hashlistId: number;
      accessGroupId: number;
      taskWrapperName: string;
      isArchived: boolean;
      cracked: number;
    };
    links: {
      self: string;
    };
    relationships: {
      accessGroup: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'accessGroup';
          id: number;
        } | null;
      };
      hashType: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'hashType';
          id: number;
        } | null;
      };
      hashlist: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'hashlist';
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
        type: 'accessGroup';
        attributes: {
          groupName: string;
        };
      }
    | {
        id: number;
        type: 'hashlist';
        attributes: {
          name: string;
          format: 0 | 1 | 2 | 3;
          hashTypeId: number;
          /**
           * Number of hashes in the hashlist, or in its member hashlists for a superhashlist. Only the server sets it: a create or update that sends it is refused.
           */
          hashCount: number;
          separator: string | null;
          cracked: number;
          isSecret: boolean;
          isHexSalt: boolean;
          isSalted: boolean;
          accessGroupId: number;
          notes: string;
          useBrain: boolean;
          brainFeatures: number;
          isArchived: boolean;
        };
      }
    | {
        id: number;
        type: 'hashType';
        attributes: {
          description: string;
          isSalted: boolean;
          isSlowHash: boolean;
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

export type TaskWrapperSingleResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  links: {
    self: string;
  };
  data: {
    id: number;
    type: 'taskWrapper';
    attributes: {
      priority: number;
      maxAgents: number;
      taskType: 0 | 1;
      hashlistId: number;
      accessGroupId: number;
      taskWrapperName: string;
      isArchived: boolean;
      cracked: number;
    };
    links: {
      self: string;
    };
    relationships: {
      accessGroup: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'accessGroup';
          id: number;
        } | null;
      };
      hashType: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'hashType';
          id: number;
        } | null;
      };
      hashlist: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'hashlist';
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
        type: 'accessGroup';
        attributes: {
          groupName: string;
        };
      }
    | {
        id: number;
        type: 'hashlist';
        attributes: {
          name: string;
          format: 0 | 1 | 2 | 3;
          hashTypeId: number;
          /**
           * Number of hashes in the hashlist, or in its member hashlists for a superhashlist. Only the server sets it: a create or update that sends it is refused.
           */
          hashCount: number;
          separator: string | null;
          cracked: number;
          isSecret: boolean;
          isHexSalt: boolean;
          isSalted: boolean;
          accessGroupId: number;
          notes: string;
          useBrain: boolean;
          brainFeatures: number;
          isArchived: boolean;
        };
      }
    | {
        id: number;
        type: 'hashType';
        attributes: {
          description: string;
          isSalted: boolean;
          isSlowHash: boolean;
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

export type TaskWrapperPostPatchResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  links: {
    self: string;
  };
  data: {
    id: number;
    type: 'taskWrapper';
    attributes: {
      priority: number;
      maxAgents: number;
      taskType: 0 | 1;
      hashlistId: number;
      accessGroupId: number;
      taskWrapperName: string;
      isArchived: boolean;
      cracked: number;
    };
    links: {
      self: string;
    };
    relationships: {
      accessGroup: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'accessGroup';
          id: number;
        } | null;
      };
      hashType: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'hashType';
          id: number;
        } | null;
      };
      hashlist: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'hashlist';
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
        type: 'accessGroup';
        attributes: {
          groupName: string;
        };
      }
    | {
        id: number;
        type: 'hashlist';
        attributes: {
          name: string;
          format: 0 | 1 | 2 | 3;
          hashTypeId: number;
          /**
           * Number of hashes in the hashlist, or in its member hashlists for a superhashlist. Only the server sets it: a create or update that sends it is refused.
           */
          hashCount: number;
          separator: string | null;
          cracked: number;
          isSecret: boolean;
          isHexSalt: boolean;
          isSalted: boolean;
          accessGroupId: number;
          notes: string;
          useBrain: boolean;
          brainFeatures: number;
          isArchived: boolean;
        };
      }
    | {
        id: number;
        type: 'hashType';
        attributes: {
          description: string;
          isSalted: boolean;
          isSlowHash: boolean;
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

export type TaskWrapperListResponse = {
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
    type: 'taskWrapper';
    attributes: {
      priority: number;
      maxAgents: number;
      taskType: 0 | 1;
      hashlistId: number;
      accessGroupId: number;
      taskWrapperName: string;
      isArchived: boolean;
      cracked: number;
    };
    links: {
      self: string;
    };
    relationships: {
      accessGroup: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'accessGroup';
          id: number;
        } | null;
      };
      hashType: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'hashType';
          id: number;
        } | null;
      };
      hashlist: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'hashlist';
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
        type: 'accessGroup';
        attributes: {
          groupName: string;
        };
      }
    | {
        id: number;
        type: 'hashlist';
        attributes: {
          name: string;
          format: 0 | 1 | 2 | 3;
          hashTypeId: number;
          /**
           * Number of hashes in the hashlist, or in its member hashlists for a superhashlist. Only the server sets it: a create or update that sends it is refused.
           */
          hashCount: number;
          separator: string | null;
          cracked: number;
          isSecret: boolean;
          isHexSalt: boolean;
          isSalted: boolean;
          accessGroupId: number;
          notes: string;
          useBrain: boolean;
          brainFeatures: number;
          isArchived: boolean;
        };
      }
    | {
        id: number;
        type: 'hashType';
        attributes: {
          description: string;
          isSalted: boolean;
          isSlowHash: boolean;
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

export type TaskWrapperCountResponse = {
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

export type TaskWrapperRelationAccessGroup = {
  data: {
    type: 'accessGroup';
    id: number;
  };
};

export type TaskWrapperRelationAccessGroupGetResponse = {
  data: {
    type: 'accessGroup';
    id: number;
  } | null;
};

export type TaskWrapperRelationHashlistGetResponse = {
  data: {
    type: 'hashlist';
    id: number;
  } | null;
};

export type TaskWrapperRelationHashTypeGetResponse = {
  data: {
    type: 'hashType';
    id: number;
  } | null;
};

export type TaskWrapperRelationTaskGetResponse = {
  data: {
    type: 'task';
    id: number;
  } | null;
};

export type TaskWrapperRelationTasksGetResponse = {
  data: Array<{
    type: 'task';
    id: number;
  }>;
};

export type TaskWrapperDisplayResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  links: {
    self: string;
  };
  data: {
    id: number;
    type: 'taskWrapperDisplay';
    attributes: {
      taskWrapperPriority: number;
      taskWrapperMaxAgents: number;
      taskType: 0 | 1;
      hashlistId: number;
      accessGroupId: number;
      taskWrapperName: string;
      displayName: string;
      taskWrapperIsArchived: boolean;
      cracked: number;
      taskId: number | null;
      taskName: string | null;
      color: string | null;
      attackCmd: string | null;
      chunkTime: number | null;
      statusTimer: number | null;
      keyspace: number | null;
      keyspaceProgress: number | null;
      taskPriority: number | null;
      taskMaxAgents: number | null;
      isSmall: boolean;
      isCpuTask: boolean;
      taskIsArchived: boolean;
      preprocessorId: number | null;
      hashlistName: string;
      hashCount: number;
      hashlistCracked: number;
      hashlistIsSecret: boolean;
      hashTypeId: number;
      hashTypeDescription: string;
      groupName: string;
      totalAssignedAgents?: number;
      dispatched?: string;
      searched?: string;
      status?: 0 | 1 | 2 | 3 | 4;
      currentSpeed?: number;
      estimatedTime?: number;
      cprogress?: number;
      timeSpent?: number;
    };
    links: {
      self: string;
    };
    relationships: {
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
  }>;
};

export type TaskWrapperDisplayListResponse = {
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
    type: 'taskWrapperDisplay';
    attributes: {
      taskWrapperPriority: number;
      taskWrapperMaxAgents: number;
      taskType: 0 | 1;
      hashlistId: number;
      accessGroupId: number;
      taskWrapperName: string;
      displayName: string;
      taskWrapperIsArchived: boolean;
      cracked: number;
      taskId: number | null;
      taskName: string | null;
      color: string | null;
      attackCmd: string | null;
      chunkTime: number | null;
      statusTimer: number | null;
      keyspace: number | null;
      keyspaceProgress: number | null;
      taskPriority: number | null;
      taskMaxAgents: number | null;
      isSmall: boolean;
      isCpuTask: boolean;
      taskIsArchived: boolean;
      preprocessorId: number | null;
      hashlistName: string;
      hashCount: number;
      hashlistCracked: number;
      hashlistIsSecret: boolean;
      hashTypeId: number;
      hashTypeDescription: string;
      groupName: string;
      totalAssignedAgents?: number;
      dispatched?: string;
      searched?: string;
      status?: 0 | 1 | 2 | 3 | 4;
      currentSpeed?: number;
      estimatedTime?: number;
      cprogress?: number;
      timeSpent?: number;
    };
    links: {
      self: string;
    };
    relationships: {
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
  }>;
};

export type TaskWrapperDisplayCountResponse = {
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

export type TaskWrapperDisplayRelationTasksGetResponse = {
  data: Array<{
    type: 'task';
    id: number;
  }>;
};

export type DeleteTaskwrappersData = {
  body: TaskWrapperDeleteMultiple;
  path?: never;
  query?: never;
  url: '/api/v2/ui/taskwrappers';
};

export type DeleteTaskwrappersErrors = {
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

export type DeleteTaskwrappersError = DeleteTaskwrappersErrors[keyof DeleteTaskwrappersErrors];

export type DeleteTaskwrappersResponses = {
  /**
   * successfully deleted
   */
  204: void;
};

export type DeleteTaskwrappersResponse = DeleteTaskwrappersResponses[keyof DeleteTaskwrappersResponses];

export type GetTaskwrappersData = {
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
     * Example: `{"primary":{"taskWrapperId": 123}}` -> `eyJwcmltYXJ5Ijp7InRhc2tXcmFwcGVySWQiOiAxMjN9fQ==`
     */
    'page[after]'?: string;
    /**
     * Pointer to paginate to retrieve the data before the object provided. Specify the `base64` encoded JSON string in a **uniquely identifiable** manner (e.g. object IDs), i.e. by using one (primary) or two (primary and secondary) fields that allow for **stable** sorting.
     *
     *
     * Format: `{"primary":{"someField": 123},"secondary":{"someOtherOptionalField": "Foo"}}`
     *
     *
     * Example: `{"primary":{"taskWrapperId": 123}}` -> `eyJwcmltYXJ5Ijp7InRhc2tXcmFwcGVySWQiOiAxMjN9fQ==`
     */
    'page[before]'?: string;
    /**
     * Amount of data to retrieve inside a single page
     */
    'page[size]'?: number;
    /**
     * Filters results using a query. Every key is an attribute name optionally suffixed with a comparison operator, e.g. `filter[taskWrapperId__gt]=200`.
     */
    filter?: {
      [key: string]: string;
    };
    /**
     * Attributes to sort by, comma separated and applied in order. Prefix an attribute with `-` to sort it descending. `id` stands for the primary key, and a related resource's attribute can be given as `<relationship>.<attribute>` (one level). Without the primary key in the list, it is added as the last sort key, so equal values keep a stable order.
     */
    sort?: Array<string>;
    /**
     * Relationships to include in the response, comma seperated. Possible options: accessGroup, hashlist, hashType, task, tasks
     */
    include?: Array<'accessGroup' | 'hashlist' | 'hashType' | 'task' | 'tasks'>;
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
  url: '/api/v2/ui/taskwrappers';
};

export type GetTaskwrappersErrors = {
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

export type GetTaskwrappersError = GetTaskwrappersErrors[keyof GetTaskwrappersErrors];

export type GetTaskwrappersResponses = {
  /**
   * successful operation
   */
  200: TaskWrapperListResponse;
};

export type GetTaskwrappersResponse = GetTaskwrappersResponses[keyof GetTaskwrappersResponses];

export type PatchTaskwrappersData = {
  body: TaskWrapperPatchMultiple;
  path?: never;
  query?: never;
  url: '/api/v2/ui/taskwrappers';
};

export type PatchTaskwrappersErrors = {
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

export type PatchTaskwrappersError = PatchTaskwrappersErrors[keyof PatchTaskwrappersErrors];

export type PatchTaskwrappersResponses = {
  /**
   * successfully updated
   */
  204: void;
};

export type PatchTaskwrappersResponse = PatchTaskwrappersResponses[keyof PatchTaskwrappersResponses];

export type GetTaskwrappersCountData = {
  body?: never;
  path?: never;
  query?: {
    /**
     * Filters results using a query. Every key is an attribute name optionally suffixed with a comparison operator, e.g. `filter[taskWrapperId__gt]=200`.
     */
    filter?: {
      [key: string]: string;
    };
    /**
     * Also report the number of accessible objects without any filter applied, as `meta.total_count`
     */
    include_total?: boolean;
  };
  url: '/api/v2/ui/taskwrappers/count';
};

export type GetTaskwrappersCountErrors = {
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

export type GetTaskwrappersCountError = GetTaskwrappersCountErrors[keyof GetTaskwrappersCountErrors];

export type GetTaskwrappersCountResponses = {
  /**
   * successful operation
   */
  200: TaskWrapperCountResponse;
};

export type GetTaskwrappersCountResponse = GetTaskwrappersCountResponses[keyof GetTaskwrappersCountResponses];

export type GetTaskwrappersByIdAccessGroupData = {
  body?: never;
  path: {
    id: number;
  };
  query?: {
    /**
     * Relationships to include in the response, comma seperated. Possible options: userMembers, agentMembers
     */
    include?: Array<'userMembers' | 'agentMembers'>;
    /**
     * Computed fields to add to every `agent` in the response, included ones as well.
     */
    'aggregate[agent]'?: Array<'crackingTime'>;
  };
  url: '/api/v2/ui/taskwrappers/{id}/accessGroup';
};

export type GetTaskwrappersByIdAccessGroupErrors = {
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

export type GetTaskwrappersByIdAccessGroupError =
  GetTaskwrappersByIdAccessGroupErrors[keyof GetTaskwrappersByIdAccessGroupErrors];

export type GetTaskwrappersByIdAccessGroupResponses = {
  /**
   * successful operation
   */
  200: AccessGroupResponse;
};

export type GetTaskwrappersByIdAccessGroupResponse =
  GetTaskwrappersByIdAccessGroupResponses[keyof GetTaskwrappersByIdAccessGroupResponses];

export type GetTaskwrappersByIdRelationshipsAccessGroupData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/taskwrappers/{id}/relationships/accessGroup';
};

export type GetTaskwrappersByIdRelationshipsAccessGroupErrors = {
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

export type GetTaskwrappersByIdRelationshipsAccessGroupError =
  GetTaskwrappersByIdRelationshipsAccessGroupErrors[keyof GetTaskwrappersByIdRelationshipsAccessGroupErrors];

export type GetTaskwrappersByIdRelationshipsAccessGroupResponses = {
  /**
   * successful operation
   */
  200: TaskWrapperRelationAccessGroupGetResponse;
};

export type GetTaskwrappersByIdRelationshipsAccessGroupResponse =
  GetTaskwrappersByIdRelationshipsAccessGroupResponses[keyof GetTaskwrappersByIdRelationshipsAccessGroupResponses];

export type PatchTaskwrappersByIdRelationshipsAccessGroupData = {
  body: TaskWrapperRelationAccessGroup;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/taskwrappers/{id}/relationships/accessGroup';
};

export type PatchTaskwrappersByIdRelationshipsAccessGroupErrors = {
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

export type PatchTaskwrappersByIdRelationshipsAccessGroupError =
  PatchTaskwrappersByIdRelationshipsAccessGroupErrors[keyof PatchTaskwrappersByIdRelationshipsAccessGroupErrors];

export type PatchTaskwrappersByIdRelationshipsAccessGroupResponses = {
  /**
   * Successfull operation
   */
  204: void;
};

export type PatchTaskwrappersByIdRelationshipsAccessGroupResponse =
  PatchTaskwrappersByIdRelationshipsAccessGroupResponses[keyof PatchTaskwrappersByIdRelationshipsAccessGroupResponses];

export type GetTaskwrappersByIdHashlistData = {
  body?: never;
  path: {
    id: number;
  };
  query?: {
    /**
     * Relationships to include in the response, comma seperated. Possible options: accessGroup, hashType, hashes, hashlists, tasks
     */
    include?: Array<'accessGroup' | 'hashType' | 'hashes' | 'hashlists' | 'tasks'>;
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
  url: '/api/v2/ui/taskwrappers/{id}/hashlist';
};

export type GetTaskwrappersByIdHashlistErrors = {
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

export type GetTaskwrappersByIdHashlistError =
  GetTaskwrappersByIdHashlistErrors[keyof GetTaskwrappersByIdHashlistErrors];

export type GetTaskwrappersByIdHashlistResponses = {
  /**
   * successful operation
   */
  200: HashlistResponse;
};

export type GetTaskwrappersByIdHashlistResponse =
  GetTaskwrappersByIdHashlistResponses[keyof GetTaskwrappersByIdHashlistResponses];

export type GetTaskwrappersByIdRelationshipsHashlistData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/taskwrappers/{id}/relationships/hashlist';
};

export type GetTaskwrappersByIdRelationshipsHashlistErrors = {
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

export type GetTaskwrappersByIdRelationshipsHashlistError =
  GetTaskwrappersByIdRelationshipsHashlistErrors[keyof GetTaskwrappersByIdRelationshipsHashlistErrors];

export type GetTaskwrappersByIdRelationshipsHashlistResponses = {
  /**
   * successful operation
   */
  200: TaskWrapperRelationHashlistGetResponse;
};

export type GetTaskwrappersByIdRelationshipsHashlistResponse =
  GetTaskwrappersByIdRelationshipsHashlistResponses[keyof GetTaskwrappersByIdRelationshipsHashlistResponses];

export type GetTaskwrappersByIdHashTypeData = {
  body?: never;
  path: {
    id: number;
  };
  query?: {
    /**
     * Relationships to include in the response, comma seperated. Possible options: crackerBinaries
     */
    include?: Array<'crackerBinaries'>;
  };
  url: '/api/v2/ui/taskwrappers/{id}/hashType';
};

export type GetTaskwrappersByIdHashTypeErrors = {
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

export type GetTaskwrappersByIdHashTypeError =
  GetTaskwrappersByIdHashTypeErrors[keyof GetTaskwrappersByIdHashTypeErrors];

export type GetTaskwrappersByIdHashTypeResponses = {
  /**
   * successful operation
   */
  200: HashTypeResponse;
};

export type GetTaskwrappersByIdHashTypeResponse =
  GetTaskwrappersByIdHashTypeResponses[keyof GetTaskwrappersByIdHashTypeResponses];

export type GetTaskwrappersByIdRelationshipsHashTypeData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/taskwrappers/{id}/relationships/hashType';
};

export type GetTaskwrappersByIdRelationshipsHashTypeErrors = {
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

export type GetTaskwrappersByIdRelationshipsHashTypeError =
  GetTaskwrappersByIdRelationshipsHashTypeErrors[keyof GetTaskwrappersByIdRelationshipsHashTypeErrors];

export type GetTaskwrappersByIdRelationshipsHashTypeResponses = {
  /**
   * successful operation
   */
  200: TaskWrapperRelationHashTypeGetResponse;
};

export type GetTaskwrappersByIdRelationshipsHashTypeResponse =
  GetTaskwrappersByIdRelationshipsHashTypeResponses[keyof GetTaskwrappersByIdRelationshipsHashTypeResponses];

export type GetTaskwrappersByIdTaskData = {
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
  url: '/api/v2/ui/taskwrappers/{id}/task';
};

export type GetTaskwrappersByIdTaskErrors = {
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

export type GetTaskwrappersByIdTaskError = GetTaskwrappersByIdTaskErrors[keyof GetTaskwrappersByIdTaskErrors];

export type GetTaskwrappersByIdTaskResponses = {
  /**
   * successful operation
   */
  200: TaskResponse;
};

export type GetTaskwrappersByIdTaskResponse = GetTaskwrappersByIdTaskResponses[keyof GetTaskwrappersByIdTaskResponses];

export type GetTaskwrappersByIdRelationshipsTaskData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/taskwrappers/{id}/relationships/task';
};

export type GetTaskwrappersByIdRelationshipsTaskErrors = {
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

export type GetTaskwrappersByIdRelationshipsTaskError =
  GetTaskwrappersByIdRelationshipsTaskErrors[keyof GetTaskwrappersByIdRelationshipsTaskErrors];

export type GetTaskwrappersByIdRelationshipsTaskResponses = {
  /**
   * successful operation
   */
  200: TaskWrapperRelationTaskGetResponse;
};

export type GetTaskwrappersByIdRelationshipsTaskResponse =
  GetTaskwrappersByIdRelationshipsTaskResponses[keyof GetTaskwrappersByIdRelationshipsTaskResponses];

export type GetTaskwrappersByIdTasksData = {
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
  url: '/api/v2/ui/taskwrappers/{id}/tasks';
};

export type GetTaskwrappersByIdTasksErrors = {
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

export type GetTaskwrappersByIdTasksError = GetTaskwrappersByIdTasksErrors[keyof GetTaskwrappersByIdTasksErrors];

export type GetTaskwrappersByIdTasksResponses = {
  /**
   * successful operation
   */
  200: TaskListResponse;
};

export type GetTaskwrappersByIdTasksResponse =
  GetTaskwrappersByIdTasksResponses[keyof GetTaskwrappersByIdTasksResponses];

export type GetTaskwrappersByIdRelationshipsTasksData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/taskwrappers/{id}/relationships/tasks';
};

export type GetTaskwrappersByIdRelationshipsTasksErrors = {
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

export type GetTaskwrappersByIdRelationshipsTasksError =
  GetTaskwrappersByIdRelationshipsTasksErrors[keyof GetTaskwrappersByIdRelationshipsTasksErrors];

export type GetTaskwrappersByIdRelationshipsTasksResponses = {
  /**
   * successful operation
   */
  200: TaskWrapperRelationTasksGetResponse;
};

export type GetTaskwrappersByIdRelationshipsTasksResponse =
  GetTaskwrappersByIdRelationshipsTasksResponses[keyof GetTaskwrappersByIdRelationshipsTasksResponses];

export type DeleteTaskwrappersByIdData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/taskwrappers/{id}';
};

export type DeleteTaskwrappersByIdErrors = {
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

export type DeleteTaskwrappersByIdError = DeleteTaskwrappersByIdErrors[keyof DeleteTaskwrappersByIdErrors];

export type DeleteTaskwrappersByIdResponses = {
  /**
   * successfully deleted
   */
  204: void;
};

export type DeleteTaskwrappersByIdResponse = DeleteTaskwrappersByIdResponses[keyof DeleteTaskwrappersByIdResponses];

export type GetTaskwrappersByIdData = {
  body?: never;
  path: {
    id: number;
  };
  query?: {
    /**
     * Relationships to include in the response, comma seperated. Possible options: accessGroup, hashlist, hashType, task, tasks
     */
    include?: Array<'accessGroup' | 'hashlist' | 'hashType' | 'task' | 'tasks'>;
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
  url: '/api/v2/ui/taskwrappers/{id}';
};

export type GetTaskwrappersByIdErrors = {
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

export type GetTaskwrappersByIdError = GetTaskwrappersByIdErrors[keyof GetTaskwrappersByIdErrors];

export type GetTaskwrappersByIdResponses = {
  /**
   * successful operation
   */
  200: TaskWrapperResponse;
};

export type GetTaskwrappersByIdResponse = GetTaskwrappersByIdResponses[keyof GetTaskwrappersByIdResponses];

export type PatchTaskwrappersByIdData = {
  body: TaskWrapperPatch;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/taskwrappers/{id}';
};

export type PatchTaskwrappersByIdErrors = {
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

export type PatchTaskwrappersByIdError = PatchTaskwrappersByIdErrors[keyof PatchTaskwrappersByIdErrors];

export type PatchTaskwrappersByIdResponses = {
  /**
   * successful operation
   */
  200: TaskWrapperPostPatchResponse;
};

export type PatchTaskwrappersByIdResponse = PatchTaskwrappersByIdResponses[keyof PatchTaskwrappersByIdResponses];
