/**
 * Version string ordering, e.g. for cracker binary versions such as `6.2.6`, `v7.1.2` or `7.0.0-rc1`.
 *
 * Follows semantic versioning where the string allows it: the numeric parts are compared as numbers (`10` > `9`),
 * missing parts count as 0 (`7.1` == `7.1.0`), a pre-release is lower than its release (`7.0.0-rc1` < `7.0.0`) and
 * build metadata after `+` is ignored. Parts that are not numbers are compared as text, so any version string
 * gets a stable order.
 */

interface ParsedVersion {
  core: string[];
  preRelease: string[];
}

const NUMERIC_PART = /^\d+$/;

function parseVersion(version: string): ParsedVersion {
  const withoutBuild = version.trim().replace(/^v/i, '').split('+', 1)[0] ?? '';
  const dashIndex = withoutBuild.indexOf('-');
  const core = dashIndex === -1 ? withoutBuild : withoutBuild.slice(0, dashIndex);
  const preRelease = dashIndex === -1 ? '' : withoutBuild.slice(dashIndex + 1);
  return {
    core: core === '' ? [] : core.split('.'),
    preRelease: preRelease === '' ? [] : preRelease.split('.')
  };
}

/** Numeric parts compare as numbers and sort before text parts, text parts compare naturally */
function compareParts(a: string, b: string): number {
  const isANumeric = NUMERIC_PART.test(a);
  const isBNumeric = NUMERIC_PART.test(b);
  if (isANumeric && isBNumeric) {
    return Math.sign(Number(a) - Number(b));
  }
  if (isANumeric !== isBNumeric) {
    return isANumeric ? -1 : 1;
  }
  return Math.sign(a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
}

/**
 * Compare two version strings.
 * @returns a negative number if `a` is lower than `b`, a positive number if it is higher, 0 if they are equal
 */
export function compareVersions(a: string, b: string): number {
  const versionA = parseVersion(a);
  const versionB = parseVersion(b);

  const coreLength = Math.max(versionA.core.length, versionB.core.length);
  for (let i = 0; i < coreLength; i++) {
    const result = compareParts(versionA.core[i] ?? '0', versionB.core[i] ?? '0');
    if (result !== 0) return result;
  }

  // a release is higher than any of its pre-releases
  if (versionA.preRelease.length === 0 || versionB.preRelease.length === 0) {
    return Math.sign(versionB.preRelease.length - versionA.preRelease.length);
  }

  const preReleaseLength = Math.max(versionA.preRelease.length, versionB.preRelease.length);
  for (let i = 0; i < preReleaseLength; i++) {
    const partA = versionA.preRelease[i];
    const partB = versionB.preRelease[i];
    // the pre-release with fewer parts is lower when all shared parts are equal
    if (partA === undefined) return -1;
    if (partB === undefined) return 1;
    const result = compareParts(partA, partB);
    if (result !== 0) return result;
  }
  return 0;
}

/**
 * Sort items by their version, lowest first, so the highest version is the last item. Equal versions keep the order
 * of their ids, so the newest entry of a version wins. Returns a new array.
 */
export function sortByVersion<T extends { id: number; version: string }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => compareVersions(a.version, b.version) || a.id - b.id);
}
