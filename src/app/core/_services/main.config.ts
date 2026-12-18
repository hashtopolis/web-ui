/**
 * Services Available
 **/

/**
 * Interface definition for available API services
 * @prop URL      API endpoint URL
 * @prop RESOURCE Resource type according to json:api standard
 */
export interface ServiceConfig {
  URL: string;
  RESOURCE: string;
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
  public static readonly ACCESS_GROUPS = { URL: '/ui/accessgroups', RESOURCE: 'accessGroup' };
  public static readonly ACCESS_PERMISSIONS_GROUPS = {
    URL: '/ui/globalpermissiongroups',
    RESOURCE: 'globalPermissionGroup'
  };
  // AGENTS
  public static readonly AGENTS = { URL: '/ui/agents', RESOURCE: 'agent' };
  public static readonly AGENT_ERRORS = { URL: '/ui/agenterrors', RESOURCE: 'agentError' };
  public static readonly AGENT_ASSIGN = { URL: '/ui/agentassignments', RESOURCE: 'agentAssignment' };
  public static readonly AGENTS_COUNT = { URL: '/ui/agents/count', RESOURCE: 'AgentsCount' };
  public static readonly VOUCHER = { URL: '/ui/vouchers', RESOURCE: 'voucher' };
  // CONFIGURATION
  public static readonly AGENT_BINARY = { URL: '/ui/agentbinaries', RESOURCE: 'agentBinary' };
  public static readonly CONFIGS = { URL: '/ui/configs', RESOURCE: 'config' };
  public static readonly CRACKERS = { URL: '/ui/crackers', RESOURCE: 'crackerBinary' };
  public static readonly CRACKERS_TYPES = { URL: '/ui/crackertypes', RESOURCE: 'crackerBinaryType' };
  public static readonly HASHTYPES = { URL: '/ui/hashtypes', RESOURCE: 'hashType' };
  public static readonly HEALTH_CHECKS = { URL: '/ui/healthchecks', RESOURCE: 'healthCheck' };
  public static readonly HEALTH_CHECKS_AGENTS = { URL: '/ui/healthcheckagents', RESOURCE: 'healthCheckAgent' };
  public static readonly LOGS = { URL: '/ui/logentries', RESOURCE: 'logEntry' };
  public static readonly BACKGROUND_JOBS = { URL: '/ui/backgroundJobs', RESOURCE: 'backgroundJob' };
  public static readonly PREPROCESSORS = { URL: '/ui/preprocessors', RESOURCE: 'preprocessor' };
  // FILES
  public static readonly FILES = { URL: '/ui/files', RESOURCE: 'file' };
  public static readonly GET_FILES = { URL: '/helper/getFile', RESOURCE: 'Files' };
  // HASHLISTS
  public static readonly HASHES = { URL: '/ui/hashes', RESOURCE: 'hash' };
  public static readonly HASHLISTS = { URL: '/ui/hashlists', RESOURCE: 'hashlist' };
  public static readonly HASHES_COUNT = { URL: '/ui/hashes/count', RESOURCE: 'HashesCount' };
  // TASKS
  public static readonly CHUNKS = { URL: '/ui/chunks', RESOURCE: 'chunk' };
  public static readonly PRETASKS = { URL: '/ui/pretasks', RESOURCE: 'preTask' };
  public static readonly SPEEDS = { URL: '/ui/speeds', RESOURCE: 'speed' };
  public static readonly SUPER_TASKS = { URL: '/ui/supertasks', RESOURCE: 'supertask' };
  public static readonly SUPER_TASK_PRETASKS = { URL: '/ui/supertaskpretasks', RESOURCE: 'supertaskPretask' };
  public static readonly TASKS = { URL: '/ui/tasks', RESOURCE: 'task' };
  public static readonly TASKS_WRAPPER = { URL: '/ui/taskwrappers', RESOURCE: 'taskWrapper' };
  public static readonly TASKS_WRAPPER_DISPLAYS = { URL: '/ui/taskwrapperdisplays', RESOURCE: 'taskWrapperDisplay' };
  public static readonly TASKS_WRAPPER_COUNT = { URL: '/ui/taskwrappers/count', RESOURCE: 'TaskWrappersCount' };
  // USERS
  public static readonly NOTIFICATIONS = { URL: '/ui/notifications', RESOURCE: 'notificationSetting' };
  public static readonly USERS = { URL: '/ui/users', RESOURCE: 'user' };
  // API TOKENS
  public static readonly API_TOKENS = { URL: '/ui/apiTokens', RESOURCE: 'apiToken' };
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
