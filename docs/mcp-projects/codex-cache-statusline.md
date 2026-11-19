---
prev:
  link: /ai-from-scaling/07-weatherkit-mcp/
  label: 本地 Apple 天气 MCP
---

# Codex 缓存 Statusbar

[缓存服务](../../examples/codex-cache-statusline/src/cache-stats-stdio.ts)根据 Codex 传来的当前线程累计用量，计算**已缓存输入 token ÷ 总输入 token**。它衡量输入复用率，不是上下文占用率。

**版本限制：** 本机 `codex-cli 0.170.0` 的状态栏只能选择内置项目。下面的协议测试验证了服务返回的文本，未验证真实 CLI 页脚渲染。

## 在 Codex 登记服务

需要 Node.js ≥22.22、pnpm 11.14 和 Codex CLI。在仓库根目录运行：

```sh
pnpm install:codex-cache-statusline
pnpm build:codex-cache-statusline
codex mcp add cache-stats -- \
  "$(command -v node)" \
  "$PWD/examples/codex-cache-statusline/dist/src/cache-stats-stdio.js"
codex mcp get cache-stats
```

已登记过 `cache-stats` 时，用同名命令更新路径。核对 `args` 指向上面编译的文件；`enabled` 仅表示已登记。[Codex MCP 配置](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)

## Codex 原生状态栏

在支持实验状态栏提供方的 CLI 中启动新会话：

```sh
codex --enable tui_extensions_statusline
```

打开 `/statusline` → **Choose a status line provider** → **输入缓存命中率**。实验提供方会替换默认状态栏，不是追加一项。

Codex 从 `tools/list` 发现状态栏入口，刷新时通过 `resources/read` 传入 `thread.usage.total`，无需调用模型。缓存读取 950、总输入 1,000 时，服务返回 `Cache 95.0%`；有输入但零命中返回 `Cache 0.0%`；无有效用量返回 `Cache —`。

协议参考 `0.171.0-alpha.13` 的[状态栏模板](https://github.com/openai/codex/blob/rust-v0.171.0-alpha.13/codex-rs/skills/src/assets/samples/create-statusline/SKILL.md)与[用量结构](https://github.com/openai/codex/blob/rust-v0.171.0-alpha.13/codex-rs/tui/src/chatwidget/statusline_state/usage.rs)。

## 本地工具验证

`pnpm check:codex-cache-statusline` 运行[协议测试](../../examples/codex-cache-statusline/tests/cache-statusline.test.ts)，用模拟线程用量检查资源响应，不需要 Codex 会话。

<details>
<summary>用 MCP Inspector 单独检查计算结果</summary>

```sh
npx @modelcontextprotocol/inspector node examples/codex-cache-statusline/dist/src/cache-stats-stdio.js
```

在 Tools 中调用 `get_cache_stats`：`inputTokens: 1000`、`cachedInputTokens: 950` 应返回 `{"hitRate":0.95}`。总输入为零时返回 `{"hitRate":null}`。这些数字来自手动输入，不是实时会话用量。

</details>

<details>
<summary>面试自测</summary>

- Codex 宿主、MCP Client 和本地 Server 各负责什么？
- `tools/call` 与 `resources/read` 在这个案例中分别由谁发起？
- 哪些请求属于 MCP 标准，哪些状态快照与渲染约定属于 Codex？

</details>
