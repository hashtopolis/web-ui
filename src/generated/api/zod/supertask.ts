import * as z from 'zod';

import { zPreTaskListResponse } from './pre-task';

export const zSupertaskCreate = z.object({
  data: z.object({
    type: z.literal('supertask'),
    attributes: z.object({
      pretasks: z.array(z.int()),
      supertaskName: z.string(),
      crackerBinaryTypeId: z.int()
    })
  })
});

export const zSupertaskPatch = z.object({
  data: z.object({
    type: z.literal('supertask'),
    id: z.int(),
    attributes: z.object({
      supertaskName: z.string().optional()
    })
  })
});

export const zSupertaskPatchMultiple = z.object({
  data: z.array(
    z.object({
      id: z.int(),
      type: z.literal('supertask'),
      attributes: z.object({
        supertaskName: z.string().optional()
      })
    })
  )
});

export const zSupertaskDeleteMultiple = z.object({
  data: z.array(
    z.object({
      id: z.int(),
      type: z.literal('supertask')
    })
  )
});

export const zSupertaskResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  links: z.object({
    self: z.string().default('/api/v2/ui/supertasks/1')
  }),
  data: z.object({
    id: z.int(),
    type: z.literal('supertask'),
    attributes: z.object({
      supertaskName: z.string(),
      crackerBinaryTypeId: z.int(),
      amountPretasks: z.int().optional()
    }),
    links: z.object({
      self: z.string().default('/api/v2/ui/supertasks/1')
    }),
    relationships: z.object({
      pretasks: z.object({
        links: z.object({
          self: z.string().default('/api/v2/ui/supertasks/relationships/pretasks'),
          related: z.string().default('/api/v2/ui/supertasks/pretasks')
        }),
        data: z
          .array(
            z.object({
              type: z.literal('preTask'),
              id: z.int()
            })
          )
          .optional()
      })
    })
  }),
  included: z
    .array(
      z.object({
        id: z.int(),
        type: z.literal('preTask'),
        attributes: z.object({
          taskName: z.string(),
          attackCmd: z.string(),
          chunkTime: z.int(),
          statusTimer: z.int(),
          color: z.string(),
          isSmall: z.boolean(),
          isCpuTask: z.boolean(),
          useNewBench: z.boolean(),
          priority: z.int(),
          maxAgents: z.int(),
          isMaskImport: z.boolean(),
          crackerBinaryTypeId: z.int(),
          auxiliaryKeyspace: z.int().optional()
        })
      })
    )
    .optional()
});

export const zSupertaskSingleResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  links: z.object({
    self: z.string().default('/api/v2/ui/supertasks/1')
  }),
  data: z.object({
    id: z.int(),
    type: z.literal('supertask'),
    attributes: z.object({
      supertaskName: z.string(),
      crackerBinaryTypeId: z.int(),
      amountPretasks: z.int().optional()
    }),
    links: z.object({
      self: z.string().default('/api/v2/ui/supertasks/1')
    }),
    relationships: z.object({
      pretasks: z.object({
        links: z.object({
          self: z.string().default('/api/v2/ui/supertasks/relationships/pretasks'),
          related: z.string().default('/api/v2/ui/supertasks/pretasks')
        }),
        data: z
          .array(
            z.object({
              type: z.literal('preTask'),
              id: z.int()
            })
          )
          .optional()
      })
    })
  }),
  included: z
    .array(
      z.object({
        id: z.int(),
        type: z.literal('preTask'),
        attributes: z.object({
          taskName: z.string(),
          attackCmd: z.string(),
          chunkTime: z.int(),
          statusTimer: z.int(),
          color: z.string(),
          isSmall: z.boolean(),
          isCpuTask: z.boolean(),
          useNewBench: z.boolean(),
          priority: z.int(),
          maxAgents: z.int(),
          isMaskImport: z.boolean(),
          crackerBinaryTypeId: z.int(),
          auxiliaryKeyspace: z.int().optional()
        })
      })
    )
    .optional()
});

