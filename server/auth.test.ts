import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hashPassword,
  parseCookieHeader,
  signSessionToken,
  timingSafeStringEqual,
  verifyPassword,
  verifySessionToken,
} from './auth';

test('hashPassword and verifyPassword use random salt and verify correctly', () => {
  const hash1 = hashPassword('MadrasahUnggul2026!');
  const hash2 = hashPassword('MadrasahUnggul2026!');
  assert.notEqual(hash1, hash2);
  assert.equal(verifyPassword('MadrasahUnggul2026!', hash1), true);
  assert.equal(verifyPassword('MadrasahUnggul2026!', hash2), true);
  assert.equal(verifyPassword('SalahPassword', hash1), false);
});

test('signSessionToken and verifySessionToken reject tampered and expired tokens', () => {
  const secret = 'test-secret-key-32-bytes-minimum';
  const token = signSessionToken('admin_madrasah', secret, 60_000);
  const verified = verifySessionToken(token, secret);
  assert.ok(verified);
  assert.equal(verified?.username, 'admin_madrasah');

  // Tamper payload
  const [payload, sig] = token.split('.');
  const tampered = `${payload}x.${sig}`;
  assert.equal(verifySessionToken(tampered, secret), null);

  // Wrong secret
  assert.equal(verifySessionToken(token, 'wrong-secret'), null);

  // Expired token
  const expired = signSessionToken('admin_madrasah', secret, -1000);
  assert.equal(verifySessionToken(expired, secret), null);
});

test('timingSafeStringEqual and parseCookieHeader behave safely', () => {
  assert.equal(timingSafeStringEqual('abc', 'abc'), true);
  assert.equal(timingSafeStringEqual('abc', 'abd'), false);
  assert.equal(timingSafeStringEqual('abc', 'abcd'), false);

  const parsed = parseCookieHeader('nh_admin_session=tok123%3Dabc; other=hello');
  assert.equal(parsed.nh_admin_session, 'tok123=abc');
  assert.equal(parsed.other, 'hello');
});
