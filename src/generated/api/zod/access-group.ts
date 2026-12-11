import * as z from 'zod';

import { zAgentListResponse } from './agent';
import { zUserListResponse } from './user';

export const zAccessGroupResourceObject = z.object({
  id: z.int(),
  type: z.literal('accessGroup'),
  attributes: z.object({
    groupName: z.string()
  }),
  links: z.object({
    self: z.string().default('/api/v2/ui/accessgroups/1')
  }),
  relationships: z.object({
    agentMembers: z.object({
      links: z.object({
        self: z.string().default('/api/v2/ui/accessgroups/relationships/agentMembers'),
        related: z.string().default('/api/v2/ui/accessgroups/agentMembers')
      }),
      data: z
        .array(
          z.object({
            type: z.literal('agent'),
            id: z.int()
          })
        )
        .optional()
    }),
    userMembers: z.object({
      links: z.object({
        self: z.string().default('/api/v2/ui/accessgroups/relationships/userMembers'),
        related: z.string().default('/api/v2/ui/accessgroups/userMembers')
      }),
      data: z
        .array(
          z.object({
            type: z.literal('user'),
            id: z.int()
          })
        )
        .optional()
    })
  })
});

export const zAccessGroupCreate = z.object({
  data: z.object({
    type: z.literal('accessGroup'),
    attributes: z.object({
      groupName: z.string()
    })
  })
});

export const zAccessGroupPatch = z.object({
  data: z.object({
    type: z.literal('accessGroup'),
    id: z.int(),
    attributes: z.object({
      groupName: z.string().optional()
    })
  })
});

export const zAccessGroupPatchMultiple = z.object({
  data: z.array(
    z.object({
      id: z.int(),
      type: z.literal('accessGroup'),
      attributes: z.object({
        groupName: z.string().optional()
      })
    })
  )
});

export const zAccessGroupDeleteMultiple = z.object({
  data: z.array(
    z.object({
      id: z.int(),
      type: z.literal('accessGroup')
    })
  )
});

export const zAccessGroupResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  links: z.object({
    self: z.string().default('/api/v2/ui/accessgroups/1')
  }),
  data: z.object({
    id: z.int(),
    type: z.literal('accessGroup'),
    attributes: z.object({
      groupName: z.string()
    }),
    links: z.object({
      self: z.string().default('/api/v2/ui/accessgroups/1')
    }),
    relationships: z.object({
      agentMembers: z.object({
        links: z.object({
          self: z.string().default('/api/v2/ui/accessgroups/relationships/agentMembers'),
          related: z.string().default('/api/v2/ui/accessgroups/agentMembers')
        }),
        data: z
          .array(
            z.object({
              type: z.literal('agent'),
              id: z.int()
            })
          )
          .optional()
      }),
      userMembers: z.object({
        links: z.object({
          self: z.string().default('/api/v2/ui/accessgroups/relationships/userMembers'),
          related: z.string().default('/api/v2/ui/accessgroups/userMembers')
        }),
        data: z
          .array(
            z.object({
              type: z.literal('user'),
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
          type: z.literal('user'),
          attributes: z.object({
            name: z.string(),
            email: z.string().optional(),
            isValid: z.boolean().optional(),
            isComputedPassword: z.boolean().optional(),
            lastLoginDate: z.number().optional(),
            registeredSince: z.number().optional(),
            sessionLifetime: z.int().optional(),
            globalPermissionGroupId: z.int().optional()
          })
        }),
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
        })
      ])
    )
    .optional()
});

export const zAccessGroupPostPatchResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  links: z.object({
    self: z.string().default('/api/v2/ui/accessgroups/1')
  }),
  data: z.object({
    id: z.int(),
    type: z.literal('accessGroup'),
    attributes: z.object({
      groupName: z.string()
    }),
    links: z.object({
      self: z.string().default('/api/v2/ui/accessgroups/1')
    }),
    relationships: z.object({
      agentMembers: z.object({
        links: z.object({
          self: z.string().default('/api/v2/ui/accessgroups/relationships/agentMembers'),
          related: z.string().default('/api/v2/ui/accessgroups/agentMembers')
        }),
        data: z
          .array(
            z.object({
              type: z.literal('agent'),
              id: z.int()
            })
          )
          .optional()
      }),
      userMembers: z.object({
        links: z.object({
          self: z.string().default('/api/v2/ui/accessgroups/relationships/userMembers'),
          related: z.string().default('/api/v2/ui/accessgroups/userMembers')
        }),
        data: z
          .array(
            z.object({
              type: z.literal('user'),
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
          type: z.literal('user'),
          attributes: z.object({
            name: z.string(),
            email: z.string().optional(),
            isValid: z.boolean().optional(),
            isComputedPassword: z.boolean().optional(),
            lastLoginDate: z.number().optional(),
            registeredSince: z.number().optional(),
            sessionLifetime: z.int().optional(),
            globalPermissionGroupId: z.int().optional()
          })
        }),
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
        })
      ])
    )
    .optional()
});

