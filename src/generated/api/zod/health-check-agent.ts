import * as z from 'zod';

import { zAgentResponse } from './agent';
import { zHealthCheckResponse } from './health-check';

export const zHealthCheckAgentResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  links: z.object({
    self: z.string().default('/api/v2/ui/healthcheckagents/1')
  }),
  data: z.object({
    id: z.int(),
    type: z.literal('healthCheckAgent'),
    attributes: z.object({
      healthCheckId: z.int(),
      agentId: z.int(),
      status: z.union([z.literal(-1), z.literal(0), z.literal(1)]),
      cracked: z.int(),
      numGpus: z.int(),
      start: z.number(),
      end: z.number(),
      errors: z.string()
    }),
    links: z.object({
      self: z.string().default('/api/v2/ui/healthcheckagents/1')
    }),
    relationships: z.object({
      agent: z.object({
        links: z.object({
          self: z.string().default('/api/v2/ui/healthcheckagents/relationships/agent'),
          related: z.string().default('/api/v2/ui/healthcheckagents/agent')
        }),
        data: z
          .object({
            type: z.literal('agent'),
            id: z.int()
          })
          .nullish()
      }),
      healthCheck: z.object({
        links: z.object({
          self: z.string().default('/api/v2/ui/healthcheckagents/relationships/healthCheck'),
          related: z.string().default('/api/v2/ui/healthcheckagents/healthCheck')
        }),
        data: z
          .object({
            type: z.literal('healthCheck'),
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
            clientSignature: z.string(),
            crackingTime: z.int().optional()
          })
        }),
        z.object({
          id: z.int(),
          type: z.literal('healthCheck'),
          attributes: z.object({
            time: z.number(),
            status: z.union([z.literal(-1), z.literal(0), z.literal(1)]),
            checkType: z.literal(0),
            hashtypeId: z.union([z.literal(0), z.literal(3200)]),
            crackerBinaryId: z.int(),
            expectedCracks: z.int(),
            attackCmd: z.string()
          })
        })
      ])
    )
    .optional()
});

export const zHealthCheckAgentListResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  links: z.object({
    self: z.string().default('/api/v2/ui/healthcheckagents?page[size]=25'),
    first: z.string().default('/api/v2/ui/healthcheckagents?page[size]=25'),
    last: z
      .string()
      .nullable()
      .default(
        '/api/v2/ui/healthcheckagents?page[size]=25&page[before]=eyJwcmltYXJ5Ijp7InNvbWVVbnFpdWVGaWVsZCI6MTIzfSwic2Vjb25kYXJ5Ijp7InNvbWVPdGhlck9wdGlvbmFsRmllbGQiOiJGb28ifX0='
      ),
    next: z
      .string()
      .nullable()
      .default(
        '/api/v2/ui/healthcheckagents?page[size]=25&page[after]=eyJwcmltYXJ5Ijp7InNvbWVVbnFpdWVGaWVsZCI6MTIzfSwic2Vjb25kYXJ5Ijp7InNvbWVPdGhlck9wdGlvbmFsRmllbGQiOiJGb28ifX0='
      ),
    prev: z
      .string()
      .nullable()
      .default(
        '/api/v2/ui/healthcheckagents?page[size]=25&page[before]=eyJwcmltYXJ5Ijp7InNvbWVVbnFpdWVGaWVsZCI6MTIzfSwic2Vjb25kYXJ5Ijp7InNvbWVPdGhlck9wdGlvbmFsRmllbGQiOiJGb28ifX0='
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
      type: z.literal('healthCheckAgent'),
      attributes: z.object({
        healthCheckId: z.int(),
        agentId: z.int(),
        status: z.union([z.literal(-1), z.literal(0), z.literal(1)]),
        cracked: z.int(),
        numGpus: z.int(),
        start: z.number(),
        end: z.number(),
        errors: z.string()
      }),
      links: z.object({
        self: z.string().default('/api/v2/ui/healthcheckagents/1')
      }),
      relationships: z.object({
        agent: z.object({
          links: z.object({
            self: z.string().default('/api/v2/ui/healthcheckagents/relationships/agent'),
            related: z.string().default('/api/v2/ui/healthcheckagents/agent')
          }),
          data: z
            .object({
              type: z.literal('agent'),
              id: z.int()
            })
            .nullish()
        }),
        healthCheck: z.object({
          links: z.object({
            self: z.string().default('/api/v2/ui/healthcheckagents/relationships/healthCheck'),
            related: z.string().default('/api/v2/ui/healthcheckagents/healthCheck')
          }),
          data: z
            .object({
              type: z.literal('healthCheck'),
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
            clientSignature: z.string(),
            crackingTime: z.int().optional()
          })
        }),
        z.object({
          id: z.int(),
          type: z.literal('healthCheck'),
          attributes: z.object({
            time: z.number(),
            status: z.union([z.literal(-1), z.literal(0), z.literal(1)]),
            checkType: z.literal(0),
            hashtypeId: z.union([z.literal(0), z.literal(3200)]),
            crackerBinaryId: z.int(),
            expectedCracks: z.int(),
            attackCmd: z.string()
          })
        })
      ])
    )
    .optional()
});

