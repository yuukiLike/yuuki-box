---
prev:
  link: /ai-from-scaling/07-weatherkit-mcp/
  label: 本地 Apple 天气 MCP
---

# Codex 缓存 Statusbar

用 MCP 查询输入缓存命中率。1,000 个输入 token 中有 950 个命中缓存，命中率为 95%。

## 本地工具验证

在仓库根目录安装依赖并启动 MCP Inspector。

```sh
pnpm install:mini-mcp
npx @modelcontextprotocol/inspector node examples/minimal-mcp/src/cache-stats-stdio.ts
```

连接服务后，在 Tools 中列出并调用 `get_cache_stats`。传入 `inputTokens: 1000` 和 `cachedInputTokens: 950`，预期返回 `{"hitRate":0.95}`。总输入为零时，`hitRate` 为 `null`。[TypeScript 服务](../../examples/minimal-mcp/src/cache-stats-stdio.ts)

<details>
<summary>Codex 原生状态栏</summary>

服务在 `tools/list` 中声明资源入口。Codex 刷新时用 `resources/read` 传入当前会话的用量，服务按 `thread.usage.total` 计算累计命中率并返回界面描述。刷新由 Codex 调度，无需请求模型。

示例参考 `0.171.0-alpha.13` 的实验功能 `tui_extensions_statusline`。官方模板用模拟数据返回了 `Cache 95.0%` 的界面描述，真实会话渲染待验证。[状态栏模板](https://github.com/openai/codex/blob/rust-v0.171.0-alpha.13/codex-rs/skills/src/assets/samples/create-statusline/SKILL.md) · [用量数据结构](https://github.com/openai/codex/blob/rust-v0.171.0-alpha.13/codex-rs/tui/src/chatwidget/statusline_state/usage.rs)

</details>

<details>
<summary>面试自测</summary>

- Codex 宿主、MCP Client 和本地 Server 各负责什么？
- `tools/call` 与 `resources/read` 在这个案例中分别由谁发起？
- 哪些请求属于 MCP 标准，哪些状态快照与渲染约定属于 Codex？

</details>
