import * as z from 'zod';

import { zAgentResponse } from './agent';
import { zTaskResponse } from './task';

export const zAgentAssignmentCreate = z.object({
  data: z.object({
    type: z.literal('agentAssignment'),
    attributes: z.object({
      taskId: z.int(),
      agentId: z.int(),
      benchmark: z.string()
    })
  })
});

export const zAgentAssignmentPatch = z.object({
  data: z.object({
    type: z.literal('agentAssignment'),
    attributes: z.object({
      benchmark: z.string().optional()
    })
  })
});

export const zAgentAssignmentPatchMultiple = z.object({
  data: z.array(
    z.object({
      id: z.int(),
      type: z.literal('agentAssignment'),
      attributes: z.object({
        benchmark: z.string().optional()
      })
    })
  )
});

export const zAgentAssignmentDeleteMultiple = z.object({
  data: z.array(
    z.object({
      id: z.int(),
      type: z.literal('agentAssignment')
    })
  )
});

export const zAgentAssignmentResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  links: z.object({
    self: z.string().default('/api/v2/ui/agentassignments/1')
  }),
  data: z.object({
    id: z.int(),
    type: z.literal('agentAssignment'),
    attributes: z.object({
      taskId: z.int(),
      agentId: z.int(),
      benchmark: z.string(),
      crackingTime: z.int().optional(),
      cracked: z.int().optional(),
      currentSpeed: z.int().optional(),
      currentChunkId: z.int().optional(),
      searched: z.int().optional()
    }),
    links: z.object({
      self: z.string().default('/api/v2/ui/agentassignments/1')
    }),
    relationships: z.object({
      agent: z.object({
        links: z.object({
          self: z.string().default('/api/v2/ui/agentassignments/relationships/agent'),
          related: z.string().default('/api/v2/ui/agentassignments/agent')
        }),
        data: z
          .object({
            type: z.literal('agent'),
            id: z.int()
          })
          .nullish()
      }),
      task: z.object({
        links: z.object({
          self: z.string().default('/api/v2/ui/agentassignments/relationships/task'),
          related: z.string().default('/api/v2/ui/agentassignments/task')
        }),
        data: z
          .object({
            type: z.literal('task'),
            id: z.int()
          })
          .nullish()
      })
    })
  }),
  included: z
    .array(
      z.union([
        z.object({
          id: z.int(),
          type: z.literal('agent'),
          attributes: z.object({
            agentName: z.string(),
            uid: z.string(),
            os: z.union([z.literal(0), z.literal(1), z.literal(2)]),
            devices: z.string(),
            cmdPars: z.string(),
            ignoreErrors: z.union([z.literal(0), z.literal(1), z.literal(2)]),
            isActive: z.boolean(),
            isTrusted: z.boolean(),
            token: z.string(),
            lastAct: z.string(),
            lastTime: z.number(),
            lastIp: z.string(),
            userId: z.int().nullable(),
            cpuOnly: z.boolean(),
            clientSignature: z.string()
          })
        }),
        z.object({
          id: z.int(),
          type: z.literal('task'),
          attributes: z.object({
            taskName: z.string(),
            attackCmd: z.string(),
            chunkTime: z.int(),
            statusTimer: z.int(),
            keyspace: z.number(),
            keyspaceProgress: z.number(),
            priority: z.int(),
            maxAgents: z.int(),
            color: z.string().nullable(),
            isSmall: z.boolean(),
            isCpuTask: z.boolean(),
            useNewBench: z.boolean(),
            skipKeyspace: z.number(),
            crackerBinaryId: z.int(),
            crackerBinaryTypeId: z.int().nullable(),
            taskWrapperId: z.int(),
            isArchived: z.boolean(),
            notes: z.string(),
            staticChunks: z.int(),
            chunkSize: z.number(),
            forcePipe: z.boolean(),
            preprocessorId: z.int(),
            preprocessorCommand: z.string()
          })
        })
      ])
    )
    .optional()
});

export const zAgentAssignmentPostPatchResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  links: z.object({
    self: z.string().default('/api/v2/ui/agentassignments/1')
  }),
  data: z.object({
    id: z.int(),
    type: z.literal('agentAssignment'),
    attributes: z.object({
      taskId: z.int(),
      agentId: z.int(),
      benchmark: z.string(),
      crackingTime: z.int().optional(),
      cracked: z.int().optional(),
      currentSpeed: z.int().optional(),
      currentChunkId: z.int().optional(),
      searched: z.int().optional()
    }),
    links: z.object({
      self: z.string().default('/api/v2/ui/agentassignments/1')
    }),
    relationships: z.object({
      agent: z.object({
        links: z.object({
          self: z.string().default('/api/v2/ui/agentassignments/relationships/agent'),
          related: z.string().default('/api/v2/ui/agentassignments/agent')
        }),
        data: z
          .object({
            type: z.literal('agent'),
            id: z.int()
          })
          .nullish()
      }),
      task: z.object({
        links: z.object({
          self: z.string().default('/api/v2/ui/agentassignments/relationships/task'),
          related: z.string().default('/api/v2/ui/agentassignments/task')
        }),
        data: z
          .object({
            type: z.literal('task'),
            id: z.int()
          })
          .nullish()
      })
    })
  }),
  included: z
    .array(
      z.union([
        z.object({
          id: z.int(),
          type: z.literal('agent'),
          attributes: z.object({
            agentName: z.string(),
            uid: z.string(),
            os: z.union([z.literal(0), z.literal(1), z.literal(2)]),
            devices: z.string(),
            cmdPars: z.string(),
            ignoreErrors: z.union([z.literal(0), z.literal(1), z.literal(2)]),
            isActive: z.boolean(),
            isTrusted: z.boolean(),
            token: z.string(),
            lastAct: z.string(),
            lastTime: z.number(),
            lastIp: z.string(),
            userId: z.int().nullable(),
            cpuOnly: z.boolean(),
            clientSignature: z.string()
          })
        }),
        z.object({
          id: z.int(),
          type: z.literal('task'),
          attributes: z.object({
            taskName: z.string(),
            attackCmd: z.string(),
            chunkTime: z.int(),
            statusTimer: z.int(),
            keyspace: z.number(),
            keyspaceProgress: z.number(),
            priority: z.int(),
            maxAgents: z.int(),
            color: z.string().nullable(),
            isSmall: z.boolean(),
            isCpuTask: z.boolean(),
            useNewBench: z.boolean(),
            skipKeyspace: z.number(),
            crackerBinaryId: z.int(),
            crackerBinaryTypeId: z.int().nullable(),
            taskWrapperId: z.int(),
            isArchived: z.boolean(),
            notes: z.string(),
            staticChunks: z.int(),
            chunkSize: z.number(),
            forcePipe: z.boolean(),
            preprocessorId: z.int(),
            preprocessorCommand: z.string()
          })
        })
      ])
    )
    .optional()
});

