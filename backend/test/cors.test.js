import assert from 'node:assert/strict';
import test from 'node:test';
import app from '../src/app.js';

const productionOrigins = [
  'https://chiragbhargav-cloud.github.io',
  'https://student-progress-tracking-system-lui.vercel.app',
  'https://student-progress-tracking-system-th.vercel.app',
  'https://student-progress-tracking-system-tau.vercel.app',
];

test('allows browser requests from deployed frontend origins', async (context) => {
  const server = app.listen(0);
  context.after(() => new Promise((resolve) => server.close(resolve)));

  await new Promise((resolve) => server.once('listening', resolve));
  const address = server.address();

  for (const origin of productionOrigins) {
    const response = await fetch(`http://127.0.0.1:${address.port}/api/auth/login`, {
      method: 'OPTIONS',
      headers: {
        Origin: origin,
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'content-type',
      },
    });

    assert.equal(response.status, 204);
    assert.equal(response.headers.get('access-control-allow-origin'), origin);
    assert.equal(response.headers.get('access-control-allow-credentials'), 'true');
  }
});