export const zHealthCheckAgentCountResponse = z.object({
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

export const zHealthCheckAgentRelationAgentGetResponse = z.object({
  data: z
    .object({
      type: z.literal('agent'),
      id: z.int()
    })
    .nullable()
});

export const zHealthCheckAgentRelationHealthCheckGetResponse = z.object({
  data: z
    .object({
      type: z.literal('healthCheck'),
      id: z.int()
    })
    .nullable()
});

export const zGetHealthcheckagentsQuery = z.object({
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
  include: z.array(z.enum(['agent', 'healthCheck'])).optional(),
  aggregate: z
    .object({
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
export const zGetHealthcheckagentsResponse = zHealthCheckAgentListResponse;

export const zGetHealthcheckagentsCountQuery = z.object({
  filter: z.record(z.string(), z.string()).optional(),
  include_total: z.boolean().optional()
});

/**
 * successful operation
 */
export const zGetHealthcheckagentsCountResponse = zHealthCheckAgentCountResponse;

export const zGetHealthcheckagentsByIdAgentPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

export const zGetHealthcheckagentsByIdAgentQuery = z.object({
  include: z
    .array(z.enum(['user', 'accessGroups', 'agentStats', 'agentErrors', 'chunks', 'tasks', 'assignments']))
    .optional(),
  aggregate: z
    .object({
      agent: z
        .string()
        .regex(/^(crackingTime)(,(crackingTime))*$/)
        .optional(),
      task: z
        .string()
        .regex(
          /^(totalAssignedAgents|dispatched|searched|status|totalNumberOfChunks|currentSpeed|estimatedTime|cprogress|timeSpent|cracked)(,(totalAssignedAgents|dispatched|searched|status|totalNumberOfChunks|currentSpeed|estimatedTime|cprogress|timeSpent|cracked))*$/
        )
        .optional(),
      assignment: z
        .string()
        .regex(
          /^(crackingTime|cracked|currentSpeed|currentChunkId|searched)(,(crackingTime|cracked|currentSpeed|currentChunkId|searched))*$/
        )
        .optional()
    })
    .optional()
});

/**
 * successful operation
 */
export const zGetHealthcheckagentsByIdAgentResponse = zAgentResponse;

export const zGetHealthcheckagentsByIdRelationshipsAgentPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * successful operation
 */
export const zGetHealthcheckagentsByIdRelationshipsAgentResponse = zHealthCheckAgentRelationAgentGetResponse;

export const zGetHealthcheckagentsByIdHealthCheckPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

export const zGetHealthcheckagentsByIdHealthCheckQuery = z.object({
  include: z.array(z.enum(['crackerBinary', 'hashType', 'healthCheckAgents'])).optional()
});

/**
 * successful operation
 */
export const zGetHealthcheckagentsByIdHealthCheckResponse = zHealthCheckResponse;

export const zGetHealthcheckagentsByIdRelationshipsHealthCheckPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * successful operation
 */
export const zGetHealthcheckagentsByIdRelationshipsHealthCheckResponse =
  zHealthCheckAgentRelationHealthCheckGetResponse;

export const zGetHealthcheckagentsByIdPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

export const zGetHealthcheckagentsByIdQuery = z.object({
  include: z.array(z.enum(['agent', 'healthCheck'])).optional(),
  aggregate: z
    .object({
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
export const zGetHealthcheckagentsByIdResponse = zHealthCheckAgentResponse;
