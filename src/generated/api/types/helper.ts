import type { AccessGroupResourceObject } from './access-group';
import type { ErrorResponse, Token, TokenRequest } from './common';
import type { ConfigResourceObject } from './config';
import type { CrackerBinarySingleResponse } from './cracker-binary';
import type { FileSingleResponse } from './file';
import type { GlobalPermissionGroupResourceObject } from './global-permission-group';
import type { HashResourceObject } from './hash';
import type { HashlistSingleResponse } from './hashlist';
import type { SupertaskSingleResponse } from './supertask';
import type { TaskListResponse, TaskResourceObject } from './task';
import type {
  TaskWrapperDisplayCountResponse,
  TaskWrapperDisplayListResponse,
  TaskWrapperDisplayRelationTasksGetResponse,
  TaskWrapperDisplayResponse,
  TaskWrapperSingleResponse
} from './task-wrapper';
import type { UserResourceObject } from './user';

export type AbortChunkHelperApi = {
  chunkId: number;
};

export type AbortChunkHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  meta: {
    Abort?: string;
  };
  /**
   * Always empty: a helper answers with meta only.
   */
  data: Array<{
    [key: string]: unknown;
  }>;
};

export type AssignAgentHelperApi = {
  agentId: number;
  taskId: number;
};

export type AssignAgentHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  meta: {
    Assign?: string;
  };
  /**
   * Always empty: a helper answers with meta only.
   */
  data: Array<{
    [key: string]: unknown;
  }>;
};

export type BulkSupertaskBuilderHelperApi = {
  name: string;
  isCpu: boolean;
  isSmall: boolean;
  crackerBinaryTypeId: number;
  benchtype: string;
  command: string;
  maxAgents: number;
  basefiles: Array<number>;
  iterfiles: Array<number>;
};

export type ChangeOwnPasswordHelperApi = {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export type ChangeOwnPasswordHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  meta: {
    'Change password'?: string;
  };
  /**
   * Always empty: a helper answers with meta only.
   */
  data: Array<{
    [key: string]: unknown;
  }>;
};

export type CreateSuperHashlistHelperApi = {
  hashlistIds: Array<number>;
  name: string;
};

export type CreateSupertaskHelperApi = {
  supertaskTemplateId: number;
  hashlistId: number;
  crackerVersionId: number;
};

export type CurrentUserHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  data: UserResourceObject;
};

export type CurrentUserHelperApiPatch = {
  data: {
    /**
     * Not used
     */
    type?: string;
    /**
     * Not used
     */
    id?: number;
    /**
     * The attributes to change; the ones left out stay unchanged.
     */
    attributes: {
      /**
       * The new email address, checked with PHP's FILTER_VALIDATE_EMAIL
       */
      email?: string;
      /**
       * The new session lifetime in seconds, from 7200 up to the maxSessionLength setting, which is given in hours
       */
      sessionLifetime?: number;
    };
  };
};

export type ExportCrackedHashesHelperApi = {
  hashlistId: number;
};

export type ExportLeftHashesHelperApi = {
  hashlistId: number;
};

export type ExportWordlistHelperApi = {
  hashlistId: number;
};

export type GetAccessGroupsHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  data: Array<AccessGroupResourceObject>;
};

export type GetBestTasksAgentHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  data: Array<TaskResourceObject>;
};

export type GetCompletedCountHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  meta: {
    completedTasks?: number;
    completedSupertasks?: number;
  };
  /**
   * Always empty: a helper answers with meta only.
   */
  data: Array<{
    [key: string]: unknown;
  }>;
};

export type GetCracksOfTaskHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  data: Array<HashResourceObject>;
};

export type GetCracksPerDayHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  /**
   * Map of date (YYYY-MM-DD) to the number of hashes cracked on that day; days without cracks are omitted.
   */
  meta: {
    [key: string]: number;
  };
  /**
   * Always empty: a helper answers with meta only.
   */
  data: Array<{
    [key: string]: unknown;
  }>;
};

export type GetGlobalConfigHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  data: Array<ConfigResourceObject>;
};

export type GetNotificationActionsHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  meta: {
    /**
     * All notification actions available on this server, in the order they are defined in.
     */
    actions: Array<{
      /**
       * Action to create a notification for, to be used as the 'action' attribute of a notification setting.
       */
      action: string;
      /**
       * Type of the objects the action can be tied to via the 'actionFilter' of a notification setting, 'NONE' for actions which are only available for all objects.
       */
      objectType: 'Hashlist' | 'Agent' | 'User' | 'Task' | 'NONE';
      /**
       * Legacy permission(s), any of which grants the use of the action.
       */
      requiredPermission: Array<string>;
      /**
       * Whether the requesting user holds one of the required permissions and is allowed to create a notification for this action.
       */
      allowed: boolean;
    }>;
  };
  /**
   * Always empty: a helper answers with meta only.
   */
  data: Array<{
    [key: string]: unknown;
  }>;
};

export type GetNotificationChannelsHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  meta: {
    /**
     * All notification channels (delivery implementations) available on this server.
     */
    channels: Array<{
      /**
       * Channel name, to be used as the 'notification' attribute of a notification setting.
       */
      name: string;
    }>;
  };
  /**
   * Always empty: a helper answers with meta only.
   */
  data: Array<{
    [key: string]: unknown;
  }>;
};

export type GetUserPermissionHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  data: GlobalPermissionGroupResourceObject;
};

export type ImportCrackedHashesHelperApi = {
  hashlistId: number;
  sourceType: 'paste' | 'import' | 'url';
  /**
   * The base64 encoded hashes for sourceType paste, a file name in the import directory for import, a URL for url
   */
  sourceData: string;
  separator: string;
  overwrite?: number | null;
};

