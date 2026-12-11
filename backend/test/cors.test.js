import assert from 'node:assert/strict';
import test from 'node:test';
import app from '../src/app.js';

test('allows browser requests from the deployed GitHub Pages frontend', async (context) => {
  const server = app.listen(0);
  context.after(() => new Promise((resolve) => server.close(resolve)));

  await new Promise((resolve) => server.once('listening', resolve));
  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}/api/auth/login`, {
    method: 'OPTIONS',
    headers: {
      Origin: 'https://chiragbhargav-cloud.github.io',
      'Access-Control-Request-Method': 'POST',
    },
  });

  assert.equal(response.status, 204);
  assert.equal(
    response.headers.get('access-control-allow-origin'),
    'https://chiragbhargav-cloud.github.io',
  );
});
