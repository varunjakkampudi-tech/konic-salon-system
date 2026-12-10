import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadHttpConfig, loadPostgresConfig } from '../src/config.js';

test('default and explicit local listener', () => {
  assert.deepEqual(loadHttpConfig({}), { host: '127.0.0.1', port: 4310 });
  assert.deepEqual(loadHttpConfig({ KONIC_HOST: '127.0.0.1', KONIC_PORT: '4444' }),
    { host: '127.0.0.1', port: 4444 });
});

test('unsafe host values and invalid port are not accepted', () => {
  for (const host of ['', '0.0.0.0', '::', 'localhost', 'sample.invalid']) {
    assert.throws(() => loadHttpConfig({ KONIC_HOST: host }), /KONIC_HOST/);
  }
  for (const port of ['', '0', '65536', '-4', '2e3', ' 4310 ', '1.5']) {
    assert.throws(() => loadHttpConfig({ KONIC_PORT: port }), /KONIC_PORT/);
  }
});

test('PostgreSQL configuration is explicit, local and not returned in errors', () => {
  assert.deepEqual(loadPostgresConfig({ KONIC_DATABASE_URL:
    'postgresql://synthetic:test%21@127.0.0.1:5545/dev_only' }),
    { host: '127.0.0.1', port: 5545, user: 'synthetic', password: 'test!', database: 'dev_only' });
  assert.throws(() => loadPostgresConfig({}), /required/);
  for (const dsn of [
    'mysql://synthetic@127.0.0.1/dev_only',
    'postgresql://synthetic:synthetic-credential@sample.invalid/dev_only',
    'postgresql://synthetic@localhost/dev_only',
    'postgresql://127.0.0.1/dev_only',
    'postgresql://synthetic@127.0.0.1/',
    'postgresql://synthetic@127.0.0.1/dev_only?sslmode=require',
    'postgresql://synthetic@127.0.0.1/dev_only#fragment',
    'postgresql://synthetic@127.0.0.1/dev%00only',
  ]) {
    assert.throws(() => loadPostgresConfig({ KONIC_DATABASE_URL: dsn }), error =>
      error instanceof Error && /KONIC_DATABASE_URL/.test(error.message)
      && !error.message.includes('synthetic-credential'));
  }
});
