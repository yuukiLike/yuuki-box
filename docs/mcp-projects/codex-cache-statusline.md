# Codex 缓存命中率状态栏

输入缓存命中率等于缓存命中的输入 token 数除以总输入 token 数。本案例用同一个计算练习两种 MCP 交互。聊天工具可以查询命中率，Codex 原生状态栏也可以读取并显示它。以 1,000 个输入 token 和 950 个缓存 token 为样本，目标输出为 `Cache 95.0%`。

**大概用时** 约 50–90 分钟。本地工具约 20–30 分钟，原生状态栏接入约 30–60 分钟，CLI 安装或升级时间另计。

## 接入顺序

1. **本地工具。** 用 TypeScript 实现通过 `stdio` 通信的 `get_cache_stats`，接收两个 token 数并返回比例。用 MCP Inspector 通过 `tools/list` 查看工具的 `inputSchema`，再用 `tools/call` 检查返回值。样本应返回 `0.95`，总输入为零时返回 `null`。[MCP TypeScript 工具示例](https://ts.sdk.modelcontextprotocol.io/v2/get-started/first-server)
2. **原生状态栏。** 在 `tools/list` 中声明状态栏资源入口。刷新时，Codex 通过其 MCP Client 发出 `resources/read`，把当前会话的用量快照传给服务。服务返回 JSON 界面树，由 Codex 渲染。刷新由宿主驱动，无需额外请求模型。首版使用 `thread.usage.total` 计算会话累计命中率。接入以 `0.171.0-alpha.13` 中的实验功能 `tui_extensions_statusline` 为参考。[Codex 状态栏模板](https://github.com/openai/codex/blob/rust-v0.171.0-alpha.13/codex-rs/skills/src/assets/samples/create-statusline/SKILL.md) · [用量数据结构](https://github.com/openai/codex/blob/rust-v0.171.0-alpha.13/codex-rs/tui/src/chatwidget/statusline_state/usage.rs)

## 验证范围

已用官方模板和模拟数据验证 `stdio` 握手、入口发现与资源读取，资源返回了 `Cache 95.0%` 的界面描述。TypeScript 工具与真实会话中的原生显示待实现和验证。

<details>
<summary>面试自测</summary>

- Codex 宿主、MCP Client 和本地 Server 各负责什么？
- `tools/call` 与 `resources/read` 在这个案例中分别由谁发起？
- 哪些请求属于 MCP 标准，哪些状态快照与渲染约定属于 Codex？

</details>
