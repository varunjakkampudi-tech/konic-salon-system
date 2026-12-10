'use strict';
const { launchBlockers } = require('./studio.js');
require('./studio-config.js');
const missing = launchBlockers(globalThis.KONIC_STUDIO);
if (missing.length) {
  for (const item of missing) console.error('Launch blocked: ' + item);
  process.exitCode = 1;
} else {
  console.log(
    'Settings shape passed. Owner must still verify business facts and WhatsApp handoff.',
  );
}
