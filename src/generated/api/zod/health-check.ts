import * as z from 'zod';

import { zCrackerBinaryResponse } from './cracker-binary';
import { zHashTypeResponse } from './hash-type';
import { zHealthCheckAgentListResponse } from './health-check-agent';

export const zHealthCheckCreate = z.object({
  data: z.object({
    type: z.literal('healthCheck'),
    attributes: z.object({
      checkType: z.literal(0),
      hashtypeId: z.union([z.literal(0), z.literal(3200)]),
      crackerBinaryId: z.int()
    })
  })
});

export const zHealthCheckPatch = z.object({
  data: z.object({
    type: z.literal('healthCheck'),
    id: z.int(),
    attributes: z.object({
      checkType: z.literal(0).optional()
    })
  })
});

export const zHealthCheckPatchMultiple = z.object({
  data: z.array(
    z.object({
      id: z.int(),
      type: z.literal('healthCheck'),
      attributes: z.object({
        checkType: z.literal(0).optional()
      })
    })
  )
});

export const zHealthCheckDeleteMultiple = z.object({
  data: z.array(
    z.object({
      id: z.int(),
      type: z.literal('healthCheck')
    })
  )
});

export const zHealthCheckResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  links: z.object({
    self: z.string().default('/api/v2/ui/healthchecks/1')
  }),
  data: z.object({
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
    }),
    links: z.object({
      self: z.string().default('/api/v2/ui/healthchecks/1')
    }),
    relationships: z.object({
      crackerBinary: z.object({
        links: z.object({
          self: z.string().default('/api/v2/ui/healthchecks/relationships/crackerBinary'),
          related: z.string().default('/api/v2/ui/healthchecks/crackerBinary')
        }),
        data: z
          .object({
            type: z.literal('crackerBinary'),
            id: z.int()
          })
          .nullish()
      }),
      hashType: z.object({
        links: z.object({
          self: z.string().default('/api/v2/ui/healthchecks/relationships/hashType'),
          related: z.string().default('/api/v2/ui/healthchecks/hashType')
        }),
        data: z
          .object({
            type: z.literal('hashType'),
            id: z.int()
          })
          .nullish()
      }),
      healthCheckAgents: z.object({
        links: z.object({
          self: z.string().default('/api/v2/ui/healthchecks/relationships/healthCheckAgents'),
          related: z.string().default('/api/v2/ui/healthchecks/healthCheckAgents')
        }),
        data: z
          .array(
            z.object({
              type: z.literal('healthCheckAgent'),
              id: z.int()
            })
          )
          .optional()
      })
    })
  }),
  included: z
    .array(
      z.union([
        z.object({
          id: z.int(),
          type: z.literal('crackerBinary'),
          attributes: z.object({
            crackerBinaryTypeId: z.int(),
            version: z.string(),
            downloadUrl: z.string().nullable(),
            binaryName: z.string(),
            filename: z.string().nullable(),
            accessGroupId: z.int()
          })
        }),
        z.object({
          id: z.int(),
          type: z.literal('hashType'),
          attributes: z.object({
            description: z.string(),
            isSalted: z.boolean(),
            isSlowHash: z.boolean()
          })
        }),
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
          })
        })
      ])
    )
    .optional()
});

export const zHealthCheckPostPatchResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  links: z.object({
    self: z.string().default('/api/v2/ui/healthchecks/1')
  }),
  data: z.object({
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
    }),
    links: z.object({
      self: z.string().default('/api/v2/ui/healthchecks/1')
    }),
    relationships: z.object({
      crackerBinary: z.object({
        links: z.object({
          self: z.string().default('/api/v2/ui/healthchecks/relationships/crackerBinary'),
          related: z.string().default('/api/v2/ui/healthchecks/crackerBinary')
        }),
        data: z
          .object({
            type: z.literal('crackerBinary'),
            id: z.int()
          })
          .nullish()
      }),
      hashType: z.object({
        links: z.object({
          self: z.string().default('/api/v2/ui/healthchecks/relationships/hashType'),
          related: z.string().default('/api/v2/ui/healthchecks/hashType')
        }),
        data: z
          .object({
            type: z.literal('hashType'),
            id: z.int()
          })
          .nullish()
      }),
      healthCheckAgents: z.object({
        links: z.object({
          self: z.string().default('/api/v2/ui/healthchecks/relationships/healthCheckAgents'),
          related: z.string().default('/api/v2/ui/healthchecks/healthCheckAgents')
        }),
        data: z
          .array(
            z.object({
              type: z.literal('healthCheckAgent'),
              id: z.int()
            })
          )
          .optional()
      })
    })
  }),
  included: z
    .array(
      z.union([
        z.object({
          id: z.int(),
          type: z.literal('crackerBinary'),
          attributes: z.object({
            crackerBinaryTypeId: z.int(),
            version: z.string(),
            downloadUrl: z.string().nullable(),
            binaryName: z.string(),
            filename: z.string().nullable(),
            accessGroupId: z.int()
          })
        }),
        z.object({
          id: z.int(),
          type: z.literal('hashType'),
          attributes: z.object({
            description: z.string(),
            isSalted: z.boolean(),
            isSlowHash: z.boolean()
          })
        }),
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
          })
        })
      ])
    )
    .optional()
});

