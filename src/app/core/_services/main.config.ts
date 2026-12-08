/**
 * Services Available
 **/
import type { ResourceTypeOf, UiUrl } from '@services/api.types';

/**
 * An API endpoint the GlobalService reads from
 * @prop URL API endpoint URL below /api/v2
 */
export interface EndpointConfig<U extends string = string> {
  URL: U;
}

/**
 * A collection of JSON:API resources
 * @prop URL      API endpoint URL below /api/v2
 * @prop RESOURCE JSON:API type of the resources, sent with every write request
 */
export interface ServiceConfig<U extends string = string, R extends string = string> extends EndpointConfig<U> {
  RESOURCE: R;
}

type ConfigOf<U extends string> = [ResourceTypeOf<U>] extends [never]
  ? EndpointConfig<U>
  : ServiceConfig<U, ResourceTypeOf<U>>;

/**
 * Config of a /ui endpoint, checked against the generated OpenAPI code: the URL has to exist in the spec, and a
 * collection of resources needs the JSON:API type the spec gives its resources, while an endpoint without resources
 * (such as /ui/agents/count) takes none.
 */
export function service<const U extends string>(
  URL: UiUrl<U>,
  ...resource: [ResourceTypeOf<U>] extends [never] ? [] : [RESOURCE: ResourceTypeOf<U>]
): ConfigOf<U>;
export function service(URL: string, RESOURCE?: string): EndpointConfig | ServiceConfig {
  return RESOURCE === undefined ? { URL } : { URL, RESOURCE };
}

export const HELPER_ENDPOINTS = [
  // GET helpers (ghelper)
  'currentUser',
  'getUserPermission',
  'getBestTasksAgent',
  'getCracksOfTask',
  'getCracksPerDay',
  'getCompletedCount',
  'getAccessGroups',
  'getGlobalConfig',
  'getNotificationActions',
  'getNotificationChannels',
  // POST helpers (chelper)
  'assignAgent',
  'unassignAgent',
  'searchHashes',
  'changeOwnPassword',
  'importFile',
  'importCrackedHashes',
  'exportLeftHashes',
  'exportCrackedHashes',
  'exportWordlist',
  'setUserPassword',
  'createSupertask',
  'createSuperHashlist',
  'maskSupertaskBuilder',
  'bulkSupertaskBuilder',
  'purgeTask',
  'abortChunk',
  'resetChunk',
  'rebuildChunkCache',
  'rescanGlobalFiles',
  'recountFileLines',
  'recomputeFileChecksum',
  'rescanCrackerBinary',
  'resetUserPassword'
] as const;

export type HelperEndpoint = (typeof HELPER_ENDPOINTS)[number];

