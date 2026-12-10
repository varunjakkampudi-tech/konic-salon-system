import Fastify from 'fastify';
import { randomUUID } from 'node:crypto';

export function createStaffApp() {
  const app = Fastify({
    logger: false,
    trustProxy: false,
    requestIdHeader: false,
    genReqId: () => randomUUID(),
    exposeHeadRoutes: false,
    bodyLimit: 16_384,
    requestTimeout: 10_000,
    connectionTimeout: 10_000,
  });

  app.addHook('onRequest', async (request, reply) => {
    reply
      .header('cache-control', 'no-store')
      .header('x-content-type-options', 'nosniff')
      .header('x-request-id', request.id);
  });

  app.get('/healthz', async () => ({ status: 'alive', scope: 'staff-foundation' }));

  app.get('/readyz', async (_request, reply) => {
    return reply.code(503).send({ status: 'not_ready', reason: 'foundation_only' });
  });

  // No password intake, sessions, proxy/device trust or POS routes are enabled.
  // Keep both the namespace and all subroutes closed before any body parsing.
  async function rejectStaffApi(_request: unknown, reply: import('fastify').FastifyReply) {
    return reply.code(503).send({ error: 'STAFF_API_UNAVAILABLE' });
  }
  app.all('/api/v1', { onRequest: rejectStaffApi }, rejectStaffApi);
  app.all('/api/v1/*', { onRequest: rejectStaffApi }, rejectStaffApi);

  app.setNotFoundHandler(async (_request, reply) => {
    return reply.code(404).send({ error: 'NOT_FOUND' });
  });
  app.setErrorHandler((error, _request, reply) => {
    const statusCode = typeof error === 'object' && error !== null && 'statusCode' in error
      && typeof error.statusCode === 'number' ? error.statusCode : NaN;
    const clientError = Number.isInteger(statusCode) && statusCode >= 400 && statusCode < 500;
    void reply.code(clientError ? statusCode : 500)
      .send({ error: clientError ? 'INVALID_REQUEST' : 'INTERNAL_ERROR' });
  });
  return app;
}
