import type {
  HelperEndpoint,
  HelperFor,
  IncludeOf,
  MethodsOf,
  RelatedOf,
  RelatedTypeOf,
  RelationshipOf,
  ResourceTypeOf,
  UiUrl
} from '@services/api.types';

/**
 * The types are checked when the specs compile; a mismatch fails the test build. The runtime assertion only keeps
 * each test from being empty.
 */
describe('api types', () => {
  it('maps a /ui URL to the JSON:API type of its resources', () => {
    expectTypeOf<ResourceTypeOf<'/ui/hashtypes'>>().toEqualTypeOf<'hashType'>();
    expectTypeOf<ResourceTypeOf<'/ui/notifications'>>().toEqualTypeOf<'notificationSetting'>();
    expectTypeOf<ResourceTypeOf<'/ui/agents/count'>>().toBeNever();
    expectTypeOf<UiUrl<'/ui/hashtypez'>>().toBeNever();
    expectTypeOf<UiUrl<'/helper'>>().toBeNever();
    expect(true).toBe(true);
  });

  it('lists the operations the spec allows on a URL', () => {
    expectTypeOf<MethodsOf<'/ui/chunks'>>().toEqualTypeOf<'getAll' | 'get'>();
    expectTypeOf<MethodsOf<'/ui/agents/count'>>().toEqualTypeOf<'getAll'>();
    expectTypeOf<'create' extends MethodsOf<'/ui/agents'> ? true : false>().toEqualTypeOf<false>();
    expectTypeOf<'create' extends MethodsOf<'/ui/hashtypes'> ? true : false>().toEqualTypeOf<true>();
    expect(true).toBe(true);
  });

  it('lists relationships and related resources', () => {
    expectTypeOf<RelationshipOf<'/ui/supertasks', 'Post'>>().toEqualTypeOf<'pretasks'>();
    expectTypeOf<RelationshipOf<'/ui/hashtypes', 'Get'>>().toEqualTypeOf<'crackerBinaries'>();
    expectTypeOf<
      'userMembers' extends RelationshipOf<'/ui/accessgroups', 'Delete'> ? true : false
    >().toEqualTypeOf<true>();
    expectTypeOf<'hashtypes' extends RelatedOf<'/ui/crackers'> ? true : false>().toEqualTypeOf<true>();
    expectTypeOf<'accessGroups' extends RelatedOf<'/ui/users'> ? true : false>().toEqualTypeOf<true>();
    expect(true).toBe(true);
  });

  it('gives relationship identifiers the type of the related resource', () => {
    expectTypeOf<RelatedTypeOf<'/ui/accessgroups', 'userMembers'>>().toEqualTypeOf<'user'>();
    expectTypeOf<RelatedTypeOf<'/ui/accessgroups', 'agentMembers'>>().toEqualTypeOf<'agent'>();
    expectTypeOf<RelatedTypeOf<'/ui/supertasks', 'pretasks'>>().toEqualTypeOf<'preTask'>();
    expectTypeOf<RelatedTypeOf<'/ui/crackers', 'hashtypes'>>().toEqualTypeOf<'hashType'>();
    expect(true).toBe(true);
  });

  it('lists every helper and the methods each accepts', () => {
    type AllHelpers =
      | 'abortChunk'
      | 'assignAgent'
      | 'bulkSupertaskBuilder'
      | 'changeOwnPassword'
      | 'createSuperHashlist'
      | 'createSupertask'
      | 'currentUser'
      | 'exportCrackedHashes'
      | 'exportLeftHashes'
      | 'exportWordlist'
      | 'getAccessGroups'
      | 'getAgentBinary'
      | 'getBestTasksAgent'
      | 'getCompletedCount'
      | 'getCracksOfTask'
      | 'getCracksPerDay'
      | 'getFile'
      | 'getGlobalConfig'
      | 'getNotificationActions'
      | 'getNotificationChannels'
      | 'getTaskProgressImage'
      | 'getUserPermission'
      | 'importCrackedHashes'
      | 'importFile'
      | 'maskSupertaskBuilder'
      | 'purgeTask'
      | 'rebuildChunkCache'
      | 'recomputeFileChecksum'
      | 'recountFileLines'
      | 'rescanCrackerBinary'
      | 'rescanGlobalFiles'
      | 'resetChunk'
      | 'resetUserPassword'
      | 'searchHashes'
      | 'setUserPassword'
      | 'unassignAgent';

    expectTypeOf<HelperEndpoint>().toEqualTypeOf<AllHelpers>();
    expectTypeOf<HelperFor<'Patch'>>().toEqualTypeOf<'currentUser'>();
    expectTypeOf<'getCracksOfTask' extends HelperFor<'Get'> ? true : false>().toEqualTypeOf<true>();
    expectTypeOf<'abortChunk' extends HelperFor<'Get'> ? true : false>().toEqualTypeOf<false>();
    expectTypeOf<'importFile' extends HelperFor<'Get'> & HelperFor<'Post'> ? true : false>().toEqualTypeOf<true>();
    expect(true).toBe(true);
  });

  it('lists the includes an operation accepts', () => {
    expectTypeOf<IncludeOf<'/ui/hashlists'>>().toEqualTypeOf<
      'accessGroup' | 'hashType' | 'hashes' | 'hashlists' | 'tasks'
    >();
    expectTypeOf<IncludeOf<'/ui/apiTokens', 'get'>>().toEqualTypeOf<'user'>();
    expectTypeOf<IncludeOf<'/ui/hashtypez'>>().toBeNever();
    expect(true).toBe(true);
  });
});
