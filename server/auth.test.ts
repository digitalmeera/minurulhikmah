import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hashPassword,
  isPlaceholderSecret,
  parseCookieHeader,
  resolveAuthStatusState,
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
  const token = signSessionToken('admin_madrasah', secret, 60_000, 'gas_tok_123');
  const verified = verifySessionToken(token, secret);
  assert.ok(verified);
  assert.equal(verified?.username, 'admin_madrasah');
  assert.equal(verified?.gasToken, 'gas_tok_123');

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

test('resolveAuthStatusState prioritizes env, then Spreadsheet AdminAuth, then local fallback', () => {
  // 1. Env admin overrides everything
  assert.deepEqual(
    resolveAuthStatusState({
      hasEnvAdmin: true,
      hasLocalAdmin: false,
      mode: 'spreadsheet',
      gasReachable: true,
      gasNeedsSetup: true,
    }),
    { needsSetup: false, authSource: 'env' }
  );

  // 2. Spreadsheet reachable & empty AdminAuth MUST prompt setup even if stale local file exists
  assert.deepEqual(
    resolveAuthStatusState({
      hasEnvAdmin: false,
      hasLocalAdmin: true,
      mode: 'spreadsheet',
      gasReachable: true,
      gasNeedsSetup: true,
    }),
    { needsSetup: true, authSource: 'spreadsheet' }
  );

  // 3. Spreadsheet reachable & AdminAuth already populated allows login without local file
  assert.deepEqual(
    resolveAuthStatusState({
      hasEnvAdmin: false,
      hasLocalAdmin: false,
      mode: 'spreadsheet',
      gasReachable: true,
      gasNeedsSetup: false,
    }),
    { needsSetup: false, authSource: 'spreadsheet' }
  );

  // 4. Spreadsheet unreachable falls back cleanly to local check
  assert.deepEqual(
    resolveAuthStatusState({
      hasEnvAdmin: false,
      hasLocalAdmin: false,
      mode: 'spreadsheet',
      gasReachable: false,
      gasNeedsSetup: false,
    }),
    { needsSetup: true, authSource: 'local' }
  );
});

test('isPlaceholderSecret ignores empty and template placeholder values', () => {
  assert.equal(isPlaceholderSecret(''), true);
  assert.equal(isPlaceholderSecret('   '), true);
  assert.equal(isPlaceholderSecret('MY_ADMIN_PASSWORD'), true);
  assert.equal(isPlaceholderSecret('YOUR_SECRET_PASSWORD'), true);
  assert.equal(isPlaceholderSecret('CHANGE_ME_123'), true);
  assert.equal(isPlaceholderSecret('MadrasahUnggul2026!'), false);
});


