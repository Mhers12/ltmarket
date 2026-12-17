import test from 'node:test';
import assert from 'node:assert/strict';
import { apply, CATALOG_ROUTE } from '../index.js';

test('Host 注册 /api/ltmarket/catalog 并返回完整目录', async () => {
  let route;
  let disposed = false;
  const ctx = {
    effect(fn) { fn(); },
    connection: {
      fetch: {
        register(definition) { route = definition; return () => { disposed = true; }; },
      },
    },
  };
  apply(ctx);
  assert.equal(route.path, CATALOG_ROUTE);
  assert.deepEqual(route.methods, ['GET']);
  const response = await route.fetch();
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.catalog.format, 1);
  assert.equal(body.catalog.plugins.length, 44);
  assert.equal(disposed, false);
});
