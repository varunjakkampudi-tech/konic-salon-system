import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { test } from 'node:test';
import { LOOPBACK_HOST } from '../src/config.js';
import { assertLocalPostgresReachable, createLocalPostgresClient } from '../src/postgres.js';

test('database check rejects a real local socket that disconnects before PostgreSQL startup',
    { timeout: 5_000 }, async t => {
  let connected = false;
  const listener = createServer(socket => { connected = true; socket.destroy(); });
  listener.listen(0, LOOPBACK_HOST);
  await once(listener, 'listening');
  t.after(() => new Promise<void>((resolve, reject) =>
    listener.close(error => error ? reject(error) : resolve())));
  const address = listener.address();
  assert.ok(address && typeof address === 'object');
  await assert.rejects(assertLocalPostgresReachable({
    host: LOOPBACK_HOST, port: address.port, user: 'synthetic', database: 'synthetic',
  }));
  assert.equal(connected, true);
});

test('pg receives an explicit password callback rather than an ambient credential', async () => {
  const prior = process.env.PGPASSWORD;
  process.env.PGPASSWORD = 'synthetic-ambient-not-for-use';
  const local = { host: LOOPBACK_HOST, port: 5432, user: 'synthetic', database: 'synthetic' } as const;
  try {
    const noPassword = createLocalPostgresClient(local);
    const supplied = createLocalPostgresClient({ ...local, password: 'synthetic-configured' });
    try {
      const selectPassword = (client: typeof noPassword): (() => string) => {
        const option: unknown = Object.getOwnPropertyDescriptor(client, 'password')?.value;
        assert.equal(typeof option, 'function');
        return option as () => string;
      };
      assert.throws(selectPassword(noPassword), /^Error: EXPLICIT_DATABASE_PASSWORD_REQUIRED$/);
      assert.equal(selectPassword(supplied)(), 'synthetic-configured');
    } finally {
      await Promise.all([noPassword.end(), supplied.end()]);
    }
  } finally {
    if (prior === undefined) delete process.env.PGPASSWORD;
    else process.env.PGPASSWORD = prior;
  }
});
