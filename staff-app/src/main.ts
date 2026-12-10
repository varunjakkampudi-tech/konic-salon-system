import { createStaffApp } from './app.js';
import { loadHttpConfig } from './config.js';

let startupStage = 'CONFIG';
try {
  const address = loadHttpConfig(process.env);
  const app = createStaffApp();
  let closing = false;
  const shutdown = () => {
    if (closing) return;
    closing = true;
    void app.close().catch(() => {
      console.error('KONIC_SHUTDOWN_FAILED');
      process.exitCode = 1;
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
  startupStage = 'LISTEN';
  try {
    await app.listen(address);
    console.info('KONIC_STAFF_FOUNDATION http://' + address.host + ':' + address.port);
  } catch (error) {
    if (!closing) {
      await app.close();
      throw error;
    }
  }
} catch {
  console.error('KONIC_STARTUP_FAILED_' + startupStage);
  process.exitCode = 1;
}
