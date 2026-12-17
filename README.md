# ltmarket

**ltmarket** 是 DeepSeek Harness（DSH）的一个插件商店：在「插件」页新增一个 **ltmarket** 标签页，浏览、搜索、分类筛选插件，并一键调起 DSH 自带的安装对话框。兼容 DSH **0.2** 与 **0.3**。

## 安装

- 应用内：**插件 → 添加插件** → 输入 `ltmarket` → **安装** → **立即启用**。
- 命令行（把 profile 换成你要安装的 profile，例如 `desktop`）：

  ```sh
  dsh plugin --profile desktop add ltmarket
  ```

> 请用 npm 安装。不要用旧的 `github:Mhers12/ltmarket` 地址——那样 profile 里记录的依赖来源会是 github，后续更新也会走 GitHub。

安装后在左侧边栏打开 **插件**，顶部就有 **ltmarket** 标签页。

## 功能

- **ltmarket 标签页**（`plugins.tab` 槽位）：「已安装」「发现」之后的第三个标签。
- **内置目录**：44 个条目 —— 40 个按下载热度精选的社区插件（`dsh-plugin-catalog` 2026-12-16 快照），加上 **4 个自写插件**（都从 npm 安装）：
  - **DSH 浏览器**（`@tmhers/dsh-browser-agent`）
  - **云效 MCP**（`@tmhers/dsh-yunxiao`）
  - **金价查询**（`@tmhers/dsh-gold-ticker`）
  - **ltmarket 商店**（`ltmarket`，商店自己也收录在目录里）
- **已安装状态区分**：
  - 卡片右上角有绿色「已安装」徽章；底部按钮变成「查看」（跳到已安装详情页）而不是「安装」；
  - 顶部有分段筛选：**全部 / 已安装 / 未安装**，并带各自数量；
  - 已安装状态来自 `remote.pluginManager.listBundles({})`，并订阅 `plugin-manager/changed` 自动刷新；读取失败时会显示原因并可重试。
- **搜索 / 分类 / 排序**：按名称、描述、作者搜索；按分类筛选；排序（推荐=下载热度、名称、最新发布）。
- **安装**：点「安装」→ 调 `plugins.tab` 的 owner prop `install({ spec, title, version })` → 打开 DSH 自带的安装确认/进度对话框（与「发现」页同一条链路）。
- **更新**：已安装的插件若目录里的版本更新（`compareVersions(latest, installed) > 0`），卡片上会出现「**更新到 vX**」按钮 → 先 `pluginManager.listVersions` 确认版本和 registry → 再 `pluginManager.updateBundle(name, version, { registry })`，成功后刷新已安装状态。ltmarket 自己也在目录里，同样能升级。

## 架构

| 层 | 文件 | 作用 |
|---|---|---|
| Host | [index.js](./index.js) | `connection.fetch.register('/api/ltmarket/catalog')` 提供目录 JSON |
| Client | [client.js](./client.js) | 注册 `plugins.tab`（id `ltmarket`，order 30），渲染商店 UI |
| 数据 | [catalog.json](./catalog.json) | 目录（DSH market index format 1 + 少量扩展） |
| 自写插件 | npm `@tmhers/dsh-*` | `@tmhers/dsh-browser-agent`、`@tmhers/dsh-yunxiao`、`@tmhers/dsh-gold-ticker` |

### 目录格式

`catalog.json` 基于 DSH 的 **plugin market index format 1**（`format: 1`、`title`/`description`、`metadata.categories`、`plugins[].versions[]`）。每个版本的 `source`：

| `source.type` | 字段 | 安装 spec |
|---|---|---|
| `npm` | （可带 `registry`） | `name@version` |
| `git` | `url`、`commit`、可选 `path` | `git+url#commit&path:/...` |
| `tarball`（ltmarket 扩展） | `url`（https `.tgz`） | 原样 URL |
| `path`（ltmarket 扩展，仅本机） | `path`（绝对路径） | 原路径 |

44 个条目现在全部使用 `npm` 来源（`tarball` / `path` 仍是兼容支持的扩展来源，便于以后放本地或直链包）。

## 兼容 DSH 0.2 与 0.3

- client api 的参数个数在 0.3 和 0.2 不一样（例如 `listBundles` 在 0.3 是 0 个参数、0.2 是 1 个 options）：ltmarket 把 `listBundles` / `listVersions` / `updateBundle` 都走同一个兼容层——先按完整签名调用，遇到 `expected N argument(s)` 就按提示减少参数重试。
- `engines.dsh` 同时接受 0.2.x 与 0.3.x 的 prerelease：`>=0.2.0-rc.2 || >=0.2.1-rc.2 || >=0.2.2-rc.1 || >=0.3.0-rc.2`。
- 插件管理器事件 `plugin-manager/changed` 的订阅做了异常兜底：旧版没有该事件时会退化为手动刷新。

> ⚠️ 云效 MCP 依赖 Host 的 `mcpManager` 服务。这个服务最早出现在 **DSH 0.2.2-rc.2** 的 web-app 里；0.2.0/0.2.1 的 profile 没有它，装云效会停在 `pending (waiting for service: mcpManager)`。把 DSH 升到 0.2.2-rc.2+ 或 0.3 就能用。云效包的 `engines.dsh` 已收紧为 `>=0.2.2-rc.2 || >=0.3.0-rc.2`。

## 改目录 / 加插件

直接编辑 [catalog.json](./catalog.json) 即可：

- 新分类要先在 `metadata.categories` 里声明：`{ "id": { "title": { "en": "…", "zh": "…" } } }`；
- 每个插件需要 `name`、`versions[]`（`version`、`publishTimestamp`（Unix 秒）、`source`）；
- `title` / `description` 用 `{ en, zh }`（中英双语）；
- 想上架自己的插件：把包发到 npm 后，在 `plugins[]` 加一条 `npm` 来源条目（`publishTimestamp` 用发布时间）；直链包也可以用 `tarball` 来源。

## 来源与许可

- 那 40 个社区条目来自 [dsh-plugin-catalog](https://www.npmjs.com/package/dsh-plugin-catalog)（CC0-1.0，版本 `2026.1216.35893`），按下载热度取前 40 个有 npm 安装源的条目。
- ltmarket 代码：MIT（见 [LICENSE](./LICENSE)）。

## 已知限制

- 目录是固定快照，不联网更新；刷新按钮只是重新读取本地目录。
- 没有详情页、截图、收藏、可点选的版本列表、AI 搜索。
- 安装/冲突/卸载都交给 DSH 自己的插件管理；卸载请到「已安装」页。
