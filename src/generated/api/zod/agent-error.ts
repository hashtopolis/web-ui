import * as z from 'zod';

import { zTaskResponse } from './task';

export const zAgentErrorDeleteMultiple = z.object({
  data: z.array(
    z.object({
      id: z.int(),
      type: z.literal('agentError')
    })
  )
});

export const zAgentErrorResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  links: z.object({
    self: z.string().default('/api/v2/ui/agenterrors/1')
  }),
  data: z.object({
    id: z.int(),
    type: z.literal('agentError'),
    attributes: z.object({
      agentId: z.int(),
      taskId: z.int(),
      chunkId: z.int().nullable(),
      time: z.number(),
      error: z.string()
    }),
    links: z.object({
      self: z.string().default('/api/v2/ui/agenterrors/1')
    }),
    relationships: z.object({
      task: z.object({
        links: z.object({
          self: z.string().default('/api/v2/ui/agenterrors/relationships/task'),
          related: z.string().default('/api/v2/ui/agenterrors/task')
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
          preprocessorCommand: z.string(),
          totalAssignedAgents: z.int().optional(),
          dispatched: z.string().optional(),
          searched: z.string().optional(),
          status: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).optional(),
          totalNumberOfChunks: z.int().optional(),
          currentSpeed: z.int().optional(),
          estimatedTime: z.int().optional(),
          cprogress: z.int().optional(),
          timeSpent: z.int().optional(),
          cracked: z.int().optional()
        })
      })
    )
    .optional()
});

export const zAgentErrorListResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  links: z.object({
    self: z.string().default('/api/v2/ui/agenterrors?page[size]=25'),
    first: z.string().default('/api/v2/ui/agenterrors?page[size]=25'),
    last: z
      .string()
      .nullable()
      .default(
        '/api/v2/ui/agenterrors?page[size]=25&page[before]=eyJwcmltYXJ5Ijp7InNvbWVVbnFpdWVGaWVsZCI6MTIzfSwic2Vjb25kYXJ5Ijp7InNvbWVPdGhlck9wdGlvbmFsRmllbGQiOiJGb28ifX0='
      ),
    next: z
      .string()
      .nullable()
      .default(
        '/api/v2/ui/agenterrors?page[size]=25&page[after]=eyJwcmltYXJ5Ijp7InNvbWVVbnFpdWVGaWVsZCI6MTIzfSwic2Vjb25kYXJ5Ijp7InNvbWVPdGhlck9wdGlvbmFsRmllbGQiOiJGb28ifX0='
      ),
    prev: z
      .string()
      .nullable()
      .default(
        '/api/v2/ui/agenterrors?page[size]=25&page[before]=eyJwcmltYXJ5Ijp7InNvbWVVbnFpdWVGaWVsZCI6MTIzfSwic2Vjb25kYXJ5Ijp7InNvbWVPdGhlck9wdGlvbmFsRmllbGQiOiJGb28ifX0='
      )
  }),
  meta: z.object({
    page: z.object({
      total_elements: z.int()
    })
  }),
  data: z.array(
    z.object({
      id: z.int(),
      type: z.literal('agentError'),
      attributes: z.object({
        agentId: z.int(),
        taskId: z.int(),
        chunkId: z.int().nullable(),
        time: z.number(),
        error: z.string()
      }),
      links: z.object({
        self: z.string().default('/api/v2/ui/agenterrors/1')
      }),
      relationships: z.object({
        task: z.object({
          links: z.object({
            self: z.string().default('/api/v2/ui/agenterrors/relationships/task'),
            related: z.string().default('/api/v2/ui/agenterrors/task')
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
          preprocessorCommand: z.string(),
          totalAssignedAgents: z.int().optional(),
          dispatched: z.string().optional(),
          searched: z.string().optional(),
          status: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).optional(),
          totalNumberOfChunks: z.int().optional(),
          currentSpeed: z.int().optional(),
          estimatedTime: z.int().optional(),
          cprogress: z.int().optional(),
          timeSpent: z.int().optional(),
          cracked: z.int().optional()
        })
      })
    )
    .optional()
});

export const zAgentErrorCountResponse = z.object({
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

export const zAgentErrorRelationTaskGetResponse = z.object({
  data: z
    .object({
      type: z.literal('task'),
      id: z.int()
    })
    .nullable()
});

export const zDeleteAgenterrorsBody = zAgentErrorDeleteMultiple;

/**
 * successfully deleted
 */
export const zDeleteAgenterrorsResponse = z.void();

export const zGetAgenterrorsQuery = z.object({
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
  sort: z.array(z.string()).optional(),
  include: z.array(z.enum(['task'])).optional(),
  aggregate: z
    .object({
      task: z
        .string()
        .regex(
          /^(totalAssignedAgents|dispatched|searched|status|totalNumberOfChunks|currentSpeed|estimatedTime|cprogress|timeSpent|cracked)(,(totalAssignedAgents|dispatched|searched|status|totalNumberOfChunks|currentSpeed|estimatedTime|cprogress|timeSpent|cracked))*$/
        )
        .optional()
    })
    .optional()
});

/**
 * successful operation
 */
export const zGetAgenterrorsResponse = zAgentErrorListResponse;

export const zGetAgenterrorsCountQuery = z.object({
  filter: z.record(z.string(), z.string()).optional(),
  include_total: z.boolean().optional()
});

/**
 * successful operation
 */
export const zGetAgenterrorsCountResponse = zAgentErrorCountResponse;

export const zGetAgenterrorsByIdTaskPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

export const zGetAgenterrorsByIdTaskQuery = z.object({
  include: z
    .array(z.enum(['crackerBinary', 'crackerBinaryType', 'hashlist', 'assignedAgents', 'files', 'speeds']))
    .optional(),
  aggregate: z
    .object({
      task: z
        .string()
        .regex(
          /^(totalAssignedAgents|dispatched|searched|status|totalNumberOfChunks|currentSpeed|estimatedTime|cprogress|timeSpent|cracked)(,(totalAssignedAgents|dispatched|searched|status|totalNumberOfChunks|currentSpeed|estimatedTime|cprogress|timeSpent|cracked))*$/
        )
        .optional(),
      agent: z
        .string()
        .regex(/^(crackingTime)(,(crackingTime))*$/)
        .optional()
    })
    .optional()
});

/**
 * successful operation
 */
export const zGetAgenterrorsByIdTaskResponse = zTaskResponse;

export const zGetAgenterrorsByIdRelationshipsTaskPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * successful operation
 */
export const zGetAgenterrorsByIdRelationshipsTaskResponse = zAgentErrorRelationTaskGetResponse;

export const zDeleteAgenterrorsByIdPath = z.object({
  id: z.int()
});

/**
 * successfully deleted
 */
export const zDeleteAgenterrorsByIdResponse = z.void();

export const zGetAgenterrorsByIdPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

export const zGetAgenterrorsByIdQuery = z.object({
  include: z.array(z.enum(['task'])).optional(),
  aggregate: z
    .object({
      task: z
        .string()
        .regex(
          /^(totalAssignedAgents|dispatched|searched|status|totalNumberOfChunks|currentSpeed|estimatedTime|cprogress|timeSpent|cracked)(,(totalAssignedAgents|dispatched|searched|status|totalNumberOfChunks|currentSpeed|estimatedTime|cprogress|timeSpent|cracked))*$/
        )
        .optional()
    })
    .optional()
});

/**
 * successful operation
 */
export const zGetAgenterrorsByIdResponse = zAgentErrorResponse;
