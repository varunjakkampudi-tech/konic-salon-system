import pg from 'pg';
import type { LocalPostgresConfig } from './config.js';

const { Client } = pg;

export function createLocalPostgresClient(config: LocalPostgresConfig) {
  return new Client({
    ...config,
    ssl: false, // Local loopback diagnostic only; this is not a deployment profile.
    connectionTimeoutMillis: 2_000,
    query_timeout: 2_000,
    statement_timeout: 1_000,
    application_name: 'konic-foundation-operator-probe',
    // pg can consult PGPASSWORD/pgpass if the option is empty. A callback is
    // called only if the local server requires a password, so trust still works.
    password: () => {
      if (!config.password) throw new Error('EXPLICIT_DATABASE_PASSWORD_REQUIRED');
      return config.password;
    },
  });
}

export async function assertLocalPostgresReachable(config: LocalPostgresConfig): Promise<void> {
  const client = createLocalPostgresClient(config);
  // An asynchronous disconnect should fail the probe, not crash on an unhandled event.
  let connectionFailed = false;
  client.on('error', () => { connectionFailed = true; });
  try {
    await client.connect();
    const result = await client.query<{ ready: number }>('SELECT 1::integer AS ready');
    if (connectionFailed || result.rows.length !== 1 || result.rows[0]?.ready !== 1) {
      throw new Error('UNEXPECTED_DATABASE_PROBE_RESULT');
    }
  } finally {
    await client.end();
  }
}