export const zHealthCheckListResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  links: z.object({
    self: z.string().default('/api/v2/ui/healthchecks?page[size]=25'),
    first: z.string().default('/api/v2/ui/healthchecks?page[size]=25'),
    last: z
      .string()
      .nullable()
      .default(
        '/api/v2/ui/healthchecks?page[size]=25&page[before]=eyJwcmltYXJ5Ijp7InNvbWVVbnFpdWVGaWVsZCI6MTIzfSwic2Vjb25kYXJ5Ijp7InNvbWVPdGhlck9wdGlvbmFsRmllbGQiOiJGb28ifX0='
      ),
    next: z
      .string()
      .nullable()
      .default(
        '/api/v2/ui/healthchecks?page[size]=25&page[after]=eyJwcmltYXJ5Ijp7InNvbWVVbnFpdWVGaWVsZCI6MTIzfSwic2Vjb25kYXJ5Ijp7InNvbWVPdGhlck9wdGlvbmFsRmllbGQiOiJGb28ifX0='
      ),
    prev: z
      .string()
      .nullable()
      .default(
        '/api/v2/ui/healthchecks?page[size]=25&page[before]=eyJwcmltYXJ5Ijp7InNvbWVVbnFpdWVGaWVsZCI6MTIzfSwic2Vjb25kYXJ5Ijp7InNvbWVPdGhlck9wdGlvbmFsRmllbGQiOiJGb28ifX0='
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
      type: z.literal('healthCheck'),
      attributes: z.object({
        time: z.number(),
        status: z.union([z.literal(-1), z.literal(0), z.literal(1)]),
        checkType: z.literal(0),
        hashtypeId: z.union([z.literal(0), z.literal(3200)]),
        crackerBinaryId: z.int(),
        expectedCracks: z.int(),
        attackCmd: z.string()
      }),
      links: z.object({
        self: z.string().default('/api/v2/ui/healthchecks/1')
      }),
      relationships: z.object({
        crackerBinary: z.object({
          links: z.object({
            self: z.string().default('/api/v2/ui/healthchecks/relationships/crackerBinary'),
            related: z.string().default('/api/v2/ui/healthchecks/crackerBinary')
          }),
          data: z
            .object({
              type: z.literal('crackerBinary'),
              id: z.int()
            })
            .nullish()
        }),
        hashType: z.object({
          links: z.object({
            self: z.string().default('/api/v2/ui/healthchecks/relationships/hashType'),
            related: z.string().default('/api/v2/ui/healthchecks/hashType')
          }),
          data: z
            .object({
              type: z.literal('hashType'),
              id: z.int()
            })
            .nullish()
        }),
        healthCheckAgents: z.object({
          links: z.object({
            self: z.string().default('/api/v2/ui/healthchecks/relationships/healthCheckAgents'),
            related: z.string().default('/api/v2/ui/healthchecks/healthCheckAgents')
          }),
          data: z
            .array(
              z.object({
                type: z.literal('healthCheckAgent'),
                id: z.int()
              })
            )
            .optional()
        })
      })
    })
  ),
  included: z
    .array(
      z.union([
        z.object({
          id: z.int(),
          type: z.literal('crackerBinary'),
          attributes: z.object({
            crackerBinaryTypeId: z.int(),
            version: z.string(),
            downloadUrl: z.string().nullable(),
            binaryName: z.string(),
            filename: z.string().nullable(),
            accessGroupId: z.int()
          })
        }),
        z.object({
          id: z.int(),
          type: z.literal('hashType'),
          attributes: z.object({
            description: z.string(),
            isSalted: z.boolean(),
            isSlowHash: z.boolean()
          })
        }),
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
          })
        })
      ])
    )
    .optional()
});

