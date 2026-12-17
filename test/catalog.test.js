import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const catalog = JSON.parse(readFileSync(new URL('../catalog.json', import.meta.url), 'utf8'));

test('目录是 format 1 结构，带标题与分类声明', () => {
  assert.equal(catalog.format, 1);
  assert.equal(typeof catalog.title, 'object');
  assert.ok(typeof catalog.title.zh === 'string' && catalog.title.zh.length > 0);
  assert.ok(catalog.metadata && typeof catalog.metadata.categories === 'object');
  assert.ok(Array.isArray(catalog.plugins) && catalog.plugins.length === 44);
});

test('插件名唯一，分类已声明，版本号与来源完整', () => {
  const names = new Set();
  for (const entry of catalog.plugins) {
    assert.ok(!names.has(entry.name), `duplicate plugin ${entry.name}`);
    names.add(entry.name);
    assert.ok(entry.versions.length > 0, `${entry.name} has no version`);
    const v = entry.versions[0];
    assert.match(v.version, /^\d+\.\d+\.\d+/);
    assert.ok(Number.isInteger(v.publishTimestamp) && v.publishTimestamp > 0);
    assert.ok(['npm', 'git', 'tarball', 'path'].includes(v.source.type), `unsupported source ${v.source.type}`);
    if (v.source.type === 'tarball') assert.match(v.source.url, /^https:\/\//);
    if (entry.metadata.category) {
      assert.ok(Object.hasOwn(catalog.metadata.categories, entry.metadata.category), `undeclared category ${entry.metadata.category}`);
    }
    assert.ok(entry.description && (entry.description.zh || entry.description.en), `${entry.name} has no description`);
  }
});

test('前四个是「我的插件」：DSH 浏览器、云效 MCP、金价查询、ltmarket 商店，分类为 mine，来源是 npm', () => {
  assert.deepEqual(catalog.plugins.slice(0, 4).map((p) => p.name), ['@tmhers/dsh-browser-agent', '@tmhers/dsh-yunxiao', '@tmhers/dsh-gold-ticker', 'ltmarket']);
  for (const entry of catalog.plugins.slice(0, 4)) {
    assert.equal(entry.metadata.category, 'mine');
    assert.equal(entry.versions[0].source.type, 'npm');
  }
  assert.ok(catalog.metadata.categories.mine);
});

test('其余条目仍按下载热度降序（dsh-mobile-plugin、billion-context、dshmarket 排在其后）', () => {
  assert.deepEqual(catalog.plugins.slice(4, 7).map((p) => p.name), ['dsh-mobile-plugin', 'billion-context', 'dshmarket']);
});

test('ltmarket 自身目录条目的版本与 package.json 版本一致', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const self = catalog.plugins.find((p) => p.name === 'ltmarket');
  assert.ok(self);
  assert.equal(self.versions[0].version, pkg.version);
});
