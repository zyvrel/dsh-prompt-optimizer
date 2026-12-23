/**
 * Prompt Optimizer for DeepSeek Harness — Host half.
 *
 * Serves the bundled, unmodified Prompt Optimizer web build on a loopback port and
 * exposes a tiny same-origin status endpoint to the Client half. The Client entry
 * opens the workspace in DSH's built-in browser; no Prompt Optimizer code is reimplemented.
 */
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE_DIR = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(BASE_DIR, 'web-dist');
const HOST = '127.0.0.1';
const DEFAULT_PORT = 8081;
const PORT_ATTEMPTS = 10;
const API_PREFIX = '/prompt-optimizer/api';
const APP_VERSION = '2.19.2';

export const name = 'prompt-optimizer';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.wasm': 'application/wasm',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

function messageOf(error) {
  return error instanceof Error ? error.message : String(error || 'Unknown error');
}

function sendText(res, status, text) {
  if (res.headersSent) {
    res.end();
    return;
  }
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(text);
}

function setStaticHeaders(res, pathname) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  // Same policy as the standalone local deployment. Prompt Optimizer talks directly to
  // the model providers configured in the user's browser, so network access stays open.
  // frame-ancestors only trusts loopback pages (DSH itself runs on loopback).
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self' https: http: data: blob: 'unsafe-inline' 'unsafe-eval'; connect-src 'self' https: http: ws: wss:; img-src 'self' https: http: data: blob:; media-src 'self' https: http: data: blob:; frame-src 'self' https: http: blob:; worker-src 'self' blob:; frame-ancestors http://127.0.0.1:* http://localhost:*",
  );
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader(
    'Cache-Control',
    pathname.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
  );
}

async function serveStatic(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    sendText(res, 405, 'Method Not Allowed');
    return;
  }

  let url;
  try {
    url = new URL(req.url || '/', `http://${HOST}`);
  } catch {
    sendText(res, 400, 'Bad Request');
    return;
  }
  if (url.pathname === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ status: 'ok', app: 'prompt-optimizer-local', port: url.port || null }));
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    sendText(res, 400, 'Bad Request');
    return;
  }
  if (pathname.includes('\0')) {
    sendText(res, 400, 'Bad Request');
    return;
  }

  const rel = pathname.replace(/^\/+/, '');
  let filePath = path.resolve(DIST_DIR, rel || 'index.html');
  if (filePath !== DIST_DIR && !filePath.startsWith(DIST_DIR + path.sep)) {
    sendText(res, 403, 'Forbidden');
    return;
  }

  let fileStat = null;
  try {
    fileStat = await stat(filePath);
  } catch {
    fileStat = null;
  }

  if (fileStat && fileStat.isDirectory()) {
    filePath = path.join(filePath, 'index.html');
    try {
      fileStat = await stat(filePath);
    } catch {
      fileStat = null;
    }
    if (!fileStat) {
      filePath = path.join(DIST_DIR, 'index.html');
      fileStat = await stat(filePath);
      pathname = '/index.html';
    }
  }

  if (!fileStat || !fileStat.isFile()) {
    if (pathname.startsWith('/assets/') || path.extname(pathname) !== '') {
      sendText(res, 404, 'Not Found');
      return;
    }
    filePath = path.join(DIST_DIR, 'index.html');
    try {
      fileStat = await stat(filePath);
    } catch {
      sendText(res, 500, 'Prompt Optimizer web build is missing.');
      return;
    }
    pathname = '/index.html';
  }

  const ext = path.extname(filePath).toLowerCase();
  setStaticHeaders(res, pathname);
  res.statusCode = 200;
  res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
  res.setHeader('Content-Length', fileStat.size);

  if (req.method === 'HEAD') {
    res.end();
    return;
  }

  const stream = createReadStream(filePath);
  stream.on('error', () => {
    res.destroy();
  });
  stream.pipe(res);
}

function listen(server, port) {
  return new Promise((resolve, reject) => {
    const onError = (error) => {
      server.off('listening', onListening);
      reject(error);
    };
    const onListening = () => {
      server.off('error', onError);
      resolve();
    };
    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(port, HOST);
  });
}

