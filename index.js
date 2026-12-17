/**
 * ltmarket — 小型插件商店（Host 半）。
 *
 * 把内置的精选目录（format 1 的插件索引快照）通过 DSH 的 connection.fetch 路由
 * 提供给浏览器端。真正安装由客户端调用「插件」页自带的安装对话框完成，
 * 安装动作本身走 Host 的 pluginManager。
 */

import { readFileSync } from 'node:fs';

export const name = 'ltmarket';
export const inject = ['connection'];

/** connection.fetch 路由（客户端以同源相对地址请求）。 */
export const CATALOG_ROUTE = '/api/ltmarket/catalog';
export const LATEST_ROUTE = '/api/ltmarket/latest';

const CATALOG = JSON.parse(readFileSync(new URL('./catalog.json', import.meta.url), 'utf8'));

export function apply(ctx) {
  ctx.effect(() => {
    const dispose = ctx.connection.fetch.register({
      path: CATALOG_ROUTE,
      methods: ['GET'],
      requestBody: 'buffered',
      async fetch() {
        return Response.json(
          { ok: true, catalog: CATALOG },
          { headers: { 'cache-control': 'no-store' } },
        );
      },
    });
    return dispose;
  }, 'ltmarket: 提供内置插件目录');

  ctx.effect(() => {
    const dispose = ctx.connection.fetch.register({
      path: LATEST_ROUTE,
      methods: ['GET'],
      requestBody: 'buffered',
      async fetch(request) {
        const url = new URL(request.url, 'http://127.0.0.1');
        const name = url.searchParams.get('name') || '';
        if (!CATALOG.plugins.some((entry) => entry.name === name)) {
          return Response.json({ ok: false, error: 'unknown package' }, { status: 404 });
        }
        let lastError = 'no registry answered';
        for (const registry of ['https://registry.npmjs.org', 'https://registry.npmmirror.com']) {
          try {
            const response = await fetch(`${registry}/${encodeURIComponent(name)}/latest`, {
              headers: { accept: 'application/json' },
              signal: AbortSignal.timeout(6000),
            });
            if (!response.ok) {
              lastError = `HTTP ${response.status} from ${registry}`;
              continue;
            }
            const body = await response.json();
            if (body && typeof body.version === 'string') {
              return Response.json(
                { ok: true, version: body.version, registry },
                { headers: { 'cache-control': 'no-store' } },
              );
            }
            lastError = 'unexpected registry response';
          } catch (error) {
            lastError = String(error && error.message ? error.message : error);
          }
        }
        return Response.json({ ok: false, error: lastError }, { status: 502 });
      },
    });
    return dispose;
  }, 'ltmarket: 查询目录包的最新 npm 版本');
}
