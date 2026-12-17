import * as z from 'zod';

import { zAccessGroupResourceObject } from './access-group';
import { zToken, zTokenRequest } from './common';
import { zConfigResourceObject } from './config';
import { zCrackerBinarySingleResponse } from './cracker-binary';
import { zFileSingleResponse } from './file';
import { zGlobalPermissionGroupResourceObject } from './global-permission-group';
import { zHashResourceObject } from './hash';
import { zHashlistSingleResponse } from './hashlist';
import { zSupertaskSingleResponse } from './supertask';
import { zTaskListResponse, zTaskResourceObject } from './task';
import {
  zTaskWrapperDisplayCountResponse,
  zTaskWrapperDisplayListResponse,
  zTaskWrapperDisplayRelationTasksGetResponse,
  zTaskWrapperDisplayResponse,
  zTaskWrapperSingleResponse
} from './task-wrapper';
import { zUserResourceObject } from './user';

export const zAbortChunkHelperApi = z.object({
  chunkId: z.int()
});

export const zAbortChunkHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  meta: z.object({
    Abort: z.string().optional().default('Success')
  }),
  data: z.array(z.record(z.string(), z.unknown())).max(0)
});

export const zAssignAgentHelperApi = z.object({
  agentId: z.int(),
  taskId: z.int()
});

export const zAssignAgentHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  meta: z.object({
    Assign: z.string().optional().default('Success')
  }),
  data: z.array(z.record(z.string(), z.unknown())).max(0)
});

export const zBulkSupertaskBuilderHelperApi = z.object({
  name: z.string(),
  isCpu: z.boolean(),
  isSmall: z.boolean(),
  crackerBinaryTypeId: z.int(),
  benchtype: z.string(),
  command: z.string(),
  maxAgents: z.int(),
  basefiles: z.array(z.int()),
  iterfiles: z.array(z.int())
});

export const zChangeOwnPasswordHelperApi = z.object({
  oldPassword: z.string(),
  newPassword: z.string(),
  confirmPassword: z.string()
});

export const zChangeOwnPasswordHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  meta: z.object({
    'Change password': z.string().optional().default('Password succesfully updated!')
  }),
  data: z.array(z.record(z.string(), z.unknown())).max(0)
});

export const zCreateSuperHashlistHelperApi = z.object({
  hashlistIds: z.array(z.int()),
  name: z.string()
});

export const zCreateSupertaskHelperApi = z.object({
  supertaskTemplateId: z.int(),
  hashlistId: z.int(),
  crackerVersionId: z.int()
});

export const zCurrentUserHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  data: zUserResourceObject
});

export const zCurrentUserHelperApiPatch = z.object({
  data: z.object({
    type: z.string().optional(),
    id: z.int().optional(),
    attributes: z.object({
      email: z.string().optional(),
      sessionLifetime: z.int().gte(7200).optional()
    })
  })
});

export const zExportCrackedHashesHelperApi = z.object({
  hashlistId: z.int()
});

export const zExportLeftHashesHelperApi = z.object({
  hashlistId: z.int()
});

export const zExportWordlistHelperApi = z.object({
  hashlistId: z.int()
});

export const zGetAccessGroupsHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  data: z.array(zAccessGroupResourceObject)
});

export const zGetBestTasksAgentHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  data: z.array(zTaskResourceObject)
});

export const zGetCompletedCountHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  meta: z.object({
    completedTasks: z.int().optional().default(5),
    completedSupertasks: z.int().optional().default(2)
  }),
  data: z.array(z.record(z.string(), z.unknown())).max(0)
});

export const zGetCracksOfTaskHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  data: z.array(zHashResourceObject)
});

export const zGetCracksPerDayHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  meta: z.record(z.string(), z.int()),
  data: z.array(z.record(z.string(), z.unknown())).max(0)
});

export const zGetGlobalConfigHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  data: z.array(zConfigResourceObject)
});

export const zGetNotificationActionsHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  meta: z.object({
    actions: z.array(
      z.object({
        action: z.string(),
        objectType: z.enum(['Hashlist', 'Agent', 'User', 'Task', 'NONE']),
        requiredPermission: z.array(z.string()),
        allowed: z.boolean()
      })
    )
  }),
  data: z.array(z.record(z.string(), z.unknown())).max(0)
});