export const zSupertaskPostPatchResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  links: z.object({
    self: z.string().default('/api/v2/ui/supertasks/1')
  }),
  data: z.object({
    id: z.int(),
    type: z.literal('supertask'),
    attributes: z.object({
      supertaskName: z.string(),
      crackerBinaryTypeId: z.int(),
      amountPretasks: z.int().optional()
    }),
    links: z.object({
      self: z.string().default('/api/v2/ui/supertasks/1')
    }),
    relationships: z.object({
      pretasks: z.object({
        links: z.object({
          self: z.string().default('/api/v2/ui/supertasks/relationships/pretasks'),
          related: z.string().default('/api/v2/ui/supertasks/pretasks')
        }),
        data: z
          .array(
            z.object({
              type: z.literal('preTask'),
              id: z.int()
            })
          )
          .optional()
      })
    })
  }),
  included: z
    .array(
      z.object({
        id: z.int(),
        type: z.literal('preTask'),
        attributes: z.object({
          taskName: z.string(),
          attackCmd: z.string(),
          chunkTime: z.int(),
          statusTimer: z.int(),
          color: z.string(),
          isSmall: z.boolean(),
          isCpuTask: z.boolean(),
          useNewBench: z.boolean(),
          priority: z.int(),
          maxAgents: z.int(),
          isMaskImport: z.boolean(),
          crackerBinaryTypeId: z.int(),
          auxiliaryKeyspace: z.int().optional()
        })
      })
    )
    .optional()
});

