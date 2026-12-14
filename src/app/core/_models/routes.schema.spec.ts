import { zIdRouteParams, zOptionalIdRouteParams, zRouteId } from '@models/routes.schema';

describe('zRouteId', () => {
  it('accepts 0, since hashtype ids are hashcat modes and MD5 is mode 0', () => {
    expect(zRouteId.parse('0')).toBe(0);
  });

  it('accepts positive integers', () => {
    expect(zRouteId.parse('42')).toBe(42);
  });

  it.each(['-1', '1.5', 'abc'])('rejects %s', (value) => {
    expect(zRouteId.safeParse(value).success).toBe(false);
  });
});

describe('zIdRouteParams', () => {
  it('parses the id route parameter', () => {
    expect(zIdRouteParams.parse({ id: '0' })).toStrictEqual({ id: 0 });
  });
});

describe('zOptionalIdRouteParams', () => {
  it('allows the id route parameter to be missing', () => {
    expect(zOptionalIdRouteParams.parse({})).toStrictEqual({});
  });
});