export const zGetNotificationChannelsHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  meta: z.object({
    channels: z.array(
      z.object({
        name: z.string()
      })
    )
  }),
  data: z.array(z.record(z.string(), z.unknown())).max(0)
});

export const zGetUserPermissionHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  data: zGlobalPermissionGroupResourceObject
});

export const zImportCrackedHashesHelperApi = z.object({
  hashlistId: z.int(),
  sourceType: z.union([z.literal('paste'), z.literal('import'), z.literal('url')]),
  sourceData: z.string(),
  separator: z.string(),
  overwrite: z.int().nullish()
});

export const zImportCrackedHashesHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  meta: z.object({
    totalLines: z.int().optional().default(100),
    newCracked: z.int().optional().default(5),
    alreadyCracked: z.int().optional().default(2),
    invalid: z.int().optional().default(1),
    notFound: z.int().optional().default(1),
    processTime: z.int().optional().default(60),
    tooLongPlaintexts: z.int().optional().default(4)
  }),
  data: z.array(z.record(z.string(), z.unknown())).max(0)
});

export const zImportFileHelperApi = z.record(z.string(), z.never());

export const zImportFileHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  meta: z.object({
    file: z.string().optional().default('abc.txt'),
    size: z.int().optional().default(123)
  }),
  data: z.array(z.record(z.string(), z.unknown())).max(0)
});

export const zMaskSupertaskBuilderHelperApi = z.object({
  name: z.string(),
  isCpu: z.boolean(),
  isSmall: z.boolean(),
  optimized: z.boolean(),
  crackerBinaryTypeId: z.int(),
  benchtype: z.string(),
  masks: z.string(),
  maxAgents: z.int()
});

export const zPurgeTaskHelperApi = z.object({
  taskId: z.int()
});

export const zPurgeTaskHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  meta: z.object({
    Purge: z.string().optional().default('Success')
  }),
  data: z.array(z.record(z.string(), z.unknown())).max(0)
});

export const zRebuildChunkCacheHelperApi = z.record(z.string(), z.never());

export const zRebuildChunkCacheHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  meta: z.object({
    Rebuild: z.string().optional().default('Success')
  }),
  data: z.array(z.record(z.string(), z.unknown())).max(0)
});

export const zRecomputeFileChecksumHelperApi = z.object({
  fileId: z.int()
});

export const zRecountFileLinesHelperApi = z.object({
  fileId: z.int()
});

export const zRescanCrackerBinaryHelperApi = z.object({
  crackerBinaryId: z.int()
});

export const zRescanGlobalFilesHelperApi = z.record(z.string(), z.never());

export const zRescanGlobalFilesHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  meta: z.object({
    Rescan: z.string().optional().default('Success')
  }),
  data: z.array(z.record(z.string(), z.unknown())).max(0)
});

export const zResetChunkHelperApi = z.object({
  chunkId: z.int()
});

export const zResetChunkHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  meta: z.object({
    Reset: z.string().optional().default('Success')
  }),
  data: z.array(z.record(z.string(), z.unknown())).max(0)
});

export const zResetUserPasswordHelperApi = z.object({
  email: z.string(),
  username: z.string()
});

export const zResetUserPasswordHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  meta: z.object({
    Reset: z.string().optional().default('Success')
  }),
  data: z.array(z.record(z.string(), z.unknown())).max(0)
});

export const zSearchHashesHelperApi = z.object({
  searchData: z.string(),
  separator: z.string(),
  isSalted: z.boolean()
});

