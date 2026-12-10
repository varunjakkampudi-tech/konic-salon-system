export const LOOPBACK_HOST = '127.0.0.1';

type Environment = Readonly<Record<string, string | undefined>>;
export interface LocalPostgresConfig {
  readonly host: typeof LOOPBACK_HOST;
  readonly port: number;
  readonly user: string;
  readonly password?: string;
  readonly database: string;
}

function parsePort(value: string, field: string): number {
  if (!/^[0-9]{1,5}$/.test(value)) throw new Error(field + ' must be a TCP port from 1 to 65535');
  const port = Number(value);
  if (port < 1 || port > 65535) throw new Error(field + ' must be a TCP port from 1 to 65535');
  return port;
}

export function loadHttpConfig(env: Environment) {
  if (env.KONIC_HOST !== undefined && env.KONIC_HOST !== LOOPBACK_HOST) {
    throw new Error('KONIC_HOST must be 127.0.0.1');
  }
  return { host: LOOPBACK_HOST, port: parsePort(env.KONIC_PORT ?? '4310', 'KONIC_PORT') } as const;
}

export function loadPostgresConfig(env: Environment): LocalPostgresConfig {
  const value = env.KONIC_DATABASE_URL;
  const invalid = () => new Error('KONIC_DATABASE_URL must be a loopback PostgreSQL URL with user and database, without query or fragment');
  if (!value) throw new Error('KONIC_DATABASE_URL is required for the operator database check');
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw invalid();
  }
  if (!['postgres:', 'postgresql:'].includes(url.protocol) || url.hostname !== LOOPBACK_HOST
    || !url.username || url.search || url.hash || !/^\/[^/]+$/.test(url.pathname)) throw invalid();
  let user: string;
  let database: string;
  let password: string;
  try {
    user = decodeURIComponent(url.username);
    database = decodeURIComponent(url.pathname.slice(1));
    password = decodeURIComponent(url.password);
  } catch {
    throw invalid();
  }
  if (!user.trim() || !database.trim() || /[\u0000-\u001f\u007f]/.test(user + database + password)) throw invalid();
  return {
    host: LOOPBACK_HOST,
    port: parsePort(url.port || '5432', 'KONIC_DATABASE_URL port'),
    user,
    database,
    ...(password === '' ? {} : { password }),
  };
}