export type ImportCrackedHashesHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  meta: {
    totalLines?: number;
    newCracked?: number;
    alreadyCracked?: number;
    invalid?: number;
    notFound?: number;
    processTime?: number;
    tooLongPlaintexts?: number;
  };
  /**
   * Always empty: a helper answers with meta only.
   */
  data: Array<{
    [key: string]: unknown;
  }>;
};

export type ImportFileHelperApi = {
  [key: string]: never;
};

export type ImportFileHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  meta: {
    file?: string;
    size?: number;
  };
  /**
   * Always empty: a helper answers with meta only.
   */
  data: Array<{
    [key: string]: unknown;
  }>;
};

export type MaskSupertaskBuilderHelperApi = {
  name: string;
  isCpu: boolean;
  isSmall: boolean;
  optimized: boolean;
  crackerBinaryTypeId: number;
  benchtype: string;
  masks: string;
  maxAgents: number;
};

export type PurgeTaskHelperApi = {
  taskId: number;
};

export type PurgeTaskHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  meta: {
    Purge?: string;
  };
  /**
   * Always empty: a helper answers with meta only.
   */
  data: Array<{
    [key: string]: unknown;
  }>;
};

export type RebuildChunkCacheHelperApi = {
  [key: string]: never;
};

export type RebuildChunkCacheHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  meta: {
    Rebuild?: string;
  };
  /**
   * Always empty: a helper answers with meta only.
   */
  data: Array<{
    [key: string]: unknown;
  }>;
};

export type RecomputeFileChecksumHelperApi = {
  fileId: number;
};

export type RecountFileLinesHelperApi = {
  fileId: number;
};

export type RescanCrackerBinaryHelperApi = {
  crackerBinaryId: number;
};

export type RescanGlobalFilesHelperApi = {
  [key: string]: never;
};

export type RescanGlobalFilesHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  meta: {
    Rescan?: string;
  };
  /**
   * Always empty: a helper answers with meta only.
   */
  data: Array<{
    [key: string]: unknown;
  }>;
};

export type ResetChunkHelperApi = {
  chunkId: number;
};

export type ResetChunkHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  meta: {
    Reset?: string;
  };
  /**
   * Always empty: a helper answers with meta only.
   */
  data: Array<{
    [key: string]: unknown;
  }>;
};

export type ResetUserPasswordHelperApi = {
  email: string;
  username: string;
};

export type ResetUserPasswordHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  meta: {
    Reset?: string;
  };
  /**
   * Always empty: a helper answers with meta only.
   */
  data: Array<{
    [key: string]: unknown;
  }>;
};

export type SearchHashesHelperApi = {
  searchData: string;
  separator: string;
  isSalted: boolean;
};

export type SearchHashesHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  meta: {
    0?: {
      [key: string]: unknown;
    };
    1?: {
      [key: string]: unknown;
    };
  };
  /**
   * Always empty: a helper answers with meta only.
   */
  data: Array<{
    [key: string]: unknown;
  }>;
};

export type SetUserPasswordHelperApi = {
  userId: number;
  password: string;
};

export type SetUserPasswordHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  meta: {
    'Set password'?: string;
  };
  /**
   * Always empty: a helper answers with meta only.
   */
  data: Array<{
    [key: string]: unknown;
  }>;
};

export type UnassignAgentHelperApi = {
  agentId: number;
};

export type UnassignAgentHelperApiResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  meta: {
    Unassign?: string;
  };
  /**
   * Always empty: a helper answers with meta only.
   */
  data: Array<{
    [key: string]: unknown;
  }>;
};

export type GetTaskwrapperdisplaysData = {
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
     * Relationships to include in the response, comma seperated. Possible options: tasks
     */
    include?: Array<'tasks'>;
    /**
     * Computed fields to add to every `taskWrapperDisplay` in the response, included ones as well.
     */
    'aggregate[taskwrapperdisplay]'?: Array<
      | 'totalAssignedAgents'
      | 'dispatched'
      | 'searched'
      | 'status'
      | 'currentSpeed'
      | 'estimatedTime'
      | 'cprogress'
      | 'timeSpent'
    >;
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
  url: '/api/v2/ui/taskwrapperdisplays';
};