export const zSearchHashesHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  meta: z.object({
    0: z.record(z.string(), z.unknown()).optional().default({ found: false, query: '12345678' }),
    1: z
      .record(z.string(), z.unknown())
      .optional()
      .default({
        found: true,
        query: '54321',
        matches: [
          {
            type: 'hash',
            id: 552,
            attributes: {
              hashlistId: 5,
              hash: '7682543218768',
              salt: '',
              plaintext: '',
              timeCracked: 0,
              chunkId: null,
              isCracked: false,
              crackPos: 0
            },
            links: { self: '/api/v2/ui/hashes/552' },
            relationships: {
              chunk: {
                links: { self: '/api/v2/ui/hashes/552/relationships/chunk', related: '/api/v2/ui/hashes/552/chunk' }
              },
              hashlist: {
                links: {
                  self: '/api/v2/ui/hashes/552/relationships/hashlist',
                  related: '/api/v2/ui/hashes/552/hashlist'
                }
              }
            }
          },
          {
            type: 'hash',
            id: 1,
            attributes: {
              hashlistId: 5,
              hash: '54321768671',
              salt: '',
              plaintext: '',
              timeCracked: 0,
              chunkId: null,
              isCracked: false,
              crackPos: 0
            },
            links: { self: '/api/v2/ui/hashes/1' },
            relationships: {
              chunk: {
                links: { self: '/api/v2/ui/hashes/1/relationships/chunk', related: '/api/v2/ui/hashes/1/chunk' }
              },
              hashlist: {
                links: { self: '/api/v2/ui/hashes/1/relationships/hashlist', related: '/api/v2/ui/hashes/1/hashlist' }
              }
            }
          }
        ]
      })
  }),
  data: z.array(z.record(z.string(), z.unknown())).max(0)
});

export const zSetUserPasswordHelperApi = z.object({
  userId: z.int(),
  password: z.string()
});

export const zSetUserPasswordHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  meta: z.object({
    'Set password': z.string().optional().default('Success')
  }),
  data: z.array(z.record(z.string(), z.unknown())).max(0)
});

export const zUnassignAgentHelperApi = z.object({
  agentId: z.int()
});

export const zUnassignAgentHelperApiResponse = z.object({
  jsonapi: z.object({
    version: z.string().default('1.1'),
    ext: z.array(z.string()).optional().default(['https://jsonapi.org/profiles/ethanresnick/cursor-pagination'])
  }),
  meta: z.object({
    Unassign: z.string().optional().default('Success')
  }),
  data: z.array(z.record(z.string(), z.unknown())).max(0)
});

export const zGetTaskwrapperdisplaysQuery = z.object({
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
  include: z.array(z.enum(['tasks'])).optional(),
  'aggregate[taskwrapperdisplay]': z
    .array(
      z.enum([
        'totalAssignedAgents',
        'dispatched',
        'searched',
        'status',
        'currentSpeed',
        'estimatedTime',
        'cprogress',
        'timeSpent'
      ])
    )
    .optional(),
  'aggregate[task]': z
    .array(
      z.enum([
        'totalAssignedAgents',
        'dispatched',
        'searched',
        'status',
        'totalNumberOfChunks',
        'currentSpeed',
        'estimatedTime',
        'cprogress',
        'timeSpent',
        'cracked'
      ])
    )
    .optional()
});

/**
 * successful operation
 */
export const zGetTaskwrapperdisplaysResponse = zTaskWrapperDisplayListResponse;

export const zGetTaskwrapperdisplaysCountQuery = z.object({
  filter: z.record(z.string(), z.string()).optional(),
  include_total: z.boolean().optional()
});

/**
 * successful operation
 */
export const zGetTaskwrapperdisplaysCountResponse = zTaskWrapperDisplayCountResponse;

export const zGetTaskwrapperdisplaysByIdTasksPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

export const zGetTaskwrapperdisplaysByIdTasksQuery = z.object({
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
    .array(z.enum(['crackerBinary', 'crackerBinaryType', 'hashlist', 'assignedAgents', 'files', 'speeds']))
    .optional(),
  'aggregate[task]': z
    .array(
      z.enum([
        'totalAssignedAgents',
        'dispatched',
        'searched',
        'status',
        'totalNumberOfChunks',
        'currentSpeed',
        'estimatedTime',
        'cprogress',
        'timeSpent',
        'cracked'
      ])
    )
    .optional(),
  'aggregate[agent]': z.array(z.enum(['crackingTime'])).optional()
});

/**
 * successful operation
 */
export const zGetTaskwrapperdisplaysByIdTasksResponse = zTaskListResponse;

