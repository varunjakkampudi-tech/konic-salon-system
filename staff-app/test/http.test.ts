import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { createStaffApp } from '../src/app.js';
import { LOOPBACK_HOST } from '../src/config.js';

const entry = new URL('../src/main.js', import.meta.url);

test('real loopback HTTP liveness is not readiness; no staff API opens', async t => {
  const app = createStaffApp();
  t.after(() => app.close());
  const origin = await app.listen({ host: LOOPBACK_HOST, port: 0 });
  assert.ok(origin.startsWith('http://127.0.0.1:'));
  const live = await fetch(origin + '/healthz', { headers: { 'request-id': 'caller-id' } });
  assert.equal(live.status, 200);
  assert.equal(live.headers.get('cache-control'), 'no-store');
  assert.equal(live.headers.get('x-content-type-options'), 'nosniff');
  assert.match(live.headers.get('x-request-id') ?? '', /^[0-9a-f-]{36}$/);
  assert.deepEqual(await live.json(), { status: 'alive', scope: 'staff-foundation' });
  const ready = await fetch(origin + '/readyz');
  assert.equal(ready.status, 503);
  assert.deepEqual(await ready.json(), { status: 'not_ready', reason: 'foundation_only' });
  assert.notEqual(ready.headers.get('x-request-id'), live.headers.get('x-request-id'));
  for (const [path, method] of [['/api/v1', 'GET'], ['/api/v1/session', 'POST'],
    ['/api/v1/checkout', 'GET'], ['/api/v1/checkout', 'OPTIONS']] as const) {
    const response = await fetch(origin + path, { method,
      ...(method === 'POST' ? { body: 'intentionally not parsed', headers: { 'content-type': 'application/json' } } : {}),
    });
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { error: 'STAFF_API_UNAVAILABLE' });
  }
  const notFound = await fetch(origin + '/');
  assert.equal(notFound.status, 404);
  assert.deepEqual(await notFound.json(), { error: 'NOT_FOUND' });
});

test('actual CLI exits nonzero on a bind conflict without leaking details', {timeout: 10_000}, async t => {
  const occupied = createServer();
  occupied.listen(0, LOOPBACK_HOST);
  await once(occupied, 'listening');
  t.after(() => new Promise<void>((resolve, reject) =>
    occupied.close(error => error ? reject(error) : resolve())));
  const address = occupied.address();
  assert.ok(address && typeof address === 'object');
  const child = spawn(process.execPath, [fileURLToPath(entry)], {
    env: { ...process.env, KONIC_HOST: LOOPBACK_HOST, KONIC_PORT: String(address.port) },
    windowsHide: true,
  });
  t.after(() => { if (child.exitCode === null) child.kill(); });
  let messages = '';
  child.stderr.setEncoding('utf8').on('data', (data: string) => { messages += data; });
  const [code] = await once(child, 'close');
  assert.equal(code, 1);
  assert.equal(messages.trim(), 'KONIC_STARTUP_FAILED_LISTEN');
});
