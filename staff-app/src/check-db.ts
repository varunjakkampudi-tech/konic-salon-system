import { loadPostgresConfig } from './config.js';
import { assertLocalPostgresReachable } from './postgres.js';

let stage = 'CONFIG';
try {
  const config = loadPostgresConfig(process.env);
  stage = 'CONNECTIVITY';
  await assertLocalPostgresReachable(config);
  console.info('KONIC_POSTGRES_REACHABLE (connectivity only, not staff readiness)');
} catch {
  console.error('KONIC_POSTGRES_CHECK_FAILED_' + stage);
  process.exitCode = 1;
}
