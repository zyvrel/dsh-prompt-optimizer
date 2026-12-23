import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { apply } from '../index.js';

let route;
const cleanups = [];
const ctx = {
  effect(fn) {
    const cleanup = fn();
    if (typeof cleanup === 'function') cleanups.push(cleanup);
  },
  inject(names, callback) {
    assert.deepEqual(names, ['webServer']);
    callback({
      effect(fn) {
        const cleanup = fn();
        if (typeof cleanup === 'function') cleanups.push(cleanup);
      },
      webServer: {
        register(value) {
          route = value;
          return () => { route = undefined; };
        },
      },
    });
  },
};

const TEST_PORT = 18081;
apply(ctx, { port: TEST_PORT });
assert.ok(route, 'status route registered');
assert.equal(route.kind, 'prefix');

const apiServer = createServer((req, res) => {
  Promise.resolve(route.handler(req, res)).catch((error) => {
    res.writeHead(500);
    res.end(String(error));
  });
});
await new Promise((resolve) => apiServer.listen(0, '127.0.0.1', resolve));
const apiPort = apiServer.address().port;

let body;
for (let i = 0; i < 40; i += 1) {
  const response = await fetch(`http://127.0.0.1:${apiPort}/prompt-optimizer/api/status`);
  assert.equal(response.status, 200);
  body = await response.json();
  if (body.ok) break;
  await new Promise((resolve) => setTimeout(resolve, 100));
}
assert.equal(body.ok, true, JSON.stringify(body));
assert.match(body.url, /^http:\/\/127\.0\.0\.1:\d+$/);
assert.equal(body.version, '2.19.2');
assert.equal(body.port, TEST_PORT);

const health = await fetch(`${body.url}/healthz`);
assert.equal(health.status, 200);
assert.equal((await health.json()).status, 'ok');

const index = await fetch(`${body.url}/`);
assert.equal(index.status, 200);
const html = await index.text();
assert.match(html, /提示词优化器/);
assert.match(index.headers.get('content-security-policy'), /frame-ancestors http:\/\/127\.0\.0\.1:\*/);
assert.equal(index.headers.get('x-frame-options'), null);

const spa = await fetch(`${body.url}/some/client/route`);
assert.equal(spa.status, 200);
assert.match(await spa.text(), /提示词优化器/);

const missing = await fetch(`${body.url}/assets/definitely-missing.js`);
assert.equal(missing.status, 404);

const traversal = await fetch(`${body.url}/%2e%2e/%2e%2e/package.json`);
assert.ok([403, 404].includes(traversal.status));

const wrongMethod = await fetch(`${body.url}/`, { method: 'POST' });
assert.equal(wrongMethod.status, 405);

const badApi = await fetch(`http://127.0.0.1:${apiPort}/prompt-optimizer/api/nope`);
assert.equal(badApi.status, 404);

await new Promise((resolve) => apiServer.close(resolve));
for (const cleanup of cleanups.reverse()) cleanup();
await new Promise((resolve) => setTimeout(resolve, 300));

let closed = false;
try {
  await fetch(`${body.url}/healthz`, { signal: AbortSignal.timeout(500) });
} catch {
  closed = true;
}
assert.equal(closed, true, 'plugin cleanup stops the local workspace server');

// A pre-existing server on the preferred port (including the old standalone
// Prompt Optimizer deployment with X-Frame-Options: SAMEORIGIN) must not be reused.
const BLOCKED_PORT = 18091;
const blocker = createServer((_req, res) => {
  res.writeHead(200, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Frame-Options': 'SAMEORIGIN',
  });
  res.end(JSON.stringify({ status: 'ok', app: 'prompt-optimizer-local', port: BLOCKED_PORT }));
});
await new Promise((resolve) => blocker.listen(BLOCKED_PORT, '127.0.0.1', resolve));
cleanups.length = 0;
route = undefined;
apply(ctx, { port: BLOCKED_PORT });
const apiServer2 = createServer((req, res) => {
  Promise.resolve(route.handler(req, res)).catch((error) => {
    res.writeHead(500);
    res.end(String(error));
  });
});
await new Promise((resolve) => apiServer2.listen(0, '127.0.0.1', resolve));
let body2;
for (let i = 0; i < 40; i += 1) {
  const response = await fetch(`http://127.0.0.1:${apiServer2.address().port}/prompt-optimizer/api/status`);
  body2 = await response.json();
  if (body2.ok) break;
  await new Promise((resolve) => setTimeout(resolve, 100));
}
assert.equal(body2.ok, true, JSON.stringify(body2));
assert.equal(body2.port, BLOCKED_PORT + 1);
assert.notEqual(body2.url, body.url);
const fallbackIndex = await fetch(`${body2.url}/`);
assert.equal(fallbackIndex.status, 200);
assert.match(fallbackIndex.headers.get('content-security-policy'), /frame-ancestors http:\/\/127\.0\.0\.1:\*/);
assert.equal(fallbackIndex.headers.get('x-frame-options'), null);
await new Promise((resolve) => apiServer2.close(resolve));
for (const cleanup of cleanups.reverse()) cleanup();
await new Promise((resolve) => blocker.close(resolve));
await new Promise((resolve) => setTimeout(resolve, 300));
let fallbackClosed = false;
try {
  await fetch(`${body2.url}/healthz`, { signal: AbortSignal.timeout(500) });
} catch {
  fallbackClosed = true;
}
assert.equal(fallbackClosed, true);

console.log(JSON.stringify({ ok: true, url: body.url, fallbackUrl: body2.url, checks: 19 }, null, 2));