export class SERV {
  // HELPER
  public static readonly HELPER = { URL: '/helper', RESOURCE: 'Helper' };
  // ACCESS
  public static readonly AUTH = { URL: '/auth', RESOURCE: 'Auth' };
  public static readonly ACCESS_GROUPS = service('/ui/accessgroups', 'accessGroup');
  public static readonly ACCESS_PERMISSIONS_GROUPS = service('/ui/globalpermissiongroups', 'globalPermissionGroup');
  // AGENTS
  public static readonly AGENTS = service('/ui/agents', 'agent');
  public static readonly AGENT_ERRORS = service('/ui/agenterrors', 'agentError');
  public static readonly AGENT_ASSIGN = service('/ui/agentassignments', 'agentAssignment');
  public static readonly AGENTS_COUNT = service('/ui/agents/count');
  public static readonly VOUCHER = service('/ui/vouchers', 'voucher');
  // CONFIGURATION
  public static readonly AGENT_BINARY = service('/ui/agentbinaries', 'agentBinary');
  public static readonly CONFIGS = service('/ui/configs', 'config');
  public static readonly CRACKERS = service('/ui/crackers', 'crackerBinary');
  public static readonly CRACKERS_TYPES = service('/ui/crackertypes', 'crackerBinaryType');
  public static readonly HASHTYPES = service('/ui/hashtypes', 'hashType');
  public static readonly HEALTH_CHECKS = service('/ui/healthchecks', 'healthCheck');
  public static readonly HEALTH_CHECKS_AGENTS = service('/ui/healthcheckagents', 'healthCheckAgent');
  public static readonly LOGS = service('/ui/logentries', 'logEntry');
  public static readonly BACKGROUND_JOBS = service('/ui/backgroundJobs', 'backgroundJob');
  public static readonly PREPROCESSORS = service('/ui/preprocessors', 'preprocessor');
  // FILES
  public static readonly FILES = service('/ui/files', 'file');
  public static readonly GET_FILES = { URL: '/helper/getFile', RESOURCE: 'Files' };
  // HASHLISTS
  public static readonly HASHES = service('/ui/hashes', 'hash');
  public static readonly HASHLISTS = service('/ui/hashlists', 'hashlist');
  public static readonly HASHES_COUNT = service('/ui/hashes/count');
  // TASKS
  public static readonly CHUNKS = service('/ui/chunks', 'chunk');
  public static readonly PRETASKS = service('/ui/pretasks', 'preTask');
  public static readonly SPEEDS = service('/ui/speeds', 'speed');
  public static readonly SUPER_TASKS = service('/ui/supertasks', 'supertask');
  public static readonly SUPER_TASK_PRETASKS = service('/ui/supertaskpretasks', 'supertaskPretask');
  public static readonly TASKS = service('/ui/tasks', 'task');
  public static readonly TASKS_WRAPPER = service('/ui/taskwrappers', 'taskWrapper');
  public static readonly TASKS_WRAPPER_DISPLAYS = service('/ui/taskwrapperdisplays', 'taskWrapperDisplay');
  public static readonly TASKS_WRAPPER_COUNT = service('/ui/taskwrappers/count');
  // USERS
  public static readonly NOTIFICATIONS = service('/ui/notifications', 'notificationSetting');
  public static readonly USERS = service('/ui/users', 'user');
  // API TOKENS
  public static readonly API_TOKENS = service('/ui/apiTokens', 'apiToken');
}

/**
 * Different RelationshipTypes used in API requests
 */
export const RelationshipType = {
  ACCESSGROUP: 'accessGroup',
  ACCESSGROUPS: 'accessGroups',
  AGENT: 'agent',
  AGENTMEMBER: 'agentMembers',
  AGENTSTAT: 'agentStats',
  ASSIGNMENT: 'assignments',
  ASSIGNEDAGENTS: 'assignedAgents',
  CHUNK: 'chunk',
  CHUNKS: 'chunks',
  CONFIGSECTION: 'configSection',
  CRACKERBINARY: 'crackerBinary',
  CRACKERBINARIES: 'crackerBinaries',
  CRACKERBINARYTYPE: 'crackerBinaryType',
  CRACKERVERSION: 'crackerVersions',
  FILES: 'files',
  GLOBALPERMISSIONGROUP: 'globalPermissionGroup',
  HASHES: 'hashes',
  HASHLIST: 'hashlist',
  HASHLISTS: 'hashlists',
  HASHTYPE: 'hashtype',
  HASHTYPES: 'hashtypes',
  HEALTHCHECK: 'healthCheck',
  HEALTHCHECKAGENTS: 'healthCheckAgents',
  PRETASKS: 'pretasks',
  PRETASKFILES: 'pretaskFiles',
  SPEEDS: 'speeds',
  TASK: 'task',
  TASKS: 'tasks',
  USER: 'user',
  USERMEMBERS: 'userMembers'
} as const;
export type RelationshipType = (typeof RelationshipType)[keyof typeof RelationshipType];

/**
 * Validation patterns for form validation
 */
export class ValidationPatterns {
  public static readonly URL = '^https?://.+$';
}
