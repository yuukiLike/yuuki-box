# MCP 工具调用与资源读取

Codex 是宿主应用（Host），内置的 Client 向 `cache-stats` 服务（Server）发请求。**请求方法决定执行哪段代码。**

<div class="heading-alias" id="先分清你hostclientserver" aria-hidden="true"></div>

## 同一服务的两条路径

- **调用工具**　`tools/list` 找到 `get_cache_stats`。`tools/call` 传入两个计数，服务返回 `hitRate`。
- **刷新页脚**　Codex 从工具描述的 `_meta` 取得 `resourceUri`。选中提供方后，按这个地址发 `resources/read`，由资源回调生成页脚。刷新无需执行 `tools/call`。

页脚地址和快照是 Codex 的扩展约定。标准 MCP 负责发现工具、传递参数和读取资源。

<details>
<summary>两处 _meta 分别由谁发送？</summary>

[![服务在工具描述中给出页脚 URI，Codex 在读取请求中附上当前对话快照。](../../site/public/diagrams/mcp-projects/codex-statusline-resource-binding.svg)](../../site/public/diagrams/mcp-projects/codex-statusline-resource-binding.svg)

[工具注册与资源回调](../../examples/mcp/codex-cache-statusline/src/cache-stats-stdio.ts) · [Codex 页脚入口](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/skills/src/assets/samples/create-statusline/SKILL.md)

</details>

<details>
<summary>在本地用 LabX 查看真实报文</summary>

先在本仓库[编译缓存服务](../mcp-projects/README.md#登记服务)。进入 [MCP Box 的 packages/mcp-labx](https://github.com/yuukiLike/mcp-box/tree/main/packages/mcp-labx)，把下面的脚本路径换成编译产物的绝对路径。

```sh wrap
pnpm install
pnpm start --stdio node /absolute/path/to/yuuki-box/examples/mcp/codex-cache-statusline/dist/src/cache-stats-stdio.js
```

1. 选择「标准流」，在「能力目录」查看工具的 `_meta`。
2. 调用 `get_cache_stats`，传总输入 200、命中 100。在「消息记录」按 `id` 配对请求和响应。
3. 点「读取页脚」。LabX 使用独立连接，没有 Codex 对话快照，此时应看到 `CH —`。

</details>

<details>
<summary>连接、传输与报错</summary>

- 本机 stdio 用标准输入输出传递 JSON-RPC，日志写入 stderr。远程 Streamable HTTP 可返回 JSON 或 SSE。
- 先核对协议版本。2026-07-28 可用 `server/discover` 查询服务信息，2025-11-25 使用 `initialize` 和 `notifications/initialized`。
- JSON-RPC `error` 表示协议错误。工具返回 `isError: true` 表示执行出错。`hitRate: null` 表示总输入为零，调用已完成。

[服务发现](https://modelcontextprotocol.io/specification/2026-07-28/server/discover) · [旧版初始化](https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle) · [传输](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports) · [工具错误](https://modelcontextprotocol.io/specification/2026-07-28/server/tools#error-handling)

</details>

<details>
<summary>宿主应用与服务的连接图</summary>

[![宿主应用内的每个 Client 连接一个 Server。应用决定哪些工具可调用，服务负责执行。](../../site/public/diagrams/ai-communication/mcp-roles-platforms.svg)](../../site/public/diagrams/ai-communication/mcp-roles-platforms.svg)

[MCP 架构](https://modelcontextprotocol.io/docs/learn/architecture) · [工具权限](../agent-engineering/02-mcp-policy.md)

</details>
