import { AuthUser } from '@models/auth-user.model';

describe('AuthUser token', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2024-01-01T00:00:00Z'));
  });

  afterEach(() => vi.useRealTimers());

  it.each([
    ['2024-01-01T00:00:01Z', 'session-token'],
    ['2024-01-01T00:00:00Z', 'session-token'],
    ['2023-12-31T23:59:59Z', null]
  ])('returns the token according to its expiry at %s', (expires, expected) => {
    const user = new AuthUser('session-token', new Date(expires), 17, 'Ada');

    expect(user.token).toBe(expected);
  });
});
