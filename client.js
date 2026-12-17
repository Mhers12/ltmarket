/**
 * ltmarket 的浏览器半：在「插件」页注册一个「商店」标签页。
 *
 * 目录来自 Host 的 connection.fetch 路由 /api/ltmarket/catalog（catalog.json 快照）。
 * 安装不自己下载：调用 plugins.tab 的 owner prop `install(target)`，交给插件页自带的
 * 安装对话框与进度界面；已安装的条目用 `openPackage(name)` 跳到「已安装」页。
 */
window.__ModuleLoader__.load({
  id: 'ltmarket',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NS = 'ltmarket';
    const CATALOG_ROUTE = 'api/ltmarket/catalog';
    const LATEST_ROUTE = 'api/ltmarket/latest';

    const dictionaries = {
      zh: {
        title: 'ltmarket',
        subtitle: 'ltmarket · 精选社区插件，搜一搜，点一下，装好。',
        refresh: '刷新目录',
        refreshing: '刷新中…',
        searchLabel: '搜索插件',
        searchPlaceholder: '搜索名称、描述或作者…',
        categoryLabel: '分类',
        categoryAll: '全部分类',
        sortLabel: '排序',
        sortDefault: '推荐',
        sortName: '名称',
        sortNewest: '最新发布',
        filterAll: '全部',
        filterInstalled: '已安装',
        filterUninstalled: '未安装',
        statusLabel: '按安装状态筛选',
        statusError: '读取安装状态失败：{message}',
        statusRetry: '重试',
        installedBadge: '已安装',
        install: '安装',
        installed: '已安装',
        open: '查看',
        loading: '正在读取目录…',
        loadError: '读取目录失败：{message}',
        retry: '重试',
        empty: '没有符合条件的插件，换个关键词或分类试试。',
        count: '筛选出 {shown} / {total} 个插件',
        byAuthor: '作者 {author}',
        version: 'v{version}',
        installedVersion: '已安装 v{version}',
        updateTo: '更新到 v{version}',
        updating: '更新中…',
        updateError: '更新失败：{message}',
        updateDone: '已更新「{name}」到 v{version}',
        sourceNote: '目录快照：dsh-plugin-catalog 2026-12-16 · {total} 个精选条目',
        installHint: '安装会打开 DSH 的安装对话框，确认后才会开始。',
      },
      en: {
        title: 'ltmarket',
        subtitle: 'ltmarket · Curated community plugins: search, click, install.',
        refresh: 'Refresh catalog',
        refreshing: 'Refreshing…',
        searchLabel: 'Search plugins',
        searchPlaceholder: 'Search name, description or author…',
        categoryLabel: 'Category',
        categoryAll: 'All categories',
        sortLabel: 'Sort',
        sortDefault: 'Recommended',
        sortName: 'Name',
        sortNewest: 'Newest',
        filterAll: 'All',
        filterInstalled: 'Installed',
        filterUninstalled: 'Not installed',
        statusLabel: 'Filter by installation state',
        statusError: 'Could not read installed state: {message}',
        statusRetry: 'Retry',
        installedBadge: 'Installed',
        install: 'Install',
        installed: 'Installed',
        open: 'View',
        loading: 'Loading catalog…',
        loadError: 'Could not read the catalog: {message}',
        retry: 'Retry',
        empty: 'No plugins match these filters. Try another keyword or category.',
        count: 'Showing {shown} of {total} plugins',
        byAuthor: 'by {author}',
        version: 'v{version}',
        installedVersion: 'Installed v{version}',
        updateTo: 'Update to v{version}',
        updating: 'Updating…',
        updateError: 'Update failed: {message}',
        updateDone: 'Updated {name} to v{version}',
        sourceNote: 'Catalog snapshot: dsh-plugin-catalog 2026-12-16 · {total} curated entries',
        installHint: 'Installing opens the DSH install dialog; nothing happens until you confirm.',
      },
    };

    const styles = `
      .dshs-root { display: flex; flex-direction: column; gap: 14px; padding: 2px 0 32px; font-size: 13px; color: var(--dsw-alias-label-primary, inherit); }
      .dshs-hero { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
      .dshs-title { margin: 0; font-size: 20px; font-weight: 650; line-height: 1.3; }
      .dshs-sub { margin: 4px 0 0; font-size: 12.5px; line-height: 1.6; color: var(--dsw-alias-label-secondary, #6b7280); }
      .dshs-src { margin: 2px 0 0; font-size: 11.5px; line-height: 1.5; color: var(--dsw-alias-label-tertiary, #8b93a1); }
      .dshs-controls { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
      .dshs-search { flex: 1 1 260px; min-width: 200px; box-sizing: border-box; height: 32px; border-radius: 8px; border: .5px solid var(--dsw-alias-border-l3, #d9dde3); padding: 0 10px; font: inherit; font-size: 12.5px; background: var(--dsw-alias-bg-layer-1, transparent); color: inherit; }
      .dshs-select { height: 32px; border-radius: 8px; border: .5px solid var(--dsw-alias-border-l3, #d9dde3); background: var(--dsw-alias-bg-layer-1, transparent); color: inherit; font: inherit; font-size: 12.5px; padding: 0 8px; }
      .dshs-check { display: inline-flex; align-items: center; gap: 5px; font-size: 12.5px; color: var(--dsw-alias-label-secondary, #6b7280); cursor: pointer; user-select: none; }
      .dshs-count { margin-left: auto; font-size: 12px; color: var(--dsw-alias-label-tertiary, #8b93a1); white-space: nowrap; }
      .dshs-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 12px; }
      .dshs-card { display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; border-radius: 14px; border: .5px solid var(--dsw-alias-settings-card-stroke, var(--dsw-alias-border-l3, #d9dde3)); background: var(--dsw-alias-settings-card-fill, var(--dsw-alias-bg-layer-1, transparent)); min-width: 0; }
      .dshs-card:hover { border-color: var(--dsw-alias-brand-primary, #4f6ef7); }
      .dshs-card-head { display: flex; gap: 10px; align-items: center; min-width: 0; }
      .dshs-icon { flex: none; width: 34px; height: 34px; border-radius: 9px; display: grid; place-items: center; font-size: 15px; font-weight: 650; background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4f6ef7) 12%, transparent); color: var(--dsw-alias-brand-primary, #4f6ef7); }
      .dshs-card-titles { min-width: 0; }
      .dshs-name { margin: 0; font-size: 14px; font-weight: 600; line-height: 1.35; overflow-wrap: anywhere; }
      .dshs-id { margin-top: 2px; font-size: 11px; line-height: 1.4; color: var(--dsw-alias-label-tertiary, #8b93a1); overflow-wrap: anywhere; font-family: var(--ds-font-family-code, ui-monospace, Menlo, Consolas, monospace); }
      .dshs-desc { margin: 0; font-size: 12.5px; line-height: 1.65; color: var(--dsw-alias-label-secondary, #5c6570); display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
      .dshs-tags { display: flex; flex-wrap: wrap; gap: 5px; }
      .dshs-tag { display: inline-flex; align-items: center; padding: 1px 7px; border-radius: 999px; font-size: 11px; line-height: 18px; background: var(--dsw-alias-bg-module-platform, #f4f5f7); color: var(--dsw-alias-label-secondary, #5c6570); }
      .dshs-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: auto; padding-top: 2px; }
      .dshs-actions { display: flex; align-items: center; gap: 6px; }
      .dshs-meta { font-size: 11.5px; color: var(--dsw-alias-label-tertiary, #8b93a1); min-width: 0; }
      .dshs-btn { font: inherit; font-size: 12px; height: 28px; padding: 0 12px; border-radius: 8px; cursor: pointer; border: .5px solid var(--dsw-alias-border-l3, #d9dde3); background: var(--dsw-alias-bg-layer-1, transparent); color: inherit; white-space: nowrap; }
      .dshs-btn:disabled { opacity: .5; cursor: default; }
      .dshs-btn-primary { border-color: var(--dsw-alias-brand-primary, #4f6ef7); background: var(--dsw-alias-brand-primary, #4f6ef7); color: #fff; }
      .dshs-btn-outline { border-color: var(--dsw-alias-border-l3, #d9dde3); }
      .dshs-notice { font-size: 12.5px; margin: 0; line-height: 1.5; color: var(--dsw-alias-state-error-primary, #dc2626); }
      .dshs-muted { font-size: 12.5px; margin: 0; color: var(--dsw-alias-label-secondary, #6b7280); }
      .dshs-empty { padding: 28px 0; text-align: center; color: var(--dsw-alias-label-secondary, #6b7280); }
      .dshs-seg { display: inline-flex; align-items: center; gap: 2px; padding: 2px; border-radius: 8px; background: var(--dsw-alias-bg-module-platform, #f4f5f7); }
      .dshs-seg-btn { font: inherit; font-size: 12px; line-height: 20px; border: none; border-radius: 6px; padding: 2px 8px; background: transparent; color: var(--dsw-alias-label-secondary, #6b7280); cursor: pointer; white-space: nowrap; }
      .dshs-seg-btn:hover { color: var(--dsw-alias-label-primary, inherit); }
      .dshs-seg-on { background: var(--dsw-alias-bg-layer-1, #fff); color: var(--dsw-alias-label-primary, inherit); font-weight: 600; box-shadow: 0 0 0 .5px var(--dsw-alias-border-l3, #0000001f); }
      .dshs-badge { margin-left: auto; flex: none; white-space: nowrap; font-size: 11px; line-height: 18px; padding: 0 8px; border-radius: 999px; color: var(--dsw-alias-state-success-primary, #16a34a); background: color-mix(in srgb, var(--dsw-alias-state-success-primary, #16a34a) 15%, transparent); }
    `;

    function formatTemplate(template, vars) {
      if (!vars) return template;
      return String(template).replace(/\{([a-zA-Z0-9_]+)\}/g, (_, key) => (key in vars ? String(vars[key]) : ''));
    }

    function pickLocale(active) {
      return typeof active === 'string' && active.toLowerCase().startsWith('zh') ? 'zh' : 'en';
    }

    function localized(text, active) {
      if (text === undefined || text === null) return '';
      if (typeof text === 'string') return text;
      if (typeof text !== 'object') return String(text);
      const lang = pickLocale(active);
      if (typeof text[lang] === 'string') return text[lang];
      if (typeof text.zh === 'string') return text.zh;
      if (typeof text.en === 'string') return text.en;
      return '';
    }

    /** 把一条 format 1 目录项转成插件页安装对话框需要的 spec。 */
    function installTargetOf(entry, version) {
      const source = version.source || {};
      if (source.type === 'npm') {
        const target = { spec: `${entry.name}@${version.version}` };
        if (typeof source.registry === 'string') target.registry = source.registry;
        return target;
      }
      if (source.type === 'git') {
        const repo = source.url.endsWith('.git') ? source.url : `${source.url}.git`;
        const suffix = source.path === undefined ? '' : `&path:/${source.path}`;
        return { spec: `git+${repo}#${source.commit}${suffix}` };
      }
      // ltmarket 对 format 1 的扩展：tarball（https 直链）与本地 path。
      if (source.type === 'tarball') {
        if (typeof source.url !== 'string' || source.url.length === 0) throw new Error('tarball source requires a url');
        return { spec: source.url };
      }
      if (source.type === 'path') {
        if (typeof source.path !== 'string' || source.path.length === 0) throw new Error('path source requires a path');
        return { spec: source.path };
      }
      throw new Error(`unsupported source type: ${String(source.type)}`);
    }

    return {
      name: 'ltmarket-client',
      inject: ['slots', 'locale', 'remote', 'remote.pluginManager'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, dictionaries), 'ltmarket: 客户端文案');
        const t = (key, vars) => formatTemplate(ctx.locale.bind(NS)(key), vars);
        const watchLocale = (listener) => ctx.locale.subscribe(listener);
        const getLocale = () => ctx.locale.getSnapshot().active;

        async function loadCatalog(signal) {
          const transport = window.__DSH_TRANSPORT__;
          const options = { method: 'GET', signal };
          const response = transport && typeof transport.fetch === 'function'
            ? await transport.fetch(CATALOG_ROUTE, options)
            : await fetch(CATALOG_ROUTE, options);
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const body = await response.json();
          if (!body || body.ok !== true || !body.catalog || !Array.isArray(body.catalog.plugins)) {
            throw new Error('invalid catalog response');
          }
          return body.catalog;
        }

        /** 通过 Host 的 npm 代理查一个目录包的最新版本（未安装也能查，用于「安装」取最新）。 */
        async function loadLatestVersion(name) {
          const transport = window.__DSH_TRANSPORT__;
          const url = `${LATEST_ROUTE}?name=${encodeURIComponent(name)}`;
          const response = transport && typeof transport.fetch === 'function'
            ? await transport.fetch(url, { method: 'GET' })
            : await fetch(url, { method: 'GET' });
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const body = await response.json();
          if (!body || body.ok !== true || typeof body.version !== 'string') throw new Error('invalid latest response');
          return body;
        }

        /** 从 client api 的参数个数错误里取出期望的参数个数。 */
        function arityInfo(error) {
          const match = /expected (\d+) (?:business )?argument\(s\), got (\d+)/.exec(String(error && error.message ? error.message : error));
          return match ? { expected: Number(match[1]), got: Number(match[2]) } : undefined;
        }

        /**
         * DSH 0.2 与 0.3 的 client api 对同一端点要求的参数个数不同（0.3 会少一个）。
         * 按完整签名调用，遇到参数个数错误时按服务端提示调整参数重试。
         */
        async function callPluginManager(method, args) {
          let attempt = args.slice();
          let lastError;
          for (let i = 0; i < 4; i++) {
            try {
              return await ctx.remote.pluginManager[method](...attempt);
            } catch (error) {
              const info = arityInfo(error);
              if (!info || info.expected === attempt.length) throw error;
              lastError = error;
              attempt = attempt.slice(0, info.expected);
            }
          }
          throw lastError;
        }

        /** 简单比较 semver：a > b 返回 1，a < b 返回 -1，相等 0。 */
        function compareVersions(a, b) {
          const parse = (value) => {
            const match = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?/.exec(String(value || '').trim());
            return match ? { numbers: [Number(match[1]), Number(match[2]), Number(match[3])], pre: match[4] || '' } : undefined;
          };
          const left = parse(a);
          const right = parse(b);
          if (!left || !right) return 0;
          for (let i = 0; i < 3; i++) {
            if (left.numbers[i] !== right.numbers[i]) return left.numbers[i] > right.numbers[i] ? 1 : -1;
          }
          if (left.pre === right.pre) return 0;
          if (!left.pre) return 1;
          if (!right.pre) return -1;
          return left.pre > right.pre ? 1 : -1;
        }

        function StoreTab(props) {
          React.useSyncExternalStore(watchLocale, getLocale);
          const activeLocale = ctx.locale.getSnapshot().active;

          const [catalog, setCatalog] = React.useState(null);
          const [loading, setLoading] = React.useState(true);
          const [loadError, setLoadError] = React.useState('');
          const [reloadToken, setReloadToken] = React.useState(0);
          const [installed, setInstalled] = React.useState(null);
          const [query, setQuery] = React.useState('');
          const [category, setCategory] = React.useState('all');
          const [sort, setSort] = React.useState('default');
          const [statusFilter, setStatusFilter] = React.useState('all');
          const [installedError, setInstalledError] = React.useState('');
          const [installError, setInstallError] = React.useState('');
          const [updatingName, setUpdatingName] = React.useState('');
          const [updateMessage, setUpdateMessage] = React.useState('');
          const [liveVersions, setLiveVersions] = React.useState(new Map());

          React.useEffect(() => {
            let alive = true;
            const controller = new AbortController();
            setLoading(true);
            setLoadError('');
            (async () => {
              try {
                const next = await loadCatalog(controller.signal);
                if (alive) setCatalog(next);
              } catch (error) {
                if (alive && !controller.signal.aborted) {
                  setLoadError(String(error && error.message ? error.message : error));
                }
              } finally {
                if (alive) setLoading(false);
              }
            })();
            return () => { alive = false; controller.abort(); };
          }, [reloadToken]);

          const refreshInstalled = React.useCallback(async () => {
            try {
              const answer = await callPluginManager('listBundles', [{}]);
              if (answer.ok) {
                const map = new Map();
                for (const bundle of answer.value) map.set(bundle.name, bundle);
                setInstalled(map);
                setInstalledError('');
              } else {
                setInstalledError(answer.error && answer.error.message ? answer.error.message : 'listBundles failed');
              }
            } catch (error) {
              setInstalledError(String(error && error.message ? error.message : error));
            }
          }, []);

          React.useEffect(() => {
            refreshInstalled();
            let off;
            try {
              off = ctx.remote.$on('plugin-manager/changed', () => { refreshInstalled(); });
            } catch { /* 旧版本没有该事件时退化为手动刷新 */ }
            return typeof off === 'function' ? off : undefined;
          }, [refreshInstalled]);

          /**
           * 已安装的插件，直接问 pluginManager.listVersions 有没有新版本；
           * 不再依赖随 ltmarket 打包的静态目录版本号。
           * 值：undefined=还没检查；null=查过且没有更新；{version, registry}=有更新。
           */
          const checkUpdates = React.useCallback(async (installedMap) => {
            if (!installedMap) return;
            const names = (catalog ? catalog.plugins : [])
              .filter((entry) => {
                const bundle = installedMap.get(entry.name);
                return Boolean(bundle && bundle.installed === true);
              })
              .map((entry) => entry.name);
            const next = new Map();
            if (names.length === 0) {
              setLiveVersions(next);
              return;
            }
            let cursor = 0;
            const worker = async () => {
              while (cursor < names.length) {
                const name = names[cursor];
                cursor += 1;
                try {
                  const answer = await callPluginManager('listVersions', [name, {}]);
                  if (answer.ok && answer.value && answer.value.status === 'listed') {
                    const versions = Array.isArray(answer.value.versions) ? answer.value.versions : [];
                    next.set(name, versions.length > 0
                      ? { version: versions[0].version, registry: answer.value.registry || undefined }
                      : null);
                  }
                } catch { /* 单个失败：不设值，退回目录快照的版本比较 */ }
              }
            };
            await Promise.all(Array.from({ length: Math.min(3, names.length) }, () => worker()));
            setLiveVersions(next);
          }, [catalog]);

          React.useEffect(() => {
            if (installed && catalog) checkUpdates(installed);
          }, [installed, catalog, checkUpdates]);

          const categoryList = React.useMemo(() => {
            if (!catalog) return [];
            const declared = (catalog.metadata && catalog.metadata.categories) || {};
            return Object.entries(declared).map(([id, def]) => ({
              id,
              title: localized(def && def.title, activeLocale) || id,
            }));
          }, [catalog, activeLocale]);

          const filtered = React.useMemo(() => {
            if (!catalog) return [];
            const q = query.trim().toLowerCase();
            const list = catalog.plugins.filter((entry) => {
              if (category !== 'all' && entry.metadata && entry.metadata.category !== category) return false;
              const known = Boolean(installed && installed.get(entry.name) && installed.get(entry.name).installed === true);
              if (statusFilter === 'installed' && !known) return false;
              if (statusFilter === 'uninstalled' && known) return false;
              if (!q) return true;
              const haystack = [
                entry.name,
                entry.author || '',
                JSON.stringify(entry.title || ''),
                JSON.stringify(entry.description || ''),
              ].join(' ').toLowerCase();
              return haystack.includes(q);
            });
            const next = [...list];
            if (sort === 'name') {
              next.sort((a, b) => (localized(a.title, activeLocale) || a.name).localeCompare(localized(b.title, activeLocale) || b.name));
            } else if (sort === 'newest') {
              next.sort((a, b) => ((b.versions && b.versions[0] && b.versions[0].publishTimestamp) || 0)
                - ((a.versions && a.versions[0] && a.versions[0].publishTimestamp) || 0));
            }
            return next;
          }, [catalog, query, category, sort, statusFilter, installed, activeLocale]);

          const categoryTitle = (id) => {
            const found = categoryList.find((item) => item.id === id);
            return found ? found.title : id;
          };

          const handleInstall = async (entry) => {
            setInstallError('');
            const latest = entry.versions && entry.versions[0];
            if (!latest) return;
            try {
              let chosen = latest;
              if (latest.source && latest.source.type === 'npm') {
                try {
                  const response = await loadLatestVersion(entry.name);
                  chosen = {
                    ...latest,
                    version: response.version,
                    source: { ...latest.source, registry: response.registry },
                  };
                } catch { /* 查不到最新版就退回目录里的推荐版本 */ }
              }
              const target = installTargetOf(entry, chosen);
              props.install({
                ...target,
                title: localized(entry.title, activeLocale) || entry.name,
                version: chosen.version,
              });
            } catch (error) {
              setInstallError(String(error && error.message ? error.message : error));
            }
          };

          const handleUpdate = async (entry, fallbackVersion) => {
            if (!fallbackVersion || updatingName) return;
            setUpdateMessage('');
            setUpdatingName(entry.name);
            try {
              // 先用刚才检查到的版本；再向 registry 确认一次（顺带拿到该用的 registry）
              const known = liveVersions.get(entry.name);
              let targetVersion = known && known.version ? known.version : fallbackVersion;
              let options = known && known.registry ? { registry: known.registry } : {};
              try {
                const listed = await callPluginManager('listVersions', [entry.name, {}]);
                if (listed.ok && listed.value && listed.value.status === 'listed' && listed.value.versions.length > 0) {
                  targetVersion = listed.value.versions[0].version;
                  if (listed.value.registry) options = { registry: listed.value.registry };
                }
              } catch { /* 版本列表读不到时用刚才检查到的版本 */ }
              const answer = await callPluginManager('updateBundle', [entry.name, targetVersion, options]);
              if (!answer.ok) throw new Error(answer.error && answer.error.message ? answer.error.message : 'updateBundle failed');
              await refreshInstalled();
              setUpdateMessage(t('updateDone', { name: localized(entry.title, activeLocale) || entry.name, version: targetVersion }));
            } catch (error) {
              setUpdateMessage(t('updateError', { message: String(error && error.message ? error.message : error) }));
            } finally {
              setUpdatingName('');
            }
          };

          const total = catalog ? catalog.plugins.length : 0;
          const shown = filtered.length;
          const installedCount = catalog && installed
            ? catalog.plugins.filter((entry) => installed.get(entry.name) && installed.get(entry.name).installed === true).length
            : 0;

          return h('section', { className: 'dshs-root', 'aria-label': t('title') },
            h('style', null, styles),
            h('div', { className: 'dshs-hero' },
              h('div', null,
                h('h2', { className: 'dshs-title' }, t('title')),
                h('p', { className: 'dshs-sub' }, t('subtitle')),
                catalog ? h('p', { className: 'dshs-src' }, t('sourceNote', { total })) : null,
              ),
              h('button', {
                type: 'button', className: 'dshs-btn', disabled: loading,
                onClick: () => { setReloadToken((value) => value + 1); refreshInstalled(); },
              }, loading ? t('refreshing') : t('refresh')),
            ),

            h('div', { className: 'dshs-controls' },
              h('input', {
                className: 'dshs-search', type: 'search', value: query,
                'aria-label': t('searchLabel'), placeholder: t('searchPlaceholder'),
                onChange: (event) => setQuery(event.target.value),
              }),
              h('select', {
                className: 'dshs-select', value: category, 'aria-label': t('categoryLabel'),
                onChange: (event) => setCategory(event.target.value),
              },
                h('option', { value: 'all' }, t('categoryAll')),
                categoryList.map((item) => h('option', { key: item.id, value: item.id }, item.title)),
              ),
              h('select', {
                className: 'dshs-select', value: sort, 'aria-label': t('sortLabel'),
                onChange: (event) => setSort(event.target.value),
              },
                h('option', { value: 'default' }, t('sortDefault')),
                h('option', { value: 'name' }, t('sortName')),
                h('option', { value: 'newest' }, t('sortNewest')),
              ),
              h('div', { className: 'dshs-seg', role: 'group', 'aria-label': t('statusLabel') },
                h('button', {
                  type: 'button', className: `dshs-seg-btn${statusFilter === 'all' ? ' dshs-seg-on' : ''}`,
                  onClick: () => setStatusFilter('all'),
                }, `${t('filterAll')} ${total}`),
                h('button', {
                  type: 'button', className: `dshs-seg-btn${statusFilter === 'installed' ? ' dshs-seg-on' : ''}`,
                  onClick: () => setStatusFilter('installed'),
                }, `${t('filterInstalled')} ${installedCount}`),
                h('button', {
                  type: 'button', className: `dshs-seg-btn${statusFilter === 'uninstalled' ? ' dshs-seg-on' : ''}`,
                  onClick: () => setStatusFilter('uninstalled'),
                }, `${t('filterUninstalled')} ${total - installedCount}`),
              ),
              catalog ? h('span', { className: 'dshs-count' }, t('count', { shown, total })) : null,
            ),

            loadError ? h('div', null,
              h('p', { className: 'dshs-notice', role: 'alert' }, t('loadError', { message: loadError })),
              h('button', { type: 'button', className: 'dshs-btn', onClick: () => setReloadToken((value) => value + 1) }, t('retry')),
            ) : null,

            installedError ? h('p', { className: 'dshs-notice', role: 'alert' },
              t('statusError', { message: installedError }), ' ',
              h('button', { type: 'button', className: 'dshs-btn', onClick: () => refreshInstalled() }, t('statusRetry')),
            ) : null,

            installError ? h('p', { className: 'dshs-notice', role: 'alert' }, installError) : null,

            updateMessage ? h('p', { className: 'dshs-notice', role: 'status' }, updateMessage) : null,

            loading && !catalog ? h('p', { className: 'dshs-muted' }, t('loading')) : null,

            catalog && shown === 0
              ? h('p', { className: 'dshs-empty' }, t('empty'))
              : h('div', { className: 'dshs-grid' }, filtered.map((entry) => {
                const latest = entry.versions && entry.versions[0];
                const bundle = installed ? installed.get(entry.name) : undefined;
                const isInstalled = Boolean(bundle && bundle.installed === true);
                const live = liveVersions.get(entry.name);
                let updateVersion = null;
                if (isInstalled && bundle && bundle.version) {
                  if (live) updateVersion = live.version;
                  else if (live === undefined && latest && compareVersions(latest.version, bundle.version) > 0) {
                    updateVersion = latest.version; // 检查还没回来/失败时退回目录快照
                  }
                }
                const updateAvailable = Boolean(updateVersion);
                const displayTitle = localized(entry.title, activeLocale) || entry.name;
                const description = localized(entry.description, activeLocale);
                const author = entry.author || '';
                const catId = entry.metadata && entry.metadata.category;
                return h('article', { key: entry.name, className: 'dshs-card' },
                  h('div', { className: 'dshs-card-head' },
                    h('div', { className: 'dshs-icon', 'aria-hidden': 'true' }, displayTitle.slice(0, 1).toUpperCase()),
                    h('div', { className: 'dshs-card-titles' },
                      h('h3', { className: 'dshs-name' }, displayTitle),
                      h('div', { className: 'dshs-id' }, entry.name),
                    ),
                    isInstalled ? h('span', { className: 'dshs-badge' }, t('installedBadge')) : null,
                  ),
                  description ? h('p', { className: 'dshs-desc' }, description) : null,
                  h('div', { className: 'dshs-tags' },
                    catId ? h('span', { className: 'dshs-tag' }, categoryTitle(catId)) : null,
                    author ? h('span', { className: 'dshs-tag' }, t('byAuthor', { author })) : null,
                    earliestKeywords(entry),
                  ),
                  h('div', { className: 'dshs-foot' },
                    h('span', { className: 'dshs-meta' },
                      latest ? t('version', { version: latest.version }) : '',
                      isInstalled ? ` · ${t('installedVersion', { version: (bundle && bundle.version) || (latest && latest.version) || '' })}` : '',
                    ),
                    isInstalled
                      ? h('div', { className: 'dshs-actions' },
                          updateAvailable ? h('button', {
                            type: 'button', className: 'dshs-btn dshs-btn-primary',
                            disabled: updatingName === entry.name,
                            onClick: () => handleUpdate(entry, updateVersion),
                          }, updatingName === entry.name ? t('updating') : t('updateTo', { version: updateVersion })) : null,
                          h('button', {
                            type: 'button', className: 'dshs-btn dshs-btn-outline',
                            onClick: () => props.openPackage(entry.name),
                          }, t('open')),
                        )
                      : h('button', {
                          type: 'button', className: 'dshs-btn dshs-btn-primary',
                          onClick: () => handleInstall(entry),
                        }, t('install')),
                  ),
                );
              })),
          );
        }

        function earliestKeywords(entry) {
          const keywords = entry.metadata && Array.isArray(entry.metadata.keywords) ? entry.metadata.keywords : [];
          return keywords.slice(0, 3).map((keyword) => h('span', { key: `kw:${keyword}`, className: 'dshs-tag' }, keyword));
        }

        ctx.slots.inject('plugins.tab', () => ctx.slots.register({
          name: 'plugins.tab',
          id: 'store',
          order: 30,
          label: () => t('title'),
          locale: NS,
        }, StoreTab));
      },
    };
  },
});