export const zSupertaskListResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  links: z.object({
    self: z.string().default('/api/v2/ui/supertasks?page[size]=25'),
    first: z.string().default('/api/v2/ui/supertasks?page[size]=25'),
    last: z
      .string()
      .nullable()
      .default(
        '/api/v2/ui/supertasks?page[size]=25&page[before]=eyJwcmltYXJ5Ijp7InNvbWVVbnFpdWVGaWVsZCI6MTIzfSwic2Vjb25kYXJ5Ijp7InNvbWVPdGhlck9wdGlvbmFsRmllbGQiOiJGb28ifX0='
      ),
    next: z
      .string()
      .nullable()
      .default(
        '/api/v2/ui/supertasks?page[size]=25&page[after]=eyJwcmltYXJ5Ijp7InNvbWVVbnFpdWVGaWVsZCI6MTIzfSwic2Vjb25kYXJ5Ijp7InNvbWVPdGhlck9wdGlvbmFsRmllbGQiOiJGb28ifX0='
      ),
    prev: z
      .string()
      .nullable()
      .default(
        '/api/v2/ui/supertasks?page[size]=25&page[before]=eyJwcmltYXJ5Ijp7InNvbWVVbnFpdWVGaWVsZCI6MTIzfSwic2Vjb25kYXJ5Ijp7InNvbWVPdGhlck9wdGlvbmFsRmllbGQiOiJGb28ifX0='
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
      type: z.literal('supertask'),
      attributes: z.object({
        supertaskName: z.string(),
        crackerBinaryTypeId: z.int(),
        amountPretasks: z.int().optional()
      }),
      links: z.object({
        self: z.string().default('/api/v2/ui/supertasks/1')
      }),
      relationships: z.object({
        pretasks: z.object({
          links: z.object({
            self: z.string().default('/api/v2/ui/supertasks/relationships/pretasks'),
            related: z.string().default('/api/v2/ui/supertasks/pretasks')
          }),
          data: z
            .array(
              z.object({
                type: z.literal('preTask'),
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
      z.object({
        id: z.int(),
        type: z.literal('preTask'),
        attributes: z.object({
          taskName: z.string(),
          attackCmd: z.string(),
          chunkTime: z.int(),
          statusTimer: z.int(),
          color: z.string(),
          isSmall: z.boolean(),
          isCpuTask: z.boolean(),
          useNewBench: z.boolean(),
          priority: z.int(),
          maxAgents: z.int(),
          isMaskImport: z.boolean(),
          crackerBinaryTypeId: z.int(),
          auxiliaryKeyspace: z.int().optional()
        })
      })
    )
    .optional()
});

export const zSupertaskCountResponse = z.object({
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

export const zSupertaskRelationPretasks = z.object({
  data: z.array(
    z.object({
      type: z.literal('preTask'),
      id: z.int()
    })
  )
});

export const zSupertaskRelationPretasksGetResponse = z.object({
  data: z.array(
    z.object({
      type: z.literal('preTask'),
      id: z.int()
    })
  )
});

export const zDeleteSupertasksBody = zSupertaskDeleteMultiple;

/**
 * successfully deleted
 */
export const zDeleteSupertasksResponse = z.void();

export const zGetSupertasksQuery = z.object({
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
  include: z.array(z.enum(['pretasks'])).optional(),
  aggregate: z
    .object({
      supertask: z
        .string()
        .regex(/^(amountPretasks)(,(amountPretasks))*$/)
        .optional(),
      pretask: z
        .string()
        .regex(/^(auxiliaryKeyspace)(,(auxiliaryKeyspace))*$/)
        .optional()
    })
    .optional()
});

/**
 * successful operation
 */
export const zGetSupertasksResponse = zSupertaskListResponse;

export const zPatchSupertasksBody = zSupertaskPatchMultiple;

/**
 * successfully updated
 */
export const zPatchSupertasksResponse = z.void();

export const zPostSupertasksBody = zSupertaskCreate;

/**
 * successful operation
 */
export const zPostSupertasksResponse = zSupertaskPostPatchResponse;

export const zGetSupertasksCountQuery = z.object({
  filter: z.record(z.string(), z.string()).optional(),
  include_total: z.boolean().optional()
});

/**
 * successful operation
 */
export const zGetSupertasksCountResponse = zSupertaskCountResponse;

export const zGetSupertasksByIdPretasksPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

export const zGetSupertasksByIdPretasksQuery = z.object({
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
  include: z.array(z.enum(['pretaskFiles'])).optional(),
  aggregate: z
    .object({
      pretask: z
        .string()
        .regex(/^(auxiliaryKeyspace)(,(auxiliaryKeyspace))*$/)
        .optional()
    })
    .optional()
});

/**
 * successful operation
 */
export const zGetSupertasksByIdPretasksResponse = zPreTaskListResponse;

export const zDeleteSupertasksByIdRelationshipsPretasksBody = zSupertaskRelationPretasks;

export const zDeleteSupertasksByIdRelationshipsPretasksPath = z.object({
  id: z.int()
});

/**
 * successfully deleted
 */
export const zDeleteSupertasksByIdRelationshipsPretasksResponse = z.void();

export const zGetSupertasksByIdRelationshipsPretasksPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * successful operation
 */
export const zGetSupertasksByIdRelationshipsPretasksResponse = zSupertaskRelationPretasksGetResponse;

export const zPatchSupertasksByIdRelationshipsPretasksBody = zSupertaskRelationPretasks;

export const zPatchSupertasksByIdRelationshipsPretasksPath = z.object({
  id: z.int()
});

/**
 * Successfull operation
 */
export const zPatchSupertasksByIdRelationshipsPretasksResponse = z.void();

export const zPostSupertasksByIdRelationshipsPretasksBody = zSupertaskRelationPretasks;

export const zPostSupertasksByIdRelationshipsPretasksPath = z.object({
  id: z.int()
});

/**
 * successfully created
 */
export const zPostSupertasksByIdRelationshipsPretasksResponse = z.void();

export const zDeleteSupertasksByIdPath = z.object({
  id: z.int()
});

/**
 * successfully deleted
 */
export const zDeleteSupertasksByIdResponse = z.void();

export const zGetSupertasksByIdPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

export const zGetSupertasksByIdQuery = z.object({
  include: z.array(z.enum(['pretasks'])).optional(),
  aggregate: z
    .object({
      supertask: z
        .string()
        .regex(/^(amountPretasks)(,(amountPretasks))*$/)
        .optional(),
      pretask: z
        .string()
        .regex(/^(auxiliaryKeyspace)(,(auxiliaryKeyspace))*$/)
        .optional()
    })
    .optional()
});

/**
 * successful operation
 */
export const zGetSupertasksByIdResponse = zSupertaskResponse;

export const zPatchSupertasksByIdBody = zSupertaskPatch;

export const zPatchSupertasksByIdPath = z.object({
  id: z.int()
});

/**
 * successful operation
 */
export const zPatchSupertasksByIdResponse = zSupertaskPostPatchResponse;
