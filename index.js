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
}