export type GetTaskwrapperdisplaysErrors = {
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

export type GetTaskwrapperdisplaysError = GetTaskwrapperdisplaysErrors[keyof GetTaskwrapperdisplaysErrors];

export type GetTaskwrapperdisplaysResponses = {
  /**
   * successful operation
   */
  200: TaskWrapperDisplayListResponse;
};

export type GetTaskwrapperdisplaysResponse = GetTaskwrapperdisplaysResponses[keyof GetTaskwrapperdisplaysResponses];

export type GetTaskwrapperdisplaysCountData = {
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
  url: '/api/v2/ui/taskwrapperdisplays/count';
};

export type GetTaskwrapperdisplaysCountErrors = {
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

export type GetTaskwrapperdisplaysCountError =
  GetTaskwrapperdisplaysCountErrors[keyof GetTaskwrapperdisplaysCountErrors];

export type GetTaskwrapperdisplaysCountResponses = {
  /**
   * successful operation
   */
  200: TaskWrapperDisplayCountResponse;
};

export type GetTaskwrapperdisplaysCountResponse =
  GetTaskwrapperdisplaysCountResponses[keyof GetTaskwrapperdisplaysCountResponses];

export type GetTaskwrapperdisplaysByIdTasksData = {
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
  url: '/api/v2/ui/taskwrapperdisplays/{id}/tasks';
};

export type GetTaskwrapperdisplaysByIdTasksErrors = {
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

export type GetTaskwrapperdisplaysByIdTasksError =
  GetTaskwrapperdisplaysByIdTasksErrors[keyof GetTaskwrapperdisplaysByIdTasksErrors];

export type GetTaskwrapperdisplaysByIdTasksResponses = {
  /**
   * successful operation
   */
  200: TaskListResponse;
};

export type GetTaskwrapperdisplaysByIdTasksResponse =
  GetTaskwrapperdisplaysByIdTasksResponses[keyof GetTaskwrapperdisplaysByIdTasksResponses];

export type GetTaskwrapperdisplaysByIdRelationshipsTasksData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/taskwrapperdisplays/{id}/relationships/tasks';
};

export type GetTaskwrapperdisplaysByIdRelationshipsTasksErrors = {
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

export type GetTaskwrapperdisplaysByIdRelationshipsTasksError =
  GetTaskwrapperdisplaysByIdRelationshipsTasksErrors[keyof GetTaskwrapperdisplaysByIdRelationshipsTasksErrors];

export type GetTaskwrapperdisplaysByIdRelationshipsTasksResponses = {
  /**
   * successful operation
   */
  200: TaskWrapperDisplayRelationTasksGetResponse;
};

export type GetTaskwrapperdisplaysByIdRelationshipsTasksResponse =
  GetTaskwrapperdisplaysByIdRelationshipsTasksResponses[keyof GetTaskwrapperdisplaysByIdRelationshipsTasksResponses];

export type GetTaskwrapperdisplaysByIdData = {
  body?: never;
  path: {
    id: number;
  };
  query?: {
    /**
     * Relationships to include in the response, comma seperated. Possible options: tasks
     */
    include?: Array<'tasks'>;
    /**
     * Computed fields to add to every `taskWrapperDisplay` in the response, included ones as well.
     */
    'aggregate[taskwrapperdisplay]'?: Array<
      | 'totalAssignedAgents'
      | 'dispatched'
      | 'searched'
      | 'status'
      | 'currentSpeed'
      | 'estimatedTime'
      | 'cprogress'
      | 'timeSpent'
    >;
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
  url: '/api/v2/ui/taskwrapperdisplays/{id}';
};

export type GetTaskwrapperdisplaysByIdErrors = {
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

export type GetTaskwrapperdisplaysByIdError = GetTaskwrapperdisplaysByIdErrors[keyof GetTaskwrapperdisplaysByIdErrors];

export type GetTaskwrapperdisplaysByIdResponses = {
  /**
   * successful operation
   */
  200: TaskWrapperDisplayResponse;
};

export type GetTaskwrapperdisplaysByIdResponse =
  GetTaskwrapperdisplaysByIdResponses[keyof GetTaskwrapperdisplaysByIdResponses];

export type PostHelperAbortChunkData = {
  /**
   * ChunkID is the ID of the chunk that needs to be aborted.
   */
  body: AbortChunkHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/abortChunk';
};

export type PostHelperAbortChunkErrors = {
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

export type PostHelperAbortChunkError = PostHelperAbortChunkErrors[keyof PostHelperAbortChunkErrors];

export type PostHelperAbortChunkResponses = {
  /**
   * successful operation
   */
  200: AbortChunkHelperApiResponse;
};

export type PostHelperAbortChunkResponse = PostHelperAbortChunkResponses[keyof PostHelperAbortChunkResponses];

export type PostHelperAssignAgentData = {
  /**
   * The agentId is the Id of the agent that has to be assigned to the task.<br />The taskId is the Id of the task that will be assigned to the agent. If this is set to 0,<br />the agent will be unassigned from its current assigned task.
   */
  body: AssignAgentHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/assignAgent';
};

export type PostHelperAssignAgentErrors = {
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

export type PostHelperAssignAgentError = PostHelperAssignAgentErrors[keyof PostHelperAssignAgentErrors];

export type PostHelperAssignAgentResponses = {
  /**
   * successful operation
   */
  200: AssignAgentHelperApiResponse;
};

export type PostHelperAssignAgentResponse = PostHelperAssignAgentResponses[keyof PostHelperAssignAgentResponses];

export type PostHelperBulkSupertaskBuilderData = {
  body: BulkSupertaskBuilderHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/bulkSupertaskBuilder';
};

export type PostHelperBulkSupertaskBuilderErrors = {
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

export type PostHelperBulkSupertaskBuilderError =
  PostHelperBulkSupertaskBuilderErrors[keyof PostHelperBulkSupertaskBuilderErrors];

export type PostHelperBulkSupertaskBuilderResponses = {
  /**
   * successful operation
   */
  200: SupertaskSingleResponse;
};

export type PostHelperBulkSupertaskBuilderResponse =
  PostHelperBulkSupertaskBuilderResponses[keyof PostHelperBulkSupertaskBuilderResponses];

export type PostHelperChangeOwnPasswordData = {
  /**
   * oldPassword is the current password of the user.<br />newPassword is the new password that you want to set.<br />confirmPassword is the new password again to confirm it.
   */
  body: ChangeOwnPasswordHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/changeOwnPassword';
};

export type PostHelperChangeOwnPasswordErrors = {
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

export type PostHelperChangeOwnPasswordError =
  PostHelperChangeOwnPasswordErrors[keyof PostHelperChangeOwnPasswordErrors];

export type PostHelperChangeOwnPasswordResponses = {
  /**
   * successful operation
   */
  200: ChangeOwnPasswordHelperApiResponse;
};

export type PostHelperChangeOwnPasswordResponse =
  PostHelperChangeOwnPasswordResponses[keyof PostHelperChangeOwnPasswordResponses];

export type PostHelperCreateSuperHashlistData = {
  /**
   * HashlistIds is an array of hashlist ids of the hashlists that have to be combined into a superHashlist.<br />Name is the name of the newly created superHashlist.
   */
  body: CreateSuperHashlistHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/createSuperHashlist';
};

export type PostHelperCreateSuperHashlistErrors = {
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

export type PostHelperCreateSuperHashlistError =
  PostHelperCreateSuperHashlistErrors[keyof PostHelperCreateSuperHashlistErrors];

export type PostHelperCreateSuperHashlistResponses = {
  /**
   * successful operation
   */
  200: HashlistSingleResponse;
};

export type PostHelperCreateSuperHashlistResponse =
  PostHelperCreateSuperHashlistResponses[keyof PostHelperCreateSuperHashlistResponses];

export type PostHelperCreateSupertaskData = {
  /**
   * supertaskTemplateId is the the Id of the supertasktemplate of which you want to create a supertask of.<br />hashlistId is the Id of the hashlist that has to be used for the supertask.<br />crackerVersionId is the Id of the crackerversion that is used for the created supertask.
   */
  body: CreateSupertaskHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/createSupertask';
};

export type PostHelperCreateSupertaskErrors = {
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

export type PostHelperCreateSupertaskError = PostHelperCreateSupertaskErrors[keyof PostHelperCreateSupertaskErrors];

export type PostHelperCreateSupertaskResponses = {
  /**
   * successful operation
   */
  200: TaskWrapperSingleResponse;
};

export type PostHelperCreateSupertaskResponse =
  PostHelperCreateSupertaskResponses[keyof PostHelperCreateSupertaskResponses];

export type GetHelperCurrentUserData = {
  body?: never;
  path?: never;
  query?: never;
  url: '/api/v2/helper/currentUser';
};

export type GetHelperCurrentUserErrors = {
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

export type GetHelperCurrentUserError = GetHelperCurrentUserErrors[keyof GetHelperCurrentUserErrors];

export type GetHelperCurrentUserResponses = {
  /**
   * successful operation
   */
  200: CurrentUserHelperApiResponse;
};

export type GetHelperCurrentUserResponse = GetHelperCurrentUserResponses[keyof GetHelperCurrentUserResponses];

export type PatchHelperCurrentUserData = {
  body: CurrentUserHelperApiPatch;
  path?: never;
  query?: never;
  url: '/api/v2/helper/currentUser';
};

export type PatchHelperCurrentUserErrors = {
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

export type PatchHelperCurrentUserError = PatchHelperCurrentUserErrors[keyof PatchHelperCurrentUserErrors];

export type PatchHelperCurrentUserResponses = {
  /**
   * No content
   */
  204: void;
};

export type PatchHelperCurrentUserResponse = PatchHelperCurrentUserResponses[keyof PatchHelperCurrentUserResponses];

export type PostHelperExportCrackedHashesData = {
  /**
   * hashlistId is the Id of the hashlist where you want to export the hashes of.
   */
  body: ExportCrackedHashesHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/exportCrackedHashes';
};

export type PostHelperExportCrackedHashesErrors = {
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

export type PostHelperExportCrackedHashesError =
  PostHelperExportCrackedHashesErrors[keyof PostHelperExportCrackedHashesErrors];

export type PostHelperExportCrackedHashesResponses = {
  /**
   * successful operation
   */
  200: FileSingleResponse;
};

export type PostHelperExportCrackedHashesResponse =
  PostHelperExportCrackedHashesResponses[keyof PostHelperExportCrackedHashesResponses];

export type PostHelperExportLeftHashesData = {
  /**
   * hashlistId is the id of the hashlist where you want to export the uncracked hashes of.
   */
  body: ExportLeftHashesHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/exportLeftHashes';
};

export type PostHelperExportLeftHashesErrors = {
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

export type PostHelperExportLeftHashesError = PostHelperExportLeftHashesErrors[keyof PostHelperExportLeftHashesErrors];

export type PostHelperExportLeftHashesResponses = {
  /**
   * successful operation
   */
  200: FileSingleResponse;
};

export type PostHelperExportLeftHashesResponse =
  PostHelperExportLeftHashesResponses[keyof PostHelperExportLeftHashesResponses];

export type PostHelperExportWordlistData = {
  /**
   * hashlistId is the Id of the hashlist where you want to export the wordlist of.
   */
  body: ExportWordlistHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/exportWordlist';
};

export type PostHelperExportWordlistErrors = {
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

export type PostHelperExportWordlistError = PostHelperExportWordlistErrors[keyof PostHelperExportWordlistErrors];

export type PostHelperExportWordlistResponses = {
  /**
   * successful operation
   */
  200: FileSingleResponse;
};

export type PostHelperExportWordlistResponse =
  PostHelperExportWordlistResponses[keyof PostHelperExportWordlistResponses];

export type GetHelperGetAccessGroupsData = {
  body?: never;
  path?: never;
  query?: never;
  url: '/api/v2/helper/getAccessGroups';
};

export type GetHelperGetAccessGroupsErrors = {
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

export type GetHelperGetAccessGroupsError = GetHelperGetAccessGroupsErrors[keyof GetHelperGetAccessGroupsErrors];

export type GetHelperGetAccessGroupsResponses = {
  /**
   * successful operation
   */
  200: GetAccessGroupsHelperApiResponse;
};

export type GetHelperGetAccessGroupsResponse =
  GetHelperGetAccessGroupsResponses[keyof GetHelperGetAccessGroupsResponses];

export type GetHelperGetAgentBinaryData = {
  body?: never;
  headers?: {
    /**
     * A single byte range to download: `bytes=<start>-<end>`, `bytes=<start>-` or `bytes=-<suffix length>`. A range that ends past the file is cut at its end.
     */
    Range?: string;
    /**
     * The ETag of a previous download; the answer is 304 without a body when the file is unchanged
     */
    'If-None-Match'?: string;
  };
  path?: never;
  query: {
    /**
     * The ID of the agent zip to download.
     */
    agent: number;
  };
  url: '/api/v2/helper/getAgentBinary';
};

export type GetHelperGetAgentBinaryErrors = {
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
   * The Range header can't be served: several ranges, a malformed or empty range, or one that starts past the end of the file
   */
  416: unknown;
};

export type GetHelperGetAgentBinaryError = GetHelperGetAgentBinaryErrors[keyof GetHelperGetAgentBinaryErrors];

export type GetHelperGetAgentBinaryResponses = {
  /**
   * The file
   */
  200: Blob | File;
  /**
   * The requested byte range of the file
   */
  206: Blob | File;
};

export type GetHelperGetAgentBinaryResponse = GetHelperGetAgentBinaryResponses[keyof GetHelperGetAgentBinaryResponses];

export type GetHelperGetBestTasksAgentData = {
  body?: never;
  path?: never;
  query: {
    /**
     * The ID of the agent.
     */
    agent: number;
  };
  url: '/api/v2/helper/getBestTasksAgent';
};

export type GetHelperGetBestTasksAgentErrors = {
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

export type GetHelperGetBestTasksAgentError = GetHelperGetBestTasksAgentErrors[keyof GetHelperGetBestTasksAgentErrors];

export type GetHelperGetBestTasksAgentResponses = {
  /**
   * successful operation
   */
  200: GetBestTasksAgentHelperApiResponse;
};

export type GetHelperGetBestTasksAgentResponse =
  GetHelperGetBestTasksAgentResponses[keyof GetHelperGetBestTasksAgentResponses];

export type GetHelperGetCompletedCountData = {
  body?: never;
  path?: never;
  query?: never;
  url: '/api/v2/helper/getCompletedCount';
};

export type GetHelperGetCompletedCountErrors = {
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

export type GetHelperGetCompletedCountError = GetHelperGetCompletedCountErrors[keyof GetHelperGetCompletedCountErrors];

export type GetHelperGetCompletedCountResponses = {
  /**
   * successful operation
   */
  200: GetCompletedCountHelperApiResponse;
};

export type GetHelperGetCompletedCountResponse =
  GetHelperGetCompletedCountResponses[keyof GetHelperGetCompletedCountResponses];

export type GetHelperGetCracksOfTaskData = {
  body?: never;
  path?: never;
  query: {
    /**
     * The ID of the task.
     */
    task: number;
  };
  url: '/api/v2/helper/getCracksOfTask';
};

export type GetHelperGetCracksOfTaskErrors = {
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

export type GetHelperGetCracksOfTaskError = GetHelperGetCracksOfTaskErrors[keyof GetHelperGetCracksOfTaskErrors];

export type GetHelperGetCracksOfTaskResponses = {
  /**
   * successful operation
   */
  200: GetCracksOfTaskHelperApiResponse;
};

export type GetHelperGetCracksOfTaskResponse =
  GetHelperGetCracksOfTaskResponses[keyof GetHelperGetCracksOfTaskResponses];

export type GetHelperGetCracksPerDayData = {
  body?: never;
  path?: never;
  query?: never;
  url: '/api/v2/helper/getCracksPerDay';
};

export type GetHelperGetCracksPerDayErrors = {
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

export type GetHelperGetCracksPerDayError = GetHelperGetCracksPerDayErrors[keyof GetHelperGetCracksPerDayErrors];

export type GetHelperGetCracksPerDayResponses = {
  /**
   * successful operation
   */
  200: GetCracksPerDayHelperApiResponse;
};

export type GetHelperGetCracksPerDayResponse =
  GetHelperGetCracksPerDayResponses[keyof GetHelperGetCracksPerDayResponses];

export type GetHelperGetFileData = {
  body?: never;
  headers?: {
    /**
     * A single byte range to download: `bytes=<start>-<end>`, `bytes=<start>-` or `bytes=-<suffix length>`. A range that ends past the file is cut at its end.
     */
    Range?: string;
    /**
     * The ETag of a previous download; the answer is 304 without a body when the file is unchanged
     */
    'If-None-Match'?: string;
  };
  path?: never;
  query: {
    /**
     * The ID of the file to download.
     */
    file: number;
  };
  url: '/api/v2/helper/getFile';
};

export type GetHelperGetFileErrors = {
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
   * The Range header can't be served: several ranges, a malformed or empty range, or one that starts past the end of the file
   */
  416: unknown;
};

export type GetHelperGetFileError = GetHelperGetFileErrors[keyof GetHelperGetFileErrors];

export type GetHelperGetFileResponses = {
  /**
   * The file
   */
  200: Blob | File;
  /**
   * The requested byte range of the file
   */
  206: Blob | File;
};

export type GetHelperGetFileResponse = GetHelperGetFileResponses[keyof GetHelperGetFileResponses];

export type GetHelperGetGlobalConfigData = {
  body?: never;
  path?: never;
  query?: never;
  url: '/api/v2/helper/getGlobalConfig';
};

export type GetHelperGetGlobalConfigErrors = {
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

export type GetHelperGetGlobalConfigError = GetHelperGetGlobalConfigErrors[keyof GetHelperGetGlobalConfigErrors];

export type GetHelperGetGlobalConfigResponses = {
  /**
   * successful operation
   */
  200: GetGlobalConfigHelperApiResponse;
};

export type GetHelperGetGlobalConfigResponse =
  GetHelperGetGlobalConfigResponses[keyof GetHelperGetGlobalConfigResponses];

export type GetHelperGetNotificationActionsData = {
  body?: never;
  path?: never;
  query?: never;
  url: '/api/v2/helper/getNotificationActions';
};

export type GetHelperGetNotificationActionsErrors = {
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

export type GetHelperGetNotificationActionsError =
  GetHelperGetNotificationActionsErrors[keyof GetHelperGetNotificationActionsErrors];

export type GetHelperGetNotificationActionsResponses = {
  /**
   * successful operation
   */
  200: GetNotificationActionsHelperApiResponse;
};

export type GetHelperGetNotificationActionsResponse =
  GetHelperGetNotificationActionsResponses[keyof GetHelperGetNotificationActionsResponses];

export type GetHelperGetNotificationChannelsData = {
  body?: never;
  path?: never;
  query?: never;
  url: '/api/v2/helper/getNotificationChannels';
};

export type GetHelperGetNotificationChannelsErrors = {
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

export type GetHelperGetNotificationChannelsError =
  GetHelperGetNotificationChannelsErrors[keyof GetHelperGetNotificationChannelsErrors];

export type GetHelperGetNotificationChannelsResponses = {
  /**
   * successful operation
   */
  200: GetNotificationChannelsHelperApiResponse;
};

export type GetHelperGetNotificationChannelsResponse =
  GetHelperGetNotificationChannelsResponses[keyof GetHelperGetNotificationChannelsResponses];

export type GetHelperGetTaskProgressImageData = {
  body?: never;
  path?: never;
  query?: {
    /**
     * The ID of the task wrapper of a supertask (the taskWrapperId of its tasks) to draw the progress of. Give task or supertask, not both; with neither the request is refused.
     */
    supertask?: number;
    /**
     * The ID of the task to draw the progress of. Give task or supertask, not both; with neither the request is refused.
     */
    task?: number;
  };
  url: '/api/v2/helper/getTaskProgressImage';
};

export type GetHelperGetTaskProgressImageErrors = {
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

export type GetHelperGetTaskProgressImageError =
  GetHelperGetTaskProgressImageErrors[keyof GetHelperGetTaskProgressImageErrors];

export type GetHelperGetTaskProgressImageResponses = {
  /**
   * The file
   */
  200: Blob | File;
};

export type GetHelperGetTaskProgressImageResponse =
  GetHelperGetTaskProgressImageResponses[keyof GetHelperGetTaskProgressImageResponses];

export type GetHelperGetUserPermissionData = {
  body?: never;
  path?: never;
  query?: never;
  url: '/api/v2/helper/getUserPermission';
};

export type GetHelperGetUserPermissionErrors = {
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

export type GetHelperGetUserPermissionError = GetHelperGetUserPermissionErrors[keyof GetHelperGetUserPermissionErrors];

export type GetHelperGetUserPermissionResponses = {
  /**
   * successful operation
   */
  200: GetUserPermissionHelperApiResponse;
};

export type GetHelperGetUserPermissionResponse =
  GetHelperGetUserPermissionResponses[keyof GetHelperGetUserPermissionResponses];

export type PostHelperImportCrackedHashesData = {
  /**
   * HashlistId is the Id of the hashlist where you want to import the cracked hashes into.<br />SourceData is the cracked hashes you want to import.<br />Seperator is the seperator that has been used for the salt in the hashes.
   */
  body: ImportCrackedHashesHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/importCrackedHashes';
};

export type PostHelperImportCrackedHashesErrors = {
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

export type PostHelperImportCrackedHashesError =
  PostHelperImportCrackedHashesErrors[keyof PostHelperImportCrackedHashesErrors];

export type PostHelperImportCrackedHashesResponses = {
  /**
   * successful operation
   */
  200: ImportCrackedHashesHelperApiResponse;
};

export type PostHelperImportCrackedHashesResponse =
  PostHelperImportCrackedHashesResponses[keyof PostHelperImportCrackedHashesResponses];

export type GetHelperImportFileData = {
  body?: never;
  path?: never;
  query?: never;
  url: '/api/v2/helper/importFile';
};

export type GetHelperImportFileErrors = {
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

export type GetHelperImportFileError = GetHelperImportFileErrors[keyof GetHelperImportFileErrors];

export type GetHelperImportFileResponses = {
  /**
   * successful operation
   */
  200: ImportFileHelperApiResponse;
};

export type GetHelperImportFileResponse = GetHelperImportFileResponses[keyof GetHelperImportFileResponses];

export type PostHelperImportFileData = {
  /**
   * Import file has no POST parameters
   */
  body?: ImportFileHelperApi;
  headers: {
    /**
     *  The Upload-Metadata header contains one or more comma-separated key-value pairs.
     * Each pair is formatted as `<key> <base64(value)>`, where:
     * - `key` is a string without spaces.
     * - `value` is base64-encoded
     */
    'Upload-Metadata': string;
    /**
     * The total size of the upload in bytes. Must be a positive integer.
     * Required if `Upload-Defer-Length` is not set.
     */
    'Upload-Length'?: number;
    /**
     * Indicates that the upload length is not known at creation time.
     * Value must be `1`. If present, `Upload-Length` must be omitted.
     */
    'Upload-Defer-Length'?: number;
  };
  path?: never;
  query?: never;
  url: '/api/v2/helper/importFile';
};

export type PostHelperImportFileErrors = {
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

export type PostHelperImportFileError = PostHelperImportFileErrors[keyof PostHelperImportFileErrors];

export type PostHelperImportFileResponses = {
  /**
   * successful operation
   */
  200: ImportFileHelperApiResponse;
  /**
   * Upload created
   */
  201: unknown;
};

export type PostHelperImportFileResponse = PostHelperImportFileResponses[keyof PostHelperImportFileResponses];

export type DeleteHelperImportFileByIdData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/helper/importFile/{id}';
};

export type DeleteHelperImportFileByIdErrors = {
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

export type DeleteHelperImportFileByIdError = DeleteHelperImportFileByIdErrors[keyof DeleteHelperImportFileByIdErrors];

export type DeleteHelperImportFileByIdResponses = {
  /**
   * successful operation
   */
  200: ImportFileHelperApiResponse;
};

export type DeleteHelperImportFileByIdResponse =
  DeleteHelperImportFileByIdResponses[keyof DeleteHelperImportFileByIdResponses];

export type HeadHelperImportFileByIdData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/helper/importFile/{id}';
};

export type HeadHelperImportFileByIdErrors = {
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

export type HeadHelperImportFileByIdError = HeadHelperImportFileByIdErrors[keyof HeadHelperImportFileByIdErrors];

export type HeadHelperImportFileByIdResponses = {
  /**
   * successful request
   */
  200: unknown;
};

export type PatchHelperImportFileByIdData = {
  /**
   * The binary data to push to the file
   */
  body: Blob | File;
  headers: {
    /**
     *  The Upload-Offset header's value MUST be equal to the current offset of the resource
     */
    'Upload-Offset': number;
    'Content-Type': 'application/offset+octet-stream';
  };
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/helper/importFile/{id}';
};

export type PatchHelperImportFileByIdErrors = {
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

export type PatchHelperImportFileByIdError = PatchHelperImportFileByIdErrors[keyof PatchHelperImportFileByIdErrors];

export type PatchHelperImportFileByIdResponses = {
  /**
   * successful operation
   */
  200: ImportFileHelperApiResponse;
  /**
   * Chunk accepted
   */
  204: void;
};

export type PatchHelperImportFileByIdResponse =
  PatchHelperImportFileByIdResponses[keyof PatchHelperImportFileByIdResponses];

export type PostHelperMaskSupertaskBuilderData = {
  body: MaskSupertaskBuilderHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/maskSupertaskBuilder';
};

export type PostHelperMaskSupertaskBuilderErrors = {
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

export type PostHelperMaskSupertaskBuilderError =
  PostHelperMaskSupertaskBuilderErrors[keyof PostHelperMaskSupertaskBuilderErrors];

export type PostHelperMaskSupertaskBuilderResponses = {
  /**
   * successful operation
   */
  200: SupertaskSingleResponse;
};

export type PostHelperMaskSupertaskBuilderResponse =
  PostHelperMaskSupertaskBuilderResponses[keyof PostHelperMaskSupertaskBuilderResponses];

export type PostHelperPurgeTaskData = {
  /**
   * taskId is the id of the task that should be purged.
   */
  body: PurgeTaskHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/purgeTask';
};

export type PostHelperPurgeTaskErrors = {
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

export type PostHelperPurgeTaskError = PostHelperPurgeTaskErrors[keyof PostHelperPurgeTaskErrors];

export type PostHelperPurgeTaskResponses = {
  /**
   * successful operation
   */
  200: PurgeTaskHelperApiResponse;
};

export type PostHelperPurgeTaskResponse = PostHelperPurgeTaskResponses[keyof PostHelperPurgeTaskResponses];

export type PostHelperRebuildChunkCacheData = {
  body?: RebuildChunkCacheHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/rebuildChunkCache';
};

export type PostHelperRebuildChunkCacheErrors = {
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

export type PostHelperRebuildChunkCacheError =
  PostHelperRebuildChunkCacheErrors[keyof PostHelperRebuildChunkCacheErrors];

export type PostHelperRebuildChunkCacheResponses = {
  /**
   * successful operation
   */
  200: RebuildChunkCacheHelperApiResponse;
};

export type PostHelperRebuildChunkCacheResponse =
  PostHelperRebuildChunkCacheResponses[keyof PostHelperRebuildChunkCacheResponses];

export type PostHelperRecomputeFileChecksumData = {
  /**
   * FileId is the id of the file whose checksum needs to be recomputed.
   */
  body: RecomputeFileChecksumHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/recomputeFileChecksum';
};

export type PostHelperRecomputeFileChecksumErrors = {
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

export type PostHelperRecomputeFileChecksumError =
  PostHelperRecomputeFileChecksumErrors[keyof PostHelperRecomputeFileChecksumErrors];

export type PostHelperRecomputeFileChecksumResponses = {
  /**
   * successful operation
   */
  200: FileSingleResponse;
};

export type PostHelperRecomputeFileChecksumResponse =
  PostHelperRecomputeFileChecksumResponses[keyof PostHelperRecomputeFileChecksumResponses];

export type PostHelperRecountFileLinesData = {
  /**
   * FileId is the id of the file that needs to be recounted.
   */
  body: RecountFileLinesHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/recountFileLines';
};

export type PostHelperRecountFileLinesErrors = {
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

export type PostHelperRecountFileLinesError = PostHelperRecountFileLinesErrors[keyof PostHelperRecountFileLinesErrors];

export type PostHelperRecountFileLinesResponses = {
  /**
   * successful operation
   */
  200: FileSingleResponse;
};

export type PostHelperRecountFileLinesResponse =
  PostHelperRecountFileLinesResponses[keyof PostHelperRecountFileLinesResponses];

export type PostHelperRescanCrackerBinaryData = {
  /**
   * crackerBinaryId is the id of the cracker binary which should be scanned again.
   */
  body: RescanCrackerBinaryHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/rescanCrackerBinary';
};

export type PostHelperRescanCrackerBinaryErrors = {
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

export type PostHelperRescanCrackerBinaryError =
  PostHelperRescanCrackerBinaryErrors[keyof PostHelperRescanCrackerBinaryErrors];

export type PostHelperRescanCrackerBinaryResponses = {
  /**
   * successful operation
   */
  200: CrackerBinarySingleResponse;
};

export type PostHelperRescanCrackerBinaryResponse =
  PostHelperRescanCrackerBinaryResponses[keyof PostHelperRescanCrackerBinaryResponses];

export type PostHelperRescanGlobalFilesData = {
  body?: RescanGlobalFilesHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/rescanGlobalFiles';
};

export type PostHelperRescanGlobalFilesErrors = {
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

export type PostHelperRescanGlobalFilesError =
  PostHelperRescanGlobalFilesErrors[keyof PostHelperRescanGlobalFilesErrors];

export type PostHelperRescanGlobalFilesResponses = {
  /**
   * successful operation
   */
  200: RescanGlobalFilesHelperApiResponse;
};

export type PostHelperRescanGlobalFilesResponse =
  PostHelperRescanGlobalFilesResponses[keyof PostHelperRescanGlobalFilesResponses];

export type PostHelperResetChunkData = {
  /**
   * chunkId is the id of the chunk which you want to reset.
   */
  body: ResetChunkHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/resetChunk';
};

export type PostHelperResetChunkErrors = {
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

export type PostHelperResetChunkError = PostHelperResetChunkErrors[keyof PostHelperResetChunkErrors];

export type PostHelperResetChunkResponses = {
  /**
   * successful operation
   */
  200: ResetChunkHelperApiResponse;
};

export type PostHelperResetChunkResponse = PostHelperResetChunkResponses[keyof PostHelperResetChunkResponses];

export type PostHelperResetUserPasswordData = {
  body: ResetUserPasswordHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/resetUserPassword';
};

export type PostHelperResetUserPasswordErrors = {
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

export type PostHelperResetUserPasswordError =
  PostHelperResetUserPasswordErrors[keyof PostHelperResetUserPasswordErrors];

export type PostHelperResetUserPasswordResponses = {
  /**
   * successful operation
   */
  200: ResetUserPasswordHelperApiResponse;
};

export type PostHelperResetUserPasswordResponse =
  PostHelperResetUserPasswordResponses[keyof PostHelperResetUserPasswordResponses];

export type PostHelperSearchHashesData = {
  body: SearchHashesHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/searchHashes';
};

export type PostHelperSearchHashesErrors = {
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

export type PostHelperSearchHashesError = PostHelperSearchHashesErrors[keyof PostHelperSearchHashesErrors];

export type PostHelperSearchHashesResponses = {
  /**
   * successful operation
   */
  200: SearchHashesHelperApiResponse;
};

export type PostHelperSearchHashesResponse = PostHelperSearchHashesResponses[keyof PostHelperSearchHashesResponses];

export type PostHelperSetUserPasswordData = {
  /**
   * userId is the id of the user of which you want to change the password.<br />password is the new password that you want to set.
   */
  body: SetUserPasswordHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/setUserPassword';
};

export type PostHelperSetUserPasswordErrors = {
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

export type PostHelperSetUserPasswordError = PostHelperSetUserPasswordErrors[keyof PostHelperSetUserPasswordErrors];

export type PostHelperSetUserPasswordResponses = {
  /**
   * successful operation
   */
  200: SetUserPasswordHelperApiResponse;
};

export type PostHelperSetUserPasswordResponse =
  PostHelperSetUserPasswordResponses[keyof PostHelperSetUserPasswordResponses];

export type PostHelperUnassignAgentData = {
  /**
   * agentId is the id of the agent which you want to unassign.
   */
  body: UnassignAgentHelperApi;
  path?: never;
  query?: never;
  url: '/api/v2/helper/unassignAgent';
};

export type PostHelperUnassignAgentErrors = {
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

export type PostHelperUnassignAgentError = PostHelperUnassignAgentErrors[keyof PostHelperUnassignAgentErrors];

export type PostHelperUnassignAgentResponses = {
  /**
   * successful operation
   */
  200: UnassignAgentHelperApiResponse;
};

export type PostHelperUnassignAgentResponse = PostHelperUnassignAgentResponses[keyof PostHelperUnassignAgentResponses];

export type PostAuthTokenData = {
  body: TokenRequest;
  path?: never;
  query?: never;
  url: '/api/v2/auth/token';
};

export type PostAuthTokenErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
};

export type PostAuthTokenError = PostAuthTokenErrors[keyof PostAuthTokenErrors];

export type PostAuthTokenResponses = {
  /**
   * Success
   */
  201: Token;
};

export type PostAuthTokenResponse = PostAuthTokenResponses[keyof PostAuthTokenResponses];

export type DeleteAuthRefreshData = {
  body?: never;
  path?: never;
  query?: never;
  url: '/api/v2/auth/refresh';
};

export type DeleteAuthRefreshErrors = {
  /**
   * The request origin is not allowed to send credentials
   */
  403: ErrorResponse;
};

export type DeleteAuthRefreshError = DeleteAuthRefreshErrors[keyof DeleteAuthRefreshErrors];

export type DeleteAuthRefreshResponses = {
  /**
   * Success
   */
  204: void;
};

export type DeleteAuthRefreshResponse = DeleteAuthRefreshResponses[keyof DeleteAuthRefreshResponses];

export type PostAuthRefreshData = {
  body?: never;
  path?: never;
  query?: never;
  url: '/api/v2/auth/refresh';
};

export type PostAuthRefreshErrors = {
  /**
   * The refresh token is missing, expired, revoked or already used
   */
  401: ErrorResponse;
  /**
   * The user has been deactivated
   */
  403: ErrorResponse;
};

export type PostAuthRefreshError = PostAuthRefreshErrors[keyof PostAuthRefreshErrors];

export type PostAuthRefreshResponses = {
  /**
   * Success
   */
  201: Token;
};

export type PostAuthRefreshResponse = PostAuthRefreshResponses[keyof PostAuthRefreshResponses];
