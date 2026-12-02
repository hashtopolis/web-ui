import * as z from 'zod';

import { zAgentResponse } from './agent';
import { zTaskResponse } from './task';

export const zSpeedResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  links: z.object({
    self: z.string().default('/api/v2/ui/speeds/1')
  }),
  data: z.object({
    id: z.int(),
    type: z.literal('speed'),
    attributes: z.object({
      agentId: z.int(),
      taskId: z.int(),
      speed: z.number(),
      time: z.number()
    }),
    links: z.object({
      self: z.string().default('/api/v2/ui/speeds/1')
    }),
    relationships: z.object({
      agent: z.object({
        links: z.object({
          self: z.string().default('/api/v2/ui/speeds/relationships/agent'),
          related: z.string().default('/api/v2/ui/speeds/agent')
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
          self: z.string().default('/api/v2/ui/speeds/relationships/task'),
          related: z.string().default('/api/v2/ui/speeds/task')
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

export const zSpeedListResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  links: z.object({
    self: z.string().default('/api/v2/ui/speeds?page[size]=25'),
    first: z.string().default('/api/v2/ui/speeds?page[size]=25'),
    last: z
      .string()
      .nullable()
      .default(
        '/api/v2/ui/speeds?page[size]=25&page[before]=eyJwcmltYXJ5Ijp7InNvbWVVbnFpdWVGaWVsZCI6MTIzfSwic2Vjb25kYXJ5Ijp7InNvbWVPdGhlck9wdGlvbmFsRmllbGQiOiJGb28ifX0='
      ),
    next: z
      .string()
      .nullable()
      .default(
        '/api/v2/ui/speeds?page[size]=25&page[after]=eyJwcmltYXJ5Ijp7InNvbWVVbnFpdWVGaWVsZCI6MTIzfSwic2Vjb25kYXJ5Ijp7InNvbWVPdGhlck9wdGlvbmFsRmllbGQiOiJGb28ifX0='
      ),
    prev: z
      .string()
      .nullable()
      .default(
        '/api/v2/ui/speeds?page[size]=25&page[before]=eyJwcmltYXJ5Ijp7InNvbWVVbnFpdWVGaWVsZCI6MTIzfSwic2Vjb25kYXJ5Ijp7InNvbWVPdGhlck9wdGlvbmFsRmllbGQiOiJGb28ifX0='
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
      type: z.literal('speed'),
      attributes: z.object({
        agentId: z.int(),
        taskId: z.int(),
        speed: z.number(),
        time: z.number()
      }),
      links: z.object({
        self: z.string().default('/api/v2/ui/speeds/1')
      }),
      relationships: z.object({
        agent: z.object({
          links: z.object({
            self: z.string().default('/api/v2/ui/speeds/relationships/agent'),
            related: z.string().default('/api/v2/ui/speeds/agent')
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
            self: z.string().default('/api/v2/ui/speeds/relationships/task'),
            related: z.string().default('/api/v2/ui/speeds/task')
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

export const zSpeedCountResponse = z.object({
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

export const zSpeedRelationAgent = z.object({
  data: z.object({
    type: z.literal('agent'),
    id: z.int()
  })
});

export const zSpeedRelationAgentGetResponse = z.object({
  data: z
    .object({
      type: z.literal('agent'),
      id: z.int()
    })
    .nullable()
});

export const zSpeedRelationTask = z.object({
  data: z.object({
    type: z.literal('task'),
    id: z.int()
  })
});

export const zSpeedRelationTaskGetResponse = z.object({
  data: z
    .object({
      type: z.literal('task'),
      id: z.int()
    })
    .nullable()
});

export const zGetSpeedsQuery = z.object({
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
  include: z.array(z.enum(['agent', 'task'])).optional()
});

/**
 * successful operation
 */
export const zGetSpeedsResponse = zSpeedListResponse;

export const zGetSpeedsCountQuery = z.object({
  filter: z.record(z.string(), z.string()).optional(),
  include_total: z.boolean().optional()
});

/**
 * successful operation
 */
export const zGetSpeedsCountResponse = zSpeedCountResponse;

export const zGetSpeedsByIdAgentPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * successful operation
 */
export const zGetSpeedsByIdAgentResponse = zAgentResponse;

export const zGetSpeedsByIdRelationshipsAgentPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * successful operation
 */
export const zGetSpeedsByIdRelationshipsAgentResponse = zSpeedRelationAgentGetResponse;

export const zPatchSpeedsByIdRelationshipsAgentBody = zSpeedRelationAgent;

export const zPatchSpeedsByIdRelationshipsAgentPath = z.object({
  id: z.int()
});

/**
 * Successfull operation
 */
export const zPatchSpeedsByIdRelationshipsAgentResponse = z.void();

export const zGetSpeedsByIdTaskPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * successful operation
 */
export const zGetSpeedsByIdTaskResponse = zTaskResponse;

export const zGetSpeedsByIdRelationshipsTaskPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * successful operation
 */
export const zGetSpeedsByIdRelationshipsTaskResponse = zSpeedRelationTaskGetResponse;

export const zPatchSpeedsByIdRelationshipsTaskBody = zSpeedRelationTask;

export const zPatchSpeedsByIdRelationshipsTaskPath = z.object({
  id: z.int()
});

/**
 * Successfull operation
 */
export const zPatchSpeedsByIdRelationshipsTaskResponse = z.void();

export const zGetSpeedsByIdPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

export const zGetSpeedsByIdQuery = z.object({
  include: z.array(z.enum(['agent', 'task'])).optional()
});

/**
 * successful operation
 */
export const zGetSpeedsByIdResponse = zSpeedResponse;
