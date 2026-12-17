import test from 'node:test';
import assert from 'node:assert/strict';
import { apply, CATALOG_ROUTE, LATEST_ROUTE } from '../index.js';

function registerRoutes() {
  const routes = new Map();
  const ctx = {
    effect(fn) { fn(); },
    connection: {
      fetch: {
        register(definition) {
          routes.set(definition.path, definition);
          return () => {};
        },
      },
    },
  };
  apply(ctx);
  return routes;
}

test('Host 注册 catalog 与 latest 两条路由', async () => {
  const routes = registerRoutes();
  assert.ok(routes.has(CATALOG_ROUTE));
  assert.ok(routes.has(LATEST_ROUTE));
  const route = routes.get(CATALOG_ROUTE);
  assert.deepEqual(route.methods, ['GET']);
  const response = await route.fetch();
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.catalog.format, 1);
  assert.equal(body.catalog.plugins.length, 44);
});

test('latest 路由按目录里的包名查 npm 最新版本；未知包 404', async () => {
  const routes = registerRoutes();
  const originalFetch = globalThis.fetch;
  const calls = [];
  try {
    globalThis.fetch = async (url) => {
      calls.push(String(url));
      return Response.json({ version: '0.10.0' });
    };
    const route = routes.get(LATEST_ROUTE);
    const response = await route.fetch(new Request('http://localhost/api/ltmarket/latest?name=%40tmhers%2Fdsh-browser-agent'));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true, version: '0.10.0', registry: 'https://registry.npmjs.org' });
    assert.ok(calls[0].includes('registry.npmjs.org'));

    const missing = await route.fetch(new Request('http://localhost/api/ltmarket/latest?name=not-a-catalog-plugin'));
    assert.equal(missing.status, 404);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('latest 路由第一个 registry 失败时回退 npmmirror', async () => {
  const routes = registerRoutes();
  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = async (url) => {
      if (String(url).includes('registry.npmjs.org')) throw new Error('network down');
      return Response.json({ version: '0.10.0' });
    };
    const response = await routes.get(LATEST_ROUTE).fetch(
      new Request('http://localhost/api/ltmarket/latest?name=%40tmhers%2Fdsh-browser-agent'),
    );
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true, version: '0.10.0', registry: 'https://registry.npmmirror.com' });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