export const zAccessGroupListResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  links: z.object({
    self: z.string().default('/api/v2/ui/accessgroups?page[size]=25'),
    first: z.string().default('/api/v2/ui/accessgroups?page[size]=25'),
    last: z
      .string()
      .nullable()
      .default(
        '/api/v2/ui/accessgroups?page[size]=25&page[before]=eyJwcmltYXJ5Ijp7InNvbWVVbnFpdWVGaWVsZCI6MTIzfSwic2Vjb25kYXJ5Ijp7InNvbWVPdGhlck9wdGlvbmFsRmllbGQiOiJGb28ifX0='
      ),
    next: z
      .string()
      .nullable()
      .default(
        '/api/v2/ui/accessgroups?page[size]=25&page[after]=eyJwcmltYXJ5Ijp7InNvbWVVbnFpdWVGaWVsZCI6MTIzfSwic2Vjb25kYXJ5Ijp7InNvbWVPdGhlck9wdGlvbmFsRmllbGQiOiJGb28ifX0='
      ),
    prev: z
      .string()
      .nullable()
      .default(
        '/api/v2/ui/accessgroups?page[size]=25&page[before]=eyJwcmltYXJ5Ijp7InNvbWVVbnFpdWVGaWVsZCI6MTIzfSwic2Vjb25kYXJ5Ijp7InNvbWVPdGhlck9wdGlvbmFsRmllbGQiOiJGb28ifX0='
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
      type: z.literal('accessGroup'),
      attributes: z.object({
        groupName: z.string()
      }),
      links: z.object({
        self: z.string().default('/api/v2/ui/accessgroups/1')
      }),
      relationships: z.object({
        agentMembers: z.object({
          links: z.object({
            self: z.string().default('/api/v2/ui/accessgroups/relationships/agentMembers'),
            related: z.string().default('/api/v2/ui/accessgroups/agentMembers')
          }),
          data: z
            .array(
              z.object({
                type: z.literal('agent'),
                id: z.int()
              })
            )
            .optional()
        }),
        userMembers: z.object({
          links: z.object({
            self: z.string().default('/api/v2/ui/accessgroups/relationships/userMembers'),
            related: z.string().default('/api/v2/ui/accessgroups/userMembers')
          }),
          data: z
            .array(
              z.object({
                type: z.literal('user'),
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
          type: z.literal('user'),
          attributes: z.object({
            name: z.string(),
            email: z.string().optional(),
            isValid: z.boolean().optional(),
            isComputedPassword: z.boolean().optional(),
            lastLoginDate: z.number().optional(),
            registeredSince: z.number().optional(),
            sessionLifetime: z.int().optional(),
            globalPermissionGroupId: z.int().optional()
          })
        }),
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
        })
      ])
    )
    .optional()
});

export const zAccessGroupCountResponse = z.object({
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

export const zAccessGroupRelationUserMembers = z.object({
  data: z.array(
    z.object({
      type: z.literal('user'),
      id: z.int()
    })
  )
});

export const zAccessGroupRelationUserMembersGetResponse = z.object({
  data: z.array(
    z.object({
      type: z.literal('user'),
      id: z.int()
    })
  )
});

export const zAccessGroupRelationAgentMembers = z.object({
  data: z.array(
    z.object({
      type: z.literal('agent'),
      id: z.int()
    })
  )
});

export const zAccessGroupRelationAgentMembersGetResponse = z.object({
  data: z.array(
    z.object({
      type: z.literal('agent'),
      id: z.int()
    })
  )
});

export const zDeleteAccessgroupsBody = zAccessGroupDeleteMultiple;

/**
 * successfully deleted
 */
export const zDeleteAccessgroupsResponse = z.void();

export const zGetAccessgroupsQuery = z.object({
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
  include: z.array(z.enum(['userMembers', 'agentMembers'])).optional(),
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
export const zGetAccessgroupsResponse = zAccessGroupListResponse;

export const zPatchAccessgroupsBody = zAccessGroupPatchMultiple;

/**
 * successfully updated
 */
export const zPatchAccessgroupsResponse = z.void();

export const zPostAccessgroupsBody = zAccessGroupCreate;

/**
 * successful operation
 */
export const zPostAccessgroupsResponse = zAccessGroupPostPatchResponse;

export const zGetAccessgroupsCountQuery = z.object({
  filter: z.record(z.string(), z.string()).optional(),
  include_total: z.boolean().optional()
});

/**
 * successful operation
 */
export const zGetAccessgroupsCountResponse = zAccessGroupCountResponse;

export const zGetAccessgroupsByIdUserMembersPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

export const zGetAccessgroupsByIdUserMembersQuery = z.object({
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
  include: z.array(z.enum(['globalPermissionGroup', 'accessGroups'])).optional()
});

/**
 * successful operation
 */
export const zGetAccessgroupsByIdUserMembersResponse = zUserListResponse;

export const zDeleteAccessgroupsByIdRelationshipsUserMembersBody = zAccessGroupRelationUserMembers;

export const zDeleteAccessgroupsByIdRelationshipsUserMembersPath = z.object({
  id: z.int()
});

/**
 * successfully deleted
 */
export const zDeleteAccessgroupsByIdRelationshipsUserMembersResponse = z.void();

export const zGetAccessgroupsByIdRelationshipsUserMembersPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * successful operation
 */
export const zGetAccessgroupsByIdRelationshipsUserMembersResponse = zAccessGroupRelationUserMembersGetResponse;

export const zPatchAccessgroupsByIdRelationshipsUserMembersBody = zAccessGroupRelationUserMembers;

export const zPatchAccessgroupsByIdRelationshipsUserMembersPath = z.object({
  id: z.int()
});

/**
 * Successfull operation
 */
export const zPatchAccessgroupsByIdRelationshipsUserMembersResponse = z.void();

export const zPostAccessgroupsByIdRelationshipsUserMembersBody = zAccessGroupRelationUserMembers;

export const zPostAccessgroupsByIdRelationshipsUserMembersPath = z.object({
  id: z.int()
});

/**
 * successfully created
 */
export const zPostAccessgroupsByIdRelationshipsUserMembersResponse = z.void();

export const zGetAccessgroupsByIdAgentMembersPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

export const zGetAccessgroupsByIdAgentMembersQuery = z.object({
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
export const zGetAccessgroupsByIdAgentMembersResponse = zAgentListResponse;

export const zDeleteAccessgroupsByIdRelationshipsAgentMembersBody = zAccessGroupRelationAgentMembers;

export const zDeleteAccessgroupsByIdRelationshipsAgentMembersPath = z.object({
  id: z.int()
});

/**
 * successfully deleted
 */
export const zDeleteAccessgroupsByIdRelationshipsAgentMembersResponse = z.void();

export const zGetAccessgroupsByIdRelationshipsAgentMembersPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * successful operation
 */
export const zGetAccessgroupsByIdRelationshipsAgentMembersResponse = zAccessGroupRelationAgentMembersGetResponse;

export const zPatchAccessgroupsByIdRelationshipsAgentMembersBody = zAccessGroupRelationAgentMembers;

export const zPatchAccessgroupsByIdRelationshipsAgentMembersPath = z.object({
  id: z.int()
});

/**
 * Successfull operation
 */
export const zPatchAccessgroupsByIdRelationshipsAgentMembersResponse = z.void();

export const zPostAccessgroupsByIdRelationshipsAgentMembersBody = zAccessGroupRelationAgentMembers;

export const zPostAccessgroupsByIdRelationshipsAgentMembersPath = z.object({
  id: z.int()
});

/**
 * successfully created
 */
export const zPostAccessgroupsByIdRelationshipsAgentMembersResponse = z.void();

export const zDeleteAccessgroupsByIdPath = z.object({
  id: z.int()
});

/**
 * successfully deleted
 */
export const zDeleteAccessgroupsByIdResponse = z.void();

export const zGetAccessgroupsByIdPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

export const zGetAccessgroupsByIdQuery = z.object({
  include: z.array(z.enum(['userMembers', 'agentMembers'])).optional(),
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
export const zGetAccessgroupsByIdResponse = zAccessGroupResponse;

export const zPatchAccessgroupsByIdBody = zAccessGroupPatch;

export const zPatchAccessgroupsByIdPath = z.object({
  id: z.int()
});

/**
 * successful operation
 */
export const zPatchAccessgroupsByIdResponse = zAccessGroupPostPatchResponse;