export const zAgentAssignmentListResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  links: z.object({
    self: z.string().default('/api/v2/ui/agentassignments?page[size]=25'),
    first: z.string().default('/api/v2/ui/agentassignments?page[size]=25'),
    last: z
      .string()
      .nullable()
      .default(
        '/api/v2/ui/agentassignments?page[size]=25&page[before]=eyJwcmltYXJ5Ijp7InNvbWVVbnFpdWVGaWVsZCI6MTIzfSwic2Vjb25kYXJ5Ijp7InNvbWVPdGhlck9wdGlvbmFsRmllbGQiOiJGb28ifX0='
      ),
    next: z
      .string()
      .nullable()
      .default(
        '/api/v2/ui/agentassignments?page[size]=25&page[after]=eyJwcmltYXJ5Ijp7InNvbWVVbnFpdWVGaWVsZCI6MTIzfSwic2Vjb25kYXJ5Ijp7InNvbWVPdGhlck9wdGlvbmFsRmllbGQiOiJGb28ifX0='
      ),
    prev: z
      .string()
      .nullable()
      .default(
        '/api/v2/ui/agentassignments?page[size]=25&page[before]=eyJwcmltYXJ5Ijp7InNvbWVVbnFpdWVGaWVsZCI6MTIzfSwic2Vjb25kYXJ5Ijp7InNvbWVPdGhlck9wdGlvbmFsRmllbGQiOiJGb28ifX0='
      )
  }),
  meta: z.object({
    serverTime: z.int().optional(),
    page: z.object({
      total_elements: z.int()
    })
  }),
  data: z.array(
    z.object({
      id: z.int(),
      type: z.literal('agentAssignment'),
      attributes: z.object({
        taskId: z.int(),
        agentId: z.int(),
        benchmark: z.string(),
        crackingTime: z.int().optional(),
        cracked: z.int().optional(),
        currentSpeed: z.int().optional(),
        currentChunkId: z.int().optional(),
        searched: z.int().optional()
      }),
      links: z.object({
        self: z.string().default('/api/v2/ui/agentassignments/1')
      }),
      relationships: z.object({
        agent: z.object({
          links: z.object({
            self: z.string().default('/api/v2/ui/agentassignments/relationships/agent'),
            related: z.string().default('/api/v2/ui/agentassignments/agent')
          }),
          data: z
            .object({
              type: z.literal('agent'),
              id: z.int()
            })
            .nullish()
        }),
        task: z.object({
          links: z.object({
            self: z.string().default('/api/v2/ui/agentassignments/relationships/task'),
            related: z.string().default('/api/v2/ui/agentassignments/task')
          }),
          data: z
            .object({
              type: z.literal('task'),
              id: z.int()
            })
            .nullish()
        })
      })
    })
  ),
  included: z
    .array(
      z.union([
        z.object({
          id: z.int(),
          type: z.literal('agent'),
          attributes: z.object({
            agentName: z.string(),
            uid: z.string(),
            os: z.union([z.literal(0), z.literal(1), z.literal(2)]),
            devices: z.string(),
            cmdPars: z.string(),
            ignoreErrors: z.union([z.literal(0), z.literal(1), z.literal(2)]),
            isActive: z.boolean(),
            isTrusted: z.boolean(),
            token: z.string(),
            lastAct: z.string(),
            lastTime: z.number(),
            lastIp: z.string(),
            userId: z.int().nullable(),
            cpuOnly: z.boolean(),
            clientSignature: z.string()
          })
        }),
        z.object({
          id: z.int(),
          type: z.literal('task'),
          attributes: z.object({
            taskName: z.string(),
            attackCmd: z.string(),
            chunkTime: z.int(),
            statusTimer: z.int(),
            keyspace: z.number(),
            keyspaceProgress: z.number(),
            priority: z.int(),
            maxAgents: z.int(),
            color: z.string().nullable(),
            isSmall: z.boolean(),
            isCpuTask: z.boolean(),
            useNewBench: z.boolean(),
            skipKeyspace: z.number(),
            crackerBinaryId: z.int(),
            crackerBinaryTypeId: z.int().nullable(),
            taskWrapperId: z.int(),
            isArchived: z.boolean(),
            notes: z.string(),
            staticChunks: z.int(),
            chunkSize: z.number(),
            forcePipe: z.boolean(),
            preprocessorId: z.int(),
            preprocessorCommand: z.string()
          })
        })
      ])
    )
    .optional()
});

export const zAgentAssignmentCountResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  meta: z.object({
    count: z.int(),
    total_count: z.int().optional()
  }),
  data: z.array(z.record(z.string(), z.unknown())).max(0)
});

export const zAgentAssignmentRelationAgent = z.object({
  data: z.object({
    type: z.literal('agent'),
    id: z.int()
  })
});

export const zAgentAssignmentRelationAgentGetResponse = z.object({
  data: z
    .object({
      type: z.literal('agent'),
      id: z.int()
    })
    .nullable()
});

export const zAgentAssignmentRelationTask = z.object({
  data: z.object({
    type: z.literal('task'),
    id: z.int()
  })
});