export const zGetTaskwrapperdisplaysByIdRelationshipsTasksPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * successful operation
 */
export const zGetTaskwrapperdisplaysByIdRelationshipsTasksResponse = zTaskWrapperDisplayRelationTasksGetResponse;

export const zGetTaskwrapperdisplaysByIdPath = z.object({
  id: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

export const zGetTaskwrapperdisplaysByIdQuery = z.object({
  include: z.array(z.enum(['tasks'])).optional(),
  'aggregate[taskwrapperdisplay]': z
    .array(
      z.enum([
        'totalAssignedAgents',
        'dispatched',
        'searched',
        'status',
        'currentSpeed',
        'estimatedTime',
        'cprogress',
        'timeSpent'
      ])
    )
    .optional(),
  'aggregate[task]': z
    .array(
      z.enum([
        'totalAssignedAgents',
        'dispatched',
        'searched',
        'status',
        'totalNumberOfChunks',
        'currentSpeed',
        'estimatedTime',
        'cprogress',
        'timeSpent',
        'cracked'
      ])
    )
    .optional()
});

/**
 * successful operation
 */
export const zGetTaskwrapperdisplaysByIdResponse = zTaskWrapperDisplayResponse;

/**
 * ChunkID is the ID of the chunk that needs to be aborted.
 */
export const zPostHelperAbortChunkBody = zAbortChunkHelperApi;

/**
 * successful operation
 */
export const zPostHelperAbortChunkResponse = zAbortChunkHelperApiResponse;

/**
 * The agentId is the Id of the agent that has to be assigned to the task.<br />The taskId is the Id of the task that will be assigned to the agent. If this is set to 0,<br />the agent will be unassigned from its current assigned task.
 */
export const zPostHelperAssignAgentBody = zAssignAgentHelperApi;

/**
 * successful operation
 */
export const zPostHelperAssignAgentResponse = zAssignAgentHelperApiResponse;

export const zPostHelperBulkSupertaskBuilderBody = zBulkSupertaskBuilderHelperApi;

/**
 * successful operation
 */
export const zPostHelperBulkSupertaskBuilderResponse = zSupertaskSingleResponse;

/**
 * oldPassword is the current password of the user.<br />newPassword is the new password that you want to set.<br />confirmPassword is the new password again to confirm it.
 */
export const zPostHelperChangeOwnPasswordBody = zChangeOwnPasswordHelperApi;

/**
 * successful operation
 */
export const zPostHelperChangeOwnPasswordResponse = zChangeOwnPasswordHelperApiResponse;

/**
 * HashlistIds is an array of hashlist ids of the hashlists that have to be combined into a superHashlist.<br />Name is the name of the newly created superHashlist.
 */
export const zPostHelperCreateSuperHashlistBody = zCreateSuperHashlistHelperApi;

/**
 * successful operation
 */
export const zPostHelperCreateSuperHashlistResponse = zHashlistSingleResponse;

/**
 * supertaskTemplateId is the the Id of the supertasktemplate of which you want to create a supertask of.<br />hashlistId is the Id of the hashlist that has to be used for the supertask.<br />crackerVersionId is the Id of the crackerversion that is used for the created supertask.
 */
export const zPostHelperCreateSupertaskBody = zCreateSupertaskHelperApi;

/**
 * successful operation
 */
export const zPostHelperCreateSupertaskResponse = zTaskWrapperSingleResponse;

/**
 * successful operation
 */
export const zGetHelperCurrentUserResponse = zCurrentUserHelperApiResponse;

export const zPatchHelperCurrentUserBody = zCurrentUserHelperApiPatch;

/**
 * No content
 */
export const zPatchHelperCurrentUserResponse = z.void();

/**
 * hashlistId is the Id of the hashlist where you want to export the hashes of.
 */
export const zPostHelperExportCrackedHashesBody = zExportCrackedHashesHelperApi;

/**
 * successful operation
 */
export const zPostHelperExportCrackedHashesResponse = zFileSingleResponse;

/**
 * hashlistId is the id of the hashlist where you want to export the uncracked hashes of.
 */
export const zPostHelperExportLeftHashesBody = zExportLeftHashesHelperApi;

/**
 * successful operation
 */
export const zPostHelperExportLeftHashesResponse = zFileSingleResponse;

/**
 * hashlistId is the Id of the hashlist where you want to export the wordlist of.
 */
export const zPostHelperExportWordlistBody = zExportWordlistHelperApi;

/**
 * successful operation
 */
export const zPostHelperExportWordlistResponse = zFileSingleResponse;

/**
 * successful operation
 */
export const zGetHelperGetAccessGroupsResponse = zGetAccessGroupsHelperApiResponse;

export const zGetHelperGetAgentBinaryHeaders = z.object({
  Range: z.string().optional(),
  'If-None-Match': z.string().optional()
});

export const zGetHelperGetAgentBinaryQuery = z.object({
  agent: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * The file
 */
export const zGetHelperGetAgentBinaryResponse = z.string();

export const zGetHelperGetBestTasksAgentQuery = z.object({
  agent: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * successful operation
 */
export const zGetHelperGetBestTasksAgentResponse = zGetBestTasksAgentHelperApiResponse;

/**
 * successful operation
 */
export const zGetHelperGetCompletedCountResponse = zGetCompletedCountHelperApiResponse;

export const zGetHelperGetCracksOfTaskQuery = z.object({
  task: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * successful operation
 */
export const zGetHelperGetCracksOfTaskResponse = zGetCracksOfTaskHelperApiResponse;

/**
 * successful operation
 */
export const zGetHelperGetCracksPerDayResponse = zGetCracksPerDayHelperApiResponse;

export const zGetHelperGetFileHeaders = z.object({
  Range: z.string().optional(),
  'If-None-Match': z.string().optional()
});

export const zGetHelperGetFileQuery = z.object({
  file: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
});

/**
 * The file
 */
export const zGetHelperGetFileResponse = z.string();

/**
 * successful operation
 */
export const zGetHelperGetGlobalConfigResponse = zGetGlobalConfigHelperApiResponse;

/**
 * successful operation
 */
export const zGetHelperGetNotificationActionsResponse = zGetNotificationActionsHelperApiResponse;

/**
 * successful operation
 */
export const zGetHelperGetNotificationChannelsResponse = zGetNotificationChannelsHelperApiResponse;

export const zGetHelperGetTaskProgressImageQuery = z.object({
  supertask: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
    .optional(),
  task: z
    .int()
    .min(-2147483648, { error: 'Invalid value: Expected int32 to be >= -2147483648' })
    .max(2147483647, { error: 'Invalid value: Expected int32 to be <= 2147483647' })
    .optional()
});

/**
 * The file
 */
export const zGetHelperGetTaskProgressImageResponse = z.string();

/**
 * successful operation
 */
export const zGetHelperGetUserPermissionResponse = zGetUserPermissionHelperApiResponse;

/**
 * HashlistId is the Id of the hashlist where you want to import the cracked hashes into.<br />SourceData is the cracked hashes you want to import.<br />Seperator is the seperator that has been used for the salt in the hashes.
 */
export const zPostHelperImportCrackedHashesBody = zImportCrackedHashesHelperApi;

/**
 * successful operation
 */
export const zPostHelperImportCrackedHashesResponse = zImportCrackedHashesHelperApiResponse;

/**
 * successful operation
 */
export const zGetHelperImportFileResponse = zImportFileHelperApiResponse;

/**
 * Import file has no POST parameters
 */
export const zPostHelperImportFileBody = zImportFileHelperApi;

export const zPostHelperImportFileHeaders = z.object({
  'Upload-Metadata': z.string().regex(/^([a-zA-Z0-9]+ [A-Za-z0-9+\/=]+)(,[a-zA-Z0-9]+ [A-Za-z0-9+\/=]+)*$/),
  'Upload-Length': z.int().gte(1).optional(),
  'Upload-Defer-Length': z.int().optional()
});

export const zPostHelperImportFileResponse = z.union([zImportFileHelperApiResponse, z.unknown()]);

export const zDeleteHelperImportFileByIdPath = z.object({
  id: z.int()
});

/**
 * successful operation
 */
export const zDeleteHelperImportFileByIdResponse = zImportFileHelperApiResponse;

export const zHeadHelperImportFileByIdPath = z.object({
  id: z.int()
});

/**
 * The binary data to push to the file
 */
export const zPatchHelperImportFileByIdBody = z.string();

export const zPatchHelperImportFileByIdHeaders = z.object({
  'Upload-Offset': z.int(),
  'Content-Type': z.enum(['application/offset+octet-stream'])
});

export const zPatchHelperImportFileByIdPath = z.object({
  id: z.int()
});

export const zPatchHelperImportFileByIdResponse = z.union([zImportFileHelperApiResponse, z.void()]);

export const zPostHelperMaskSupertaskBuilderBody = zMaskSupertaskBuilderHelperApi;

/**
 * successful operation
 */
export const zPostHelperMaskSupertaskBuilderResponse = zSupertaskSingleResponse;

/**
 * taskId is the id of the task that should be purged.
 */
export const zPostHelperPurgeTaskBody = zPurgeTaskHelperApi;

/**
 * successful operation
 */
export const zPostHelperPurgeTaskResponse = zPurgeTaskHelperApiResponse;

export const zPostHelperRebuildChunkCacheBody = zRebuildChunkCacheHelperApi;

/**
 * successful operation
 */
export const zPostHelperRebuildChunkCacheResponse = zRebuildChunkCacheHelperApiResponse;

/**
 * FileId is the id of the file whose checksum needs to be recomputed.
 */
export const zPostHelperRecomputeFileChecksumBody = zRecomputeFileChecksumHelperApi;

/**
 * successful operation
 */
export const zPostHelperRecomputeFileChecksumResponse = zFileSingleResponse;

/**
 * FileId is the id of the file that needs to be recounted.
 */
export const zPostHelperRecountFileLinesBody = zRecountFileLinesHelperApi;

/**
 * successful operation
 */
export const zPostHelperRecountFileLinesResponse = zFileSingleResponse;

/**
 * crackerBinaryId is the id of the cracker binary which should be scanned again.
 */
export const zPostHelperRescanCrackerBinaryBody = zRescanCrackerBinaryHelperApi;

/**
 * successful operation
 */
export const zPostHelperRescanCrackerBinaryResponse = zCrackerBinarySingleResponse;

export const zPostHelperRescanGlobalFilesBody = zRescanGlobalFilesHelperApi;

/**
 * successful operation
 */
export const zPostHelperRescanGlobalFilesResponse = zRescanGlobalFilesHelperApiResponse;

/**
 * chunkId is the id of the chunk which you want to reset.
 */
export const zPostHelperResetChunkBody = zResetChunkHelperApi;

/**
 * successful operation
 */
export const zPostHelperResetChunkResponse = zResetChunkHelperApiResponse;

export const zPostHelperResetUserPasswordBody = zResetUserPasswordHelperApi;

/**
 * successful operation
 */
export const zPostHelperResetUserPasswordResponse = zResetUserPasswordHelperApiResponse;

export const zPostHelperSearchHashesBody = zSearchHashesHelperApi;

/**
 * successful operation
 */
export const zPostHelperSearchHashesResponse = zSearchHashesHelperApiResponse;

/**
 * userId is the id of the user of which you want to change the password.<br />password is the new password that you want to set.
 */
export const zPostHelperSetUserPasswordBody = zSetUserPasswordHelperApi;

/**
 * successful operation
 */
export const zPostHelperSetUserPasswordResponse = zSetUserPasswordHelperApiResponse;

/**
 * agentId is the id of the agent which you want to unassign.
 */
export const zPostHelperUnassignAgentBody = zUnassignAgentHelperApi;

/**
 * successful operation
 */
export const zPostHelperUnassignAgentResponse = zUnassignAgentHelperApiResponse;

export const zPostAuthTokenBody = zTokenRequest;

/**
 * Success
 */
export const zPostAuthTokenResponse = zToken;

/**
 * Success
 */
export const zDeleteAuthRefreshResponse = z.void();

/**
 * Success
 */
export const zPostAuthRefreshResponse = zToken;