export const zHealthCheckCountResponse = z.object({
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

export const zHealthCheckRelationCrackerBinaryGetResponse = z.object({
  data: z
    .object({
      type: z.literal('crackerBinary'),
      id: z.int()
    })
    .nullable()
});

export const zHealthCheckRelationHashTypeGetResponse = z.object({
  data: z
    .object({
      type: z.literal('hashType'),
      id: z.int()
    })
    .nullable()
});

export const zHealthCheckRelationHealthCheckAgents = z.object({
  data: z.array(
    z.object({
      type: z.literal('healthCheckAgent'),
      id: z.int()
    })
  )
});

export const zHealthCheckRelationHealthCheckAgentsGetResponse = z.object({
  data: z.array(
    z.object({
      type: z.literal('healthCheckAgent'),
      id: z.int()
    })
  )
});

export const zDeleteHealthchecksBody = zHealthCheckDeleteMultiple;

/**
 * successfully deleted
 */
export const zDeleteHealthchecksResponse = z.void();

export const zGetHealthchecksQuery = z.object({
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
  include: z.array(z.enum(['crackerBinary', 'hashType', 'healthCheckAgents'])).optional()
});

/**
 * successful operation
 */
export const zGetHealthchecksResponse = zHealthCheckListResponse;

export const zPatchHealthchecksBody = zHealthCheckPatchMultiple;

/**
 * successfully updated
 */
export const zPatchHealthchecksResponse = z.void();

export const zPostHealthchecksBody = zHealthCheckCreate;

/**
 * successful operation
 */
export const zPostHealthchecksResponse = zHealthCheckPostPatchResponse;

export const zGetHealthchecksCountQuery = z.object({
  filter: z.record(z.string(), z.string()).optional(),
  include_total: z.boolean().optional()
});

/**
 * successful operation
 */
export const zGetHealthchecksCountResponse = zHealthCheckCountResponse;

export const zGetHealthchecksByIdCrackerBinaryPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

export const zGetHealthchecksByIdCrackerBinaryQuery = z.object({
  include: z.array(z.enum(['crackerBinaryType', 'accessGroup', 'tasks', 'hashtypes'])).optional(),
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
export const zGetHealthchecksByIdCrackerBinaryResponse = zCrackerBinaryResponse;

export const zGetHealthchecksByIdRelationshipsCrackerBinaryPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * successful operation
 */
export const zGetHealthchecksByIdRelationshipsCrackerBinaryResponse = zHealthCheckRelationCrackerBinaryGetResponse;

export const zGetHealthchecksByIdHashTypePath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

export const zGetHealthchecksByIdHashTypeQuery = z.object({
  include: z.array(z.enum(['crackerBinaries'])).optional()
});

/**
 * successful operation
 */
export const zGetHealthchecksByIdHashTypeResponse = zHashTypeResponse;

export const zGetHealthchecksByIdRelationshipsHashTypePath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * successful operation
 */
export const zGetHealthchecksByIdRelationshipsHashTypeResponse = zHealthCheckRelationHashTypeGetResponse;

export const zGetHealthchecksByIdHealthCheckAgentsPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

export const zGetHealthchecksByIdHealthCheckAgentsQuery = z.object({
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
export const zGetHealthchecksByIdHealthCheckAgentsResponse = zHealthCheckAgentListResponse;

export const zDeleteHealthchecksByIdRelationshipsHealthCheckAgentsBody = zHealthCheckRelationHealthCheckAgents;

export const zDeleteHealthchecksByIdRelationshipsHealthCheckAgentsPath = z.object({
  id: z.int()
});

/**
 * successfully deleted
 */
export const zDeleteHealthchecksByIdRelationshipsHealthCheckAgentsResponse = z.void();

export const zGetHealthchecksByIdRelationshipsHealthCheckAgentsPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * successful operation
 */
export const zGetHealthchecksByIdRelationshipsHealthCheckAgentsResponse =
  zHealthCheckRelationHealthCheckAgentsGetResponse;

export const zPatchHealthchecksByIdRelationshipsHealthCheckAgentsBody = zHealthCheckRelationHealthCheckAgents;

export const zPatchHealthchecksByIdRelationshipsHealthCheckAgentsPath = z.object({
  id: z.int()
});

/**
 * Successfull operation
 */
export const zPatchHealthchecksByIdRelationshipsHealthCheckAgentsResponse = z.void();

export const zPostHealthchecksByIdRelationshipsHealthCheckAgentsBody = zHealthCheckRelationHealthCheckAgents;

export const zPostHealthchecksByIdRelationshipsHealthCheckAgentsPath = z.object({
  id: z.int()
});

/**
 * successfully created
 */
export const zPostHealthchecksByIdRelationshipsHealthCheckAgentsResponse = z.void();

export const zDeleteHealthchecksByIdPath = z.object({
  id: z.int()
});

/**
 * successfully deleted
 */
export const zDeleteHealthchecksByIdResponse = z.void();

export const zGetHealthchecksByIdPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

export const zGetHealthchecksByIdQuery = z.object({
  include: z.array(z.enum(['crackerBinary', 'hashType', 'healthCheckAgents'])).optional()
});

/**
 * successful operation
 */
export const zGetHealthchecksByIdResponse = zHealthCheckResponse;

export const zPatchHealthchecksByIdBody = zHealthCheckPatch;

export const zPatchHealthchecksByIdPath = z.object({
  id: z.int()
});

/**
 * successful operation
 */
export const zPatchHealthchecksByIdResponse = zHealthCheckPostPatchResponse;