export const zAgentAssignmentRelationTaskGetResponse = z.object({
  data: z
    .object({
      type: z.literal('task'),
      id: z.int()
    })
    .nullable()
});

export const zDeleteAgentassignmentsBody = zAgentAssignmentDeleteMultiple;

/**
 * successfully deleted
 */
export const zDeleteAgentassignmentsResponse = z.void();

export const zGetAgentassignmentsQuery = z.object({
  'page[after]': z
    .string()
    .regex(/^[A-Za-z0-9+\/]*={0,2}$/)
    .optional(),
  'page[before]': z
    .string()
    .regex(/^[A-Za-z0-9+\/]*={0,2}$/)
    .optional(),
  'page[size]': z
    .int()
    .gte(1)
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
    .optional(),
  filter: z.record(z.string(), z.string()).optional(),
  include: z.array(z.enum(['agent', 'task'])).optional(),
  aggregate: z.record(z.string(), z.string()).optional()
});

/**
 * successful operation
 */
export const zGetAgentassignmentsResponse = zAgentAssignmentListResponse;

export const zPatchAgentassignmentsBody = zAgentAssignmentPatchMultiple;

/**
 * successfully updated
 */
export const zPatchAgentassignmentsResponse = z.void();

export const zPostAgentassignmentsBody = zAgentAssignmentCreate;

/**
 * successful operation
 */
export const zPostAgentassignmentsResponse = zAgentAssignmentPostPatchResponse;

export const zGetAgentassignmentsCountQuery = z.object({
  filter: z.record(z.string(), z.string()).optional(),
  include_total: z.boolean().optional()
});

/**
 * successful operation
 */
export const zGetAgentassignmentsCountResponse = zAgentAssignmentCountResponse;

export const zGetAgentassignmentsByIdAgentPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * successful operation
 */
export const zGetAgentassignmentsByIdAgentResponse = zAgentResponse;

export const zGetAgentassignmentsByIdRelationshipsAgentPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * successful operation
 */
export const zGetAgentassignmentsByIdRelationshipsAgentResponse = zAgentAssignmentRelationAgentGetResponse;

export const zPatchAgentassignmentsByIdRelationshipsAgentBody = zAgentAssignmentRelationAgent;

export const zPatchAgentassignmentsByIdRelationshipsAgentPath = z.object({
  id: z.int()
});

/**
 * Successfull operation
 */
export const zPatchAgentassignmentsByIdRelationshipsAgentResponse = z.void();

export const zGetAgentassignmentsByIdTaskPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * successful operation
 */
export const zGetAgentassignmentsByIdTaskResponse = zTaskResponse;

export const zGetAgentassignmentsByIdRelationshipsTaskPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * successful operation
 */
export const zGetAgentassignmentsByIdRelationshipsTaskResponse = zAgentAssignmentRelationTaskGetResponse;

export const zPatchAgentassignmentsByIdRelationshipsTaskBody = zAgentAssignmentRelationTask;

export const zPatchAgentassignmentsByIdRelationshipsTaskPath = z.object({
  id: z.int()
});

/**
 * Successfull operation
 */
export const zPatchAgentassignmentsByIdRelationshipsTaskResponse = z.void();

export const zDeleteAgentassignmentsByIdPath = z.object({
  id: z.int()
});

/**
 * successfully deleted
 */
export const zDeleteAgentassignmentsByIdResponse = z.void();

export const zGetAgentassignmentsByIdPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

export const zGetAgentassignmentsByIdQuery = z.object({
  include: z.array(z.enum(['agent', 'task'])).optional()
});

/**
 * successful operation
 */
export const zGetAgentassignmentsByIdResponse = zAgentAssignmentResponse;

export const zPatchAgentassignmentsByIdBody = zAgentAssignmentPatch;

export const zPatchAgentassignmentsByIdPath = z.object({
  id: z.int()
});

/**
 * successful operation
 */
export const zPatchAgentassignmentsByIdResponse = zAgentAssignmentPostPatchResponse;
