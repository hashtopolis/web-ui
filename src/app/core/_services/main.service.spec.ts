import { firstValueFrom } from 'rxjs';
import type { MockedObject } from 'vitest';

import { HttpHeaders, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AuthService } from '@services/access/auth.service';
import { SERV, ServiceConfig } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { RequestParamBuilder } from '@services/params/builder-implementation.service';
import { ConfigService } from '@services/shared/config.service';

describe('GlobalService downloads', () => {
  let service: GlobalService;
  let httpMock: HttpTestingController;
  let anchor: MockedObject<HTMLAnchorElement>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        GlobalService,
        { provide: AuthService, useValue: { userId: 1 } },
        { provide: ConfigService, useValue: { getEndpoint: () => 'http://localhost:8080/api/v2' } },
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(GlobalService);
    httpMock = TestBed.inject(HttpTestingController);

    anchor = {
      click: vi.fn().mockName('a.click')
    } as MockedObject<HTMLAnchorElement>;
    vi.spyOn(document, 'createElement').mockReturnValue(anchor as HTMLAnchorElement);
    vi.spyOn(window.URL, 'createObjectURL').mockReturnValue('blob:mock');
    vi.spyOn(window.URL, 'revokeObjectURL').mockReturnValue(undefined);
  });

  afterEach(() => httpMock.verify());

  it('downloadFromUrl fetches a blob and saves it under the given filename', () => {
    let done = false;
    service
      .downloadFromUrl('http://localhost:8080/api/download.php/crackerBinary/7', 'hashcat-7.1.2.7z')
      .subscribe(() => (done = true));

    const req = httpMock.expectOne('http://localhost:8080/api/download.php/crackerBinary/7');
    expect(req.request.method).toBe('GET');
    expect(req.request.responseType).toBe('blob');
    req.flush(new Blob(['7z']));

    expect(anchor.download).toBe('hashcat-7.1.2.7z');
    expect(anchor.href).toBe('blob:mock');
    expect(anchor.click).toHaveBeenCalled();
    expect(window.URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock');
    expect(done).toBe(true);
  });

  it('downloadFromUrl bypasses the http cache so archives are not kept in memory', () => {
    service.downloadFromUrl('http://x/archive', 'f').subscribe();
    const req = httpMock.expectOne('http://x/archive');
    expect(req.request.headers.get('X-Cache-Skip')).toBe('true');
    req.flush(new Blob(['']));
  });

  it('downloadFromUrl forwards custom headers', () => {
    service.downloadFromUrl('http://x/file', 'f', new HttpHeaders({ 'X-Test': '1' })).subscribe();
    const req = httpMock.expectOne('http://x/file');
    expect(req.request.headers.get('X-Test')).toBe('1');
    expect(req.request.headers.get('X-Cache-Skip')).toBe('true');
    req.flush(new Blob(['']));
  });

  it('downloadFromUrl errors and does not save when the request fails', () => {
    let status = 0;
    service.downloadFromUrl('http://x/missing', 'f').subscribe({ error: (e) => (status = e.status) });
    httpMock.expectOne('http://x/missing').flush(new Blob(['Not found']), { status: 404, statusText: 'Not Found' });
    expect(status).toBe(404);
    expect(anchor.click).not.toHaveBeenCalled();
  });

  it('getFile still downloads via the helper endpoint', () => {
    service.getFile(SERV.GET_FILES, 5, 'rockyou.txt');
    const req = httpMock.expectOne('http://localhost:8080/api/v2/helper/getFile?file=5');
    req.flush(new Blob(['data']));
    expect(anchor.download).toBe('rockyou.txt');
  });
});

