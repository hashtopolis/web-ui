import { compareVersions, sortByVersion } from '@src/app/shared/utils/version';

describe('compareVersions', () => {
  it('compares numeric parts as numbers', () => {
    expect(compareVersions('6.2.10', '6.2.9')).toBeGreaterThan(0);
    expect(compareVersions('0.0.1', '6.2.6')).toBeLessThan(0);
    expect(compareVersions('10.0.0', '9.9.9')).toBeGreaterThan(0);
  });

  it('treats missing parts as 0', () => {
    expect(compareVersions('7.1', '7.1.0')).toBe(0);
    expect(compareVersions('7', '7.0.1')).toBeLessThan(0);
  });

  it('ignores a leading v and build metadata', () => {
    expect(compareVersions('v6.2.6', '6.2.6')).toBe(0);
    expect(compareVersions('6.2.6+build.5', '6.2.6')).toBe(0);
  });

  it('ranks a pre-release below its release', () => {
    expect(compareVersions('7.0.0-rc1', '7.0.0')).toBeLessThan(0);
    expect(compareVersions('7.0.0', '7.0.0-rc1')).toBeGreaterThan(0);
    expect(compareVersions('7.0.0-rc1', '6.2.6')).toBeGreaterThan(0);
  });

  it('orders pre-releases by their parts', () => {
    expect(compareVersions('7.0.0-alpha', '7.0.0-beta')).toBeLessThan(0);
    expect(compareVersions('7.0.0-rc.2', '7.0.0-rc.10')).toBeLessThan(0);
    expect(compareVersions('7.0.0-alpha', '7.0.0-alpha.1')).toBeLessThan(0);
    expect(compareVersions('7.0.0-1', '7.0.0-alpha')).toBeLessThan(0);
  });

  it('orders non-numeric versions as text', () => {
    expect(compareVersions('beta', 'alpha')).toBeGreaterThan(0);
    expect(compareVersions('1.0', 'nightly')).toBeLessThan(0);
  });
});

describe('sortByVersion', () => {
  it('sorts by version, lowest first, regardless of the id', () => {
    const items = [
      { id: 1, version: '6.2.6' },
      { id: 2, version: '7.1.2' },
      { id: 3, version: '0.0.1' },
      { id: 4, version: '6.2.10' }
    ];

    expect(sortByVersion(items).map((item) => item.id)).toStrictEqual([3, 1, 4, 2]);
  });

  it('keeps equal versions in id order, so the newest entry is last', () => {
    const items = [
      { id: 7, version: '6.2.6' },
      { id: 3, version: 'v6.2.6' }
    ];

    expect(sortByVersion(items).map((item) => item.id)).toStrictEqual([3, 7]);
  });

  it('does not change the input', () => {
    const items = [
      { id: 1, version: '7.0.0' },
      { id: 2, version: '6.0.0' }
    ];

    sortByVersion(items);

    expect(items.map((item) => item.id)).toStrictEqual([1, 2]);
  });
});