function createWorkspace(rawConfig) {
  const requested = rawConfig && typeof rawConfig === 'object' ? Number(rawConfig.port) : NaN;
  const preferredPort = Number.isInteger(requested) && requested >= 1024 && requested <= 65535
    ? requested
    : DEFAULT_PORT;
  const state = {
    server: null,
    port: null,
    url: null,
    external: false,
    error: null,
    starting: null,
  };

  function snapshot() {
    if (state.url) {
      return {
        ok: true,
        url: state.url,
        port: state.port,
        version: APP_VERSION,
        external: state.external,
      };
    }
    return { ok: false, error: state.error || 'The local Prompt Optimizer workspace is not running.' };
  }

  async function start() {
    state.error = null;
    for (let offset = 0; offset < PORT_ATTEMPTS; offset += 1) {
      const port = preferredPort + offset;
      if (port > 65535) break;

      // Always own the server we advertise. The old standalone deployment sends
      // X-Frame-Options: SAMEORIGIN, which blocks DSH's built-in browser frame, so it
      // must not be reused. A short retry lets a previous plugin instance release the
      // port during a profile hot reload without changing the workspace origin.
      for (let retry = 0; retry < 4; retry += 1) {
        const server = createServer((req, res) => {
          serveStatic(req, res).catch(() => {
            sendText(res, 500, 'Internal Server Error');
          });
        });
        server.on('clientError', (_error, socket) => {
          socket.destroy();
        });
        try {
          await listen(server, port);
        } catch (error) {
          server.close();
          if (error && error.code === 'EADDRINUSE') {
            if (retry < 3) await new Promise((resolve) => setTimeout(resolve, 150));
            continue;
          }
          if (error && error.code === 'EACCES') break;
          throw error;
        }
        state.server = server;
        state.external = false;
        state.port = port;
        state.url = `http://${HOST}:${port}`;
        server.on('error', (error) => {
          state.error = `Local workspace server error: ${messageOf(error)}`;
          state.server = null;
          state.url = null;
          state.port = null;
        });
        return snapshot();
      }
    }
    throw new Error(
      `No free loopback port was found from ${preferredPort} to ${preferredPort + PORT_ATTEMPTS - 1}.`,
    );
  }

  async function ensure() {
    if (state.url) return snapshot();
    if (state.starting) return state.starting;
    state.starting = (async () => {
      try {
        return await start();
      } catch (error) {
        state.error = messageOf(error);
        return snapshot();
      } finally {
        state.starting = null;
      }
    })();
    return state.starting;
  }

  async function stop() {
    const server = state.server;
    state.server = null;
    state.url = null;
    state.port = null;
    state.external = false;
    state.error = null;
    if (!server) return;
    await new Promise((resolve) => {
      server.close(() => resolve());
      if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
      setTimeout(resolve, 1200).unref();
    });
  }

  return { ensure, stop };
}

function writeJson(res, status, value) {
  const body = JSON.stringify(value);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

export function apply(ctx, config = {}) {
  const workspace = createWorkspace(config);

  ctx.effect(() => {
    void workspace.ensure();
    return () => {
      void workspace.stop();
    };
  }, 'prompt-optimizer: local workspace server');

  ctx.inject(['webServer'], (webCtx) => {
    webCtx.effect(
      () =>
        webCtx.webServer.register({
          kind: 'prefix',
          path: API_PREFIX,
          handler: async (req, res) => {
            try {
              const pathname = new URL(req.url || '/', 'http://dsh.internal').pathname;
              if (pathname !== `${API_PREFIX}/status` && pathname !== `${API_PREFIX}/retry`) {
                writeJson(res, 404, { ok: false, error: 'Unknown Prompt Optimizer endpoint.' });
                return;
              }
              if (req.method !== 'GET' && req.method !== 'POST') {
                res.setHeader('Allow', 'GET, POST');
                writeJson(res, 405, { ok: false, error: 'Method not allowed.' });
                return;
              }
              const result = await workspace.ensure();
              writeJson(res, 200, result);
            } catch (error) {
              writeJson(res, 500, { ok: false, error: messageOf(error) });
            }
          },
        }),
      'prompt-optimizer: status api',
    );
  });
}