describe('GlobalService relationships', () => {
  let service: GlobalService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        GlobalService,
        { provide: AuthService, useValue: { userId: 1 } },
        { provide: ConfigService, useValue: { getEndpoint: () => 'http://localhost:8080/api/v2' } },
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(GlobalService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('forwards pagination, includes, sorting, and headers', async () => {
    const result = firstValueFrom(
      service.getAll(
        SERV.AGENTS,
        { page: { size: 25, after: 50 }, include: ['user'], sort: ['-id'] },
        { headers: new HttpHeaders({ 'X-Test': '1' }) }
      )
    );
    const req = httpMock.expectOne((request) => request.url === 'http://localhost:8080/api/v2/ui/agents');
    expect(req.request.params.get('page[size]')).toBe('25');
    expect(req.request.params.get('page[after]')).toBe('50');
    expect(req.request.params.get('include')).toBe('user');
    expect(req.request.params.get('sort')).toBe('-id');
    expect(req.request.headers.get('X-Test')).toBe('1');
    req.flush({ data: [] });
    await expect(result).resolves.toStrictEqual({ data: [] });
  });

  it('propagates collection request failures', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const result = firstValueFrom(service.getAll(SERV.AGENTS));
    httpMock
      .expectOne((request) => request.url.endsWith('/ui/agents'))
      .flush({}, { status: 503, statusText: 'Unavailable' });
    await expect(result).rejects.toMatchObject({ status: 503 });
  });

  it('sends each selected agent in bulk update and delete requests', async () => {
    const agents = [{ id: 2 }, { id: 5 }];
    const updateResult = firstValueFrom(service.bulkUpdate(SERV.AGENTS, agents, { isActive: false }));
    const update = httpMock.expectOne('http://localhost:8080/api/v2/ui/agents');
    expect(update.request.method).toBe('PATCH');
    expect(update.request.body).toStrictEqual({
      data: agents.map(({ id }) => ({
        id,
        type: SERV.AGENTS.RESOURCE,
        attributes: { isActive: false }
      }))
    });
    update.flush({});
    await expect(updateResult).resolves.toStrictEqual({});

    const deleteResult = firstValueFrom(service.bulkDelete(SERV.AGENTS, agents));
    const deletion = httpMock.expectOne('http://localhost:8080/api/v2/ui/agents');
    expect(deletion.request.method).toBe('DELETE');
    expect(deletion.request.body).toStrictEqual({ data: agents.map(({ id }) => ({ id, type: SERV.AGENTS.RESOURCE })) });
    deletion.flush({});
    await expect(deleteResult).resolves.toStrictEqual({});
  });

  it('serializes agent assignment IDs and resource types for unassignment and benchmark updates', async () => {
    const deleted = firstValueFrom(service.bulkDelete(SERV.AGENT_ASSIGN, [{ id: 37 }, { id: 42 }]));
    const deletion = httpMock.expectOne({ method: 'DELETE', url: 'http://localhost:8080/api/v2/ui/agentassignments' });
    expect(deletion.request.body).toStrictEqual({
      data: [
        { id: 37, type: SERV.AGENT_ASSIGN.RESOURCE },
        { id: 42, type: SERV.AGENT_ASSIGN.RESOURCE }
      ]
    });
    deletion.flush({});
    await expect(deleted).resolves.toStrictEqual({});

    const updated = firstValueFrom(service.update(SERV.AGENT_ASSIGN, 37, { benchmark: 'new' }));
    const update = httpMock.expectOne({ method: 'PATCH', url: 'http://localhost:8080/api/v2/ui/agentassignments/37' });
    expect(update.request.body).toMatchObject({
      data: { id: 37, type: SERV.AGENT_ASSIGN.RESOURCE, attributes: { benchmark: 'new' } }
    });
    update.flush({});
    await expect(updated).resolves.toStrictEqual({});
  });

  it('sends relationship identifiers in a delete request', async () => {
    const body = { data: [{ type: 'hashType' as const, id: 0 }] };
    const result = firstValueFrom(service.deleteRelationships(SERV.CRACKERS, 12, 'hashtypes', body));
    const req = httpMock.expectOne('http://localhost:8080/api/v2/ui/crackers/12/relationships/hashtypes');
    expect(req.request.method).toBe('DELETE');
    expect(req.request.body).toStrictEqual(body);
    req.flush({});
    await expect(result).resolves.toStrictEqual({});
  });

  it('sends filters, aggregate fields, includes and sorting with a single-item request', async () => {
    const result = firstValueFrom(
      service.get(
        SERV.AGENTS,
        12,
        {
          filter: [{ field: 'name', parent: 'user', operator: 'icontains', value: 'alice' }],
          include: ['user', 'tasks'],
          aggregate: [{ field: 'task', values: ['searched', 'dispatched'] }],
          sort: ['-id'],
          include_total: true
        },
        { headers: new HttpHeaders({ 'X-Test': 'yes' }) }
      )
    );
    const req = httpMock.expectOne((request) => request.url === 'http://localhost:8080/api/v2/ui/agents/12');
    expect(req.request.params.get('filter[user.name__icontains]')).toBe('alice');
    expect(req.request.params.get('include')).toBe('user,tasks');
    expect(req.request.params.get('aggregate[task]')).toBe('searched,dispatched');
    expect(req.request.params.get('sort')).toBe('-id');
    expect(req.request.params.get('include_total')).toBe('true');
    expect(req.request.headers.get('X-Test')).toBe('yes');
    req.flush({ data: { id: 12 } });
    await expect(result).resolves.toStrictEqual({ data: { id: 12 } });
  });

  it('propagates bulk and relationship failures to the caller', async () => {
    const update = firstValueFrom(service.bulkUpdate(SERV.AGENTS, [{ id: 2 }], { isActive: true }));
    httpMock.expectOne('http://localhost:8080/api/v2/ui/agents').flush({}, { status: 403, statusText: 'Forbidden' });
    await expect(update).rejects.toMatchObject({ status: 403 });
    const relationship = firstValueFrom(service.deleteRelationships(SERV.CRACKERS, 12, 'hashtypes', { data: [] }));
    httpMock
      .expectOne('http://localhost:8080/api/v2/ui/crackers/12/relationships/hashtypes')
      .flush({}, { status: 500, statusText: 'Error' });
    await expect(relationship).rejects.toMatchObject({ status: 500 });
  });

  it('fetches related resources rather than relationship identifiers', async () => {
    const result = firstValueFrom(service.getRelationships(SERV.CRACKERS, 12, 'hashtypes'));
    const req = httpMock.expectOne('http://localhost:8080/api/v2/ui/crackers/12/hashtypes');
    expect(req.request.method).toBe('GET');
    req.flush({ data: [{ id: 1 }] });
    await expect(result).resolves.toStrictEqual({ data: [{ id: 1 }] });
  });

  it('encodes helper GET parameters and forwards helper POST payload and headers', async () => {
    const get = firstValueFrom(service.ghelper(SERV.HELPER, 'getTaskProgressImage', { task: 3, supertask: 4 }));
    const getRequest = httpMock.expectOne((request) => request.url.endsWith('/helper/getTaskProgressImage'));
    expect(getRequest.request.params.get('task')).toBe('3');
    expect(getRequest.request.params.get('supertask')).toBe('4');
    getRequest.flush({ data: [] });
    await expect(get).resolves.toStrictEqual({ data: [] });
    const post = firstValueFrom(
      service.chelper(SERV.HELPER, 'abortChunk', { chunkId: 7 }, 'POST', {
        headers: new HttpHeaders({ 'X-Test': 'yes' })
      })
    );
    const postRequest = httpMock.expectOne('http://localhost:8080/api/v2/helper/abortChunk');
    expect(postRequest.request.method).toBe('POST');
    expect(postRequest.request.body).toStrictEqual({ chunkId: 7 });
    expect(postRequest.request.headers.get('X-Test')).toBe('yes');
    postRequest.flush({ data: [] });
    await expect(post).resolves.toStrictEqual({ data: [] });
  });

  it('creates, updates, archives and deletes individual tasks', async () => {
    const task = {
      taskName: 'Worker',
      hashlistId: 1,
      files: [],
      attackCmd: '#HL# -a 3 ?d',
      chunkTime: 600,
      statusTimer: 5,
      priority: 0,
      maxAgents: 0,
      isSmall: false,
      isCpuTask: false,
      useNewBench: true,
      skipKeyspace: 0,
      crackerBinaryId: 1,
      notes: '',
      staticChunks: 0,
      chunkSize: 0,
      forcePipe: false,
      preprocessorId: 0,
      preprocessorCommand: ''
    };
    const created = firstValueFrom(service.create(SERV.TASKS, task));
    const create = httpMock.expectOne('http://localhost:8080/api/v2/ui/tasks');
    expect(create.request.method).toBe('POST');
    expect(create.request.body).toMatchObject({
      data: { type: SERV.TASKS.RESOURCE, attributes: { taskName: 'Worker' } }
    });
    create.flush({ data: [] });
    await expect(created).resolves.toStrictEqual({ data: [] });
    const updated = firstValueFrom(service.update(SERV.TASKS, 3, { priority: 5 }));
    const update = httpMock.expectOne('http://localhost:8080/api/v2/ui/tasks/3');
    expect(update.request.method).toBe('PATCH');
    expect(update.request.body).toMatchObject({
      data: { type: SERV.TASKS.RESOURCE, id: 3, attributes: { priority: 5 } }
    });
    update.flush({});
    await expect(updated).resolves.toStrictEqual({});
    const archived = firstValueFrom(service.archive(SERV.TASKS, 3));
    const archive = httpMock.expectOne('http://localhost:8080/api/v2/ui/tasks/3');
    expect(archive.request.body).toStrictEqual({ isArchived: true });
    archive.flush({});
    await expect(archived).resolves.toStrictEqual({});
    const deleted = firstValueFrom(service.delete(SERV.TASKS, 3));
    const deletion = httpMock.expectOne('http://localhost:8080/api/v2/ui/tasks/3');
    expect(deletion.request.method).toBe('DELETE');
    deletion.flush({});
    await expect(deleted).resolves.toStrictEqual({});
  });

  it('sends helper GET query and serialized helper PATCH', async () => {
    const get = firstValueFrom(
      // a null the types do not allow, as an untyped caller could send it, is left out of the query
      service.chelper(SERV.HELPER, 'getTaskProgressImage', { task: 3, supertask: null as unknown as number }, 'GET', {
        headers: new HttpHeaders({ 'X-Test': 'yes' })
      })
    );
    const getRequest = httpMock.expectOne(
      (request) => request.url === 'http://localhost:8080/api/v2/helper/getTaskProgressImage'
    );
    expect(getRequest.request.params.get('task')).toBe('3');
    expect(getRequest.request.params.has('supertask')).toBe(false);
    expect(getRequest.request.headers.get('X-Test')).toBe('yes');
    getRequest.flush({ data: [] });
    await expect(get).resolves.toStrictEqual({ data: [] });
    const patch = firstValueFrom(service.uhelper(SERV.HELPER, 3, 'currentUser', { sessionLifetime: 7200 }));
    const patchRequest = httpMock.expectOne('http://localhost:8080/api/v2/helper/currentUser');
    expect(patchRequest.request.method).toBe('PATCH');
    expect(patchRequest.request.body).toMatchObject({
      data: { type: SERV.HELPER.RESOURCE, id: 3, attributes: { sessionLifetime: 7200 } }
    });
    patchRequest.flush({});
    await expect(patch).resolves.toStrictEqual({});
  });

  it('getRelationshipLink requests the ids of a to-many relationship', () => {
    service.getRelationshipLink(SERV.CRACKERS, 12, 'hashtypes').subscribe();
    const req = httpMock.expectOne('http://localhost:8080/api/v2/ui/crackers/12/relationships/hashtypes');
    expect(req.request.method).toBe('GET');
    req.flush({ data: [] });
  });

  it('getRelationshipLink forwards headers', () => {
    service
      .getRelationshipLink(SERV.HASHTYPES, 0, 'crackerBinaries', { headers: new HttpHeaders({ 'X-Test': '1' }) })
      .subscribe();
    const req = httpMock.expectOne('http://localhost:8080/api/v2/ui/hashtypes/0/relationships/crackerBinaries');
    expect(req.request.headers.get('X-Test')).toBe('1');
    req.flush({ data: [] });
  });

  it('postRelationships forwards headers', () => {
    service
      .postRelationships(
        SERV.CRACKERS,
        12,
        'hashtypes',
        { data: [{ type: 'hashType', id: 0 }] },
        { headers: new HttpHeaders({ 'X-Test': '1' }) }
      )
      .subscribe();
    const req = httpMock.expectOne('http://localhost:8080/api/v2/ui/crackers/12/relationships/hashtypes');
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('X-Test')).toBe('1');
    expect(req.request.body).toStrictEqual({ data: [{ type: 'hashType', id: 0 }] });
    req.flush({});
  });

  it('postRelationships sends no extra headers without options', () => {
    service.postRelationships(SERV.CRACKERS, 12, 'hashtypes', { data: [] }).subscribe();
    const req = httpMock.expectOne('http://localhost:8080/api/v2/ui/crackers/12/relationships/hashtypes');
    expect(req.request.headers.keys()).toStrictEqual([]);
    req.flush({});
  });
});

