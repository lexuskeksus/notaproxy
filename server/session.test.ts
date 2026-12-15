import { describe, expect, it } from 'vitest';
import { parseCookies, signPayload, verifyToken } from './session.mjs';

describe('server session helpers', () => {
  const secret = 'test-secret-123';

  it('signs and verifies valid session token', () => {
    const token = signPayload({ id: 42, login: 'octocat', exp: Date.now() + 60_000 }, secret);
    const decoded = verifyToken(token, secret);
    expect(decoded?.id).toBe(42);
    expect(decoded?.login).toBe('octocat');
  });

  it('rejects tampered or expired tokens', () => {
    const token = signPayload({ id: 42, exp: Date.now() + 60_000 }, secret);
    expect(verifyToken(`${token}x`, secret)).toBeNull();

    const expired = signPayload({ id: 42, exp: Date.now() - 1000 }, secret);
    expect(verifyToken(expired, secret)).toBeNull();
  });

  it('parses Cookie header', () => {
    const cookies = parseCookies('a=1; notaproxy_session=abc.def; b=hello%20world');
    expect(cookies.notaproxy_session).toBe('abc.def');
    expect(cookies.b).toBe('hello world');
  });
});
