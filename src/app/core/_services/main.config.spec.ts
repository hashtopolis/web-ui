import { HELPER_ENDPOINTS, RelationshipType, SERV, ValidationPatterns, service } from '@services/main.config';

describe('service configuration', () => {
  it('defines API resources, helpers and relationships', () => {
    expect(SERV.FILES).toStrictEqual({ URL: '/ui/files', RESOURCE: 'file' });
    expect(SERV.HELPER).toStrictEqual({ URL: '/helper', RESOURCE: 'Helper' });
    expect(HELPER_ENDPOINTS).toContain('importFile');
    expect(new Set(HELPER_ENDPOINTS).size).toBe(HELPER_ENDPOINTS.length);
    expect(RelationshipType.ACCESSGROUPS).toBe('accessGroups');
  });
  it('gives a /ui collection the JSON:API type of its resources', () => {
    const hashtypes = service('/ui/hashtypes', 'hashType');

    expect(hashtypes).toStrictEqual({ URL: '/ui/hashtypes', RESOURCE: 'hashType' });
    expectTypeOf(hashtypes.RESOURCE).toEqualTypeOf<'hashType'>();
  });

  it('gives an endpoint without resources no type', () => {
    const count = service('/ui/agents/count');

    expect(count).toStrictEqual({ URL: '/ui/agents/count' });
  });

  it('rejects URLs and types the spec does not have', () => {
    const configs = [
      // @ts-expect-error the spec has no such URL
      () => service('/ui/hashtypez', 'hashType'),
      // @ts-expect-error a type the spec does not know
      () => service('/ui/hashtypes', 'hashtype'),
      // @ts-expect-error a valid type that belongs to another URL
      () => service('/ui/hashtypes', 'agent'),
      // @ts-expect-error a collection of resources needs its type
      () => service('/ui/hashtypes'),
      // @ts-expect-error an endpoint without resources takes no type
      () => service('/ui/agents/count', 'agent'),
      // @ts-expect-error only /ui URLs can be checked
      () => service('/helper')
    ];

    expect(configs).toHaveLength(6);
  });

  it('accepts HTTP URLs only', () => {
    const pattern = new RegExp(ValidationPatterns.URL);
    expect(pattern.test('https://example.org')).toBe(true);
    expect(pattern.test('ftp://example.org')).toBe(false);
  });
});