describe('GlobalService operation types', () => {
  it('accepts only the operations the spec allows on a literal /ui URL', () => {
    const calls = (gs: GlobalService, config: ServiceConfig) => [
      () => gs.create(SERV.HASHTYPES, { hashTypeId: 1, description: 'MD5', isSalted: false, isSlowHash: false }),
      () => gs.getAll(SERV.AGENTS_COUNT),
      () => gs.update(config, 1, {}),
      () => gs.postRelationships(SERV.ACCESS_GROUPS, 1, 'userMembers', { data: [{ type: 'user', id: 1 }] }),
      // @ts-expect-error the spec has no POST on /ui/agents
      () => gs.create(SERV.AGENTS, {}),
      // @ts-expect-error chunks are read-only
      () => gs.update(SERV.CHUNKS, 1, {}),
      // @ts-expect-error a count endpoint has no single resources
      () => gs.get(SERV.AGENTS_COUNT, 1),
      // @ts-expect-error supertasks have no hashtypes relationship
      () => gs.postRelationships(SERV.SUPER_TASKS, 1, 'hashtypes', { data: [] }),
      // @ts-expect-error relationship identifiers carry the type of the related resource
      () => gs.postRelationships(SERV.ACCESS_GROUPS, 1, 'userMembers', { data: [{ type: 'userMembers', id: 1 }] }),
      () => gs.ghelper(SERV.HELPER, 'getCracksOfTask'),
      () => gs.chelper(SERV.HELPER, 'abortChunk', { chunkId: 1 }),
      () => gs.chelper(SERV.HELPER, 'getFile', { file: 1 }, 'GET'),
      () => gs.uhelper(SERV.HELPER, 1, 'currentUser', {}),
      // @ts-expect-error abortChunk only accepts POST
      () => gs.ghelper(SERV.HELPER, 'abortChunk'),
      // @ts-expect-error getFile only accepts GET, and chelper posts by default
      () => gs.chelper(SERV.HELPER, 'getFile', {}),
      // @ts-expect-error a /ui collection is not a helper
      () => gs.ghelper(SERV.HELPER, 'hashtypes'),
      () => gs.get(SERV.API_TOKENS, 1, new RequestParamBuilder().addInclude('user').create()),
      () => gs.getAll(SERV.HASHLISTS, { include: ['hashType', 'tasks'] }),
      () => gs.getAll(config, { include: ['anything'] }),
      // @ts-expect-error api tokens have a user, not users
      () => gs.get(SERV.API_TOKENS, 1, new RequestParamBuilder().addInclude('users').create()),
      // @ts-expect-error one comma-joined string is not an include name
      () => gs.get(SERV.HASHLISTS, 1, { include: ['tasks,hashlists'] })
    ];

    expect(calls).toBeTypeOf('function');
  });

  it('checks request bodies and helper queries against the spec', () => {
    const calls = (gs: GlobalService) => [
      () => gs.update(SERV.TASKS, 1, { priority: 5 }),
      () => gs.bulkUpdate(SERV.AGENTS, [{ id: 1 }], { isActive: true }),
      () =>
        gs.chelper(SERV.HELPER, 'importCrackedHashes', {
          hashlistId: 1,
          sourceType: 'paste',
          sourceData: '',
          separator: ':'
        }),
      () => gs.uhelper(SERV.HELPER, 1, 'currentUser', { email: 'admin@example.org' }),
      // @ts-expect-error hashTypeId is a number
      () => gs.create(SERV.HASHTYPES, { hashTypeId: '1', description: 'MD5', isSalted: false, isSlowHash: false }),
      // @ts-expect-error a create has to send every required attribute
      () => gs.create(SERV.HASHTYPES, { hashTypeId: 1 }),
      // @ts-expect-error tasks have no such attribute
      () => gs.update(SERV.TASKS, 1, { unknownAttribute: 1 }),
      // @ts-expect-error the chunk time cannot be null
      () => gs.update(SERV.TASKS, 1, { chunkTime: null }),
      () =>
        gs.chelper(SERV.HELPER, 'importCrackedHashes', {
          hashlistId: 1,
          // @ts-expect-error the source type is one of the spec's choices
          sourceType: 'upload',
          sourceData: '',
          separator: ':'
        }),
      // @ts-expect-error abortChunk needs a chunkId
      () => gs.chelper(SERV.HELPER, 'abortChunk', {}),
      // @ts-expect-error getCracksOfTask takes a task, not a hashlist
      () => gs.ghelper(SERV.HELPER, 'getCracksOfTask', { hashlist: 1 })
    ];

    expect(calls).toBeTypeOf('function');
  });
});
