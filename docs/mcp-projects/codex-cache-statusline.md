# Codex 缓存状态栏

[Codex CLI 0.171.0](https://github.com/openai/codex/releases/tag/rust-v0.171.0) 支持在原生状态栏选择自定义 MCP 提供方，默认未开启。本例显示当前线程的**已缓存输入 token ÷ 总输入 token**，不是上下文占用率，也不是费用折扣。

## 在 Codex 登记服务

需要 Node.js ≥22.22、pnpm 11.14 和支持实验功能的 Codex CLI。本例在 `0.171.0` 验证。在仓库根目录运行：

```sh
pnpm mcp:codex-cache-statusline:install
pnpm mcp:codex-cache-statusline:build
codex mcp add cache-stats -- \
  "$(command -v node)" \
  "$PWD/examples/mcp/codex-cache-statusline/dist/src/cache-stats-stdio.js"
codex mcp get cache-stats
```

已登记过 `cache-stats` 时，用同名命令更新路径。核对 `args` 指向上面编译的文件；`enabled` 仅表示已登记。[Codex MCP 配置](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)

## Codex 原生状态栏

![实验功能开关。--enable 仅本次启动生效，features enable 写入 config.toml，后续启动读取。](../../site/public/diagrams/mcp-projects/codex-statusline-feature.svg)

在交互终端临时开启。

```sh
codex --enable tui_extensions_statusline
```

要在后续启动时也启用，运行 `codex features enable tui_extensions_statusline`，之后直接运行 `codex`。[Codex CLI 参考](https://learn.chatgpt.com/docs/cli/reference)

打开 `/statusline` → **Choose a status line provider** → **输入缓存命中率**，按 `Esc` 回到会话。提供方替换默认状态栏，不是追加一项。选择 **Default status line** 可恢复。

没有用量时显示 `Cache —`。收到用量后，有输入但零命中显示 `Cache 0.0%`；累计输入 1,000、缓存读取 950 时显示 `Cache 95.0%`。

**验证边界：** 在 `0.171.0` 的独立本地配置中选中本服务，使用模拟响应验证了真实 CLI 页脚从 `Cache —` 更新为 `Cache 95.0%`。未调用付费模型，未核对真实账号用量。

<details>
<summary>协议与故障排查</summary>

- Codex 通过 `tools/list` 发现入口，再通过 `resources/read` 传入线程快照；[服务端](../../examples/mcp/codex-cache-statusline/src/cache-stats-stdio.ts)从 `thread.usage.total` 取两项用量，返回 JSON 字符串。刷新不调用模型。
- 快照还可含工作目录、线程名等元数据，只注册可信服务。本例不保存快照、不读取会话记录，也不联网。
- `/mcp` 显示 `unknown (1 tool)` 时，`unknown` 指当前会话的连接状态暂缺，`1 tool` 是工具清单的数量。[状态显示逻辑](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tui/src/history_cell/mcp.rs#L668-L707)
- `stdin is not a terminal` 表示标准输入没有接到终端。在交互式 shell 提示符直接运行启动命令。
- 看不到提供方时检查功能开关、启动路径及 Codex 配置目录。渲染失败可按 `F2` 看警告；修复后重新选择提供方。

`0.171.0` 源码：[状态栏模板](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/skills/src/assets/samples/create-statusline/SKILL.md) · [用量结构](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tui/src/chatwidget/statusline_state/usage.rs)

</details>

## 本地工具验证

`pnpm mcp:codex-cache-statusline:check` 运行[协议测试](../../examples/mcp/codex-cache-statusline/tests/cache-statusline.test.ts)，用模拟线程用量检查资源响应，不需要 Codex 会话。

### 在 Pi 登记缓存查询工具

编译后在仓库根目录运行。

```bash
pi mcp add cache-stats -- \
  "$(command -v node)" "$PWD/examples/mcp/codex-cache-statusline/dist/src/cache-stats-stdio.js"
```

在 Pi 中可调用 `get_cache_stats`。传入 `inputTokens: 1000`、`cachedInputTokens: 950`，核对 `hitRate: 0.95`。

<details>
<summary>用 MCP Inspector 单独检查计算结果</summary>

```sh
npx @modelcontextprotocol/inspector node examples/mcp/codex-cache-statusline/dist/src/cache-stats-stdio.js
```

在 Tools 中调用 `get_cache_stats`：`inputTokens: 1000`、`cachedInputTokens: 950` 应返回 `{"hitRate":0.95}`。总输入为零时返回 `{"hitRate":null}`。这些数字来自手动输入，不是实时会话用量。

</details>

## 其他实现方案

<details>
<summary>按用途选择数据入口</summary>

- **只要原生页脚：** 直接用本例；不需要通用 MCP 查询工具时，可改[官方 Python 模板](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/skills/src/assets/samples/create-statusline/assets/statusline.py)的 `render()`，不必引入 Node.js SDK。`/statusline` 的 **Create a custom status line** 也可起草提供方。
- **记录各次请求：** 用下方 `PostModelRequest`，观察缓存何时失效、重试是否命中。Hook 不会修改原生页脚；不必用 `Stop` 再解析会话记录。
- **只统计一次脚本任务：** 新会话用 [`codex exec --json`](https://learn.chatgpt.com/docs/cli/reference#codex-exec)，取 `turn.completed` 里的 `usage.cached_input_tokens` 和 `usage.input_tokens`。无需注册 MCP 或 hook；恢复会话时不要把累计快照当作单轮增量。[0.171.0 的取值逻辑](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/exec/src/event_processor_with_jsonl_output.rs)
- **自建工作台：** 连接处理目标线程的 [App Server](https://learn.chatgpt.com/docs/app-server#turn-events)，消费 `thread/tokenUsage/updated`。用 `tokenUsage.total.cachedInputTokens` 与 `tokenUsage.total.inputTokens` 更新界面，而不是再次累加；需要最近一次用量时读 `last`。[事件结构](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/app-server-protocol/schema/json/v2/ThreadTokenUsageUpdatedNotification.json)

同一份模拟用量在 `0.171.0` 的 Hook、`exec --json` 和 App Server 中均读到 950／1,000。

</details>

<details id="cache-usage-hook">
<summary>PostModelRequest：记录缓存用量</summary>

`PostModelRequest` 在每次模型请求尝试后触发。一轮可有多次请求和重试；回调上的 `token_usage` 只对应这次尝试，可能为 `null`。[0.171.0 事件结构](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/hooks/schema/generated/model-request.command.input.schema.json)

在 Codex 配置目录（默认 `~/.codex`）创建 `cache-usage.mjs`。示例只记录正常采样完成且有有效用量的尝试，不存提示词、回复或会话路径。

```js
import { appendFileSync, readFileSync } from 'node:fs';

const event = JSON.parse(readFileSync(0, 'utf8'));
const { input_tokens, cached_input_tokens } = event?.token_usage ?? {};
if (event?.hook_event_name === 'PostModelRequest'
    && event.kind === 'sampling' && event.status === 'completed'
    && Number.isSafeInteger(input_tokens) && input_tokens > 0
    && Number.isSafeInteger(cached_input_tokens)
    && cached_input_tokens >= 0 && cached_input_tokens <= input_tokens) {
  const { thread_id, request_id, attempt_number } = event;
  const row = { thread_id, request_id, attempt_number, input_tokens, cached_input_tokens };
  appendFileSync(new URL('./cache-usage.jsonl', import.meta.url), JSON.stringify(row) + '\n', { mode: 0o600 });
}
```

将配置合并到同目录的 `hooks.json`，替换脚本绝对路径。保留其他事件，避免重复注册。

```json
{
  "hooks": {
    "PostModelRequest": [{
      "hooks": [{
        "type": "command",
        "command": "node \"/absolute/path/to/cache-usage.mjs\"",
        "async": true,
        "timeout": 5
      }]
    }]
  }
}
```

重开 Codex，在 `/hooks` 审核并信任此定义。发送一条请求，查看脚本同目录的 `cache-usage.jsonl` 是否新增用量；验证后可移除注册。异步写入不阻塞模型请求，不保证退出前全部落盘。[Hook 信任与加载](../agent-engineering/hooks.md#codex脚本复用加载与信任)

tmux 状态栏或系统菜单栏可读这份日志，按线程筛选，不把最后一条记录当作当前 TUI 线程。汇总时按线程、请求 ID 和尝试序号去重，先分别加总输入与缓存计数，再相除。本例过滤失败和压缩，不等同于原生线程统计或账单。

</details>
