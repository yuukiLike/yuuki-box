# Codex 缓存状态栏

<figure class="statusline-preview">
  <figcaption>Codex CLI 状态栏 · Catppuccin Mocha · 会话用量快照</figcaption>
  <div class="statusline-preview-surface">
    <div class="statusline-preview-row" data-provider="native">
      <span class="statusline-preview-label">原生状态栏</span>
      <samp>
        <span data-color="status-model">GPT-6.2-Sol max ultrafast</span>
        <span data-color="status-usage">Context 16% used</span>
        <span data-color="status-usage">Context 84% left</span>
        <span data-color="status-usage">792K used</span>
        <span data-color="status-usage">48.7M in</span>
        <span data-color="status-usage">219K out</span>
        <span data-color="status-mode">Default</span>
        <span data-color="status-mode">Ultrafast</span>
        <span data-color="status-state">Ready</span>
      </samp>
    </div>
    <div class="statusline-preview-row" data-provider="mcp">
      <span class="statusline-preview-label">接入 cache-stats 后</span>
      <samp>
        <span data-color="status-mode">Ultrafast</span>
        <span data-color="status-usage" class="statusline-preview-ch">CH93.9%</span>
        <span data-color="status-model">GPT-6.2-Sol max</span>
        <span data-color="status-usage">Context 16% used</span>
        <span data-color="status-usage">Context 84% left</span>
        <span data-color="status-usage">792.4K used</span>
        <span data-color="status-usage">48.7M in</span>
        <span data-color="status-usage">218.8K out</span>
        <span class="statusline-preview-states"><span data-color="status-mode">Default</span> <span data-color="status-state">Ready</span></span>
      </samp>
    </div>
  </div>
</figure>

**`CH93.9%` 是最近一次采样的输入缓存命中率。** 缓存读取量除以总输入量，即 `79,616 ÷ 84,756 ≈ 93.9%`。

- **原生栏**的字段可在 `/statusline` 中选择。`Context` 显示上下文窗口占用或剩余比例。`in`、`out` 是线程累计输入、输出，`used` 是累计输入减去缓存读取再加输出。显示缓存读写量或命中率需要自定义提供方。
- **`K`、`M`** 分别表示千和百万，少于 1,000 个 token 时直接显示原数。累计输出 218,767 个 token，原生栏取整为 `219K out`，`cache-stats` 保留一位小数，显示 `218.8K out`。
- **缓存计数**来自 Responses API 的 `usage`。`input_tokens` 是总输入量，`input_tokens_details.cached_tokens` 是其中从缓存读取的数量。提示词缓存复用输入前缀，每次请求重新生成输出。

## 在 Codex 登记服务

本例在 Codex CLI 0.171.0 验证，需 Node.js ≥22.22 和 pnpm 11.14。在仓库根目录运行。[Codex CLI 0.171.0 发布说明](https://github.com/openai/codex/releases/tag/rust-v0.171.0)

```sh
pnpm mcp:codex-cache-statusline:install
pnpm mcp:codex-cache-statusline:build
codex mcp add cache-stats -- \
  "$(command -v node)" \
  "$PWD/examples/mcp/codex-cache-statusline/dist/src/cache-stats-stdio.js"
codex mcp get cache-stats
```

用 `codex mcp get` 核对 `args` 指向编译后的脚本。已登记过 `cache-stats` 时，用同名命令更新路径。[Codex MCP 配置](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)

### 登记用量 Hook

将定义合并到本机 Codex 配置目录的 `hooks.json`，保留已有事件。填入 Node.js 和编译后的 `dist/src/latest-model-usage.js` 的绝对路径。

```json
{
  "hooks": {
    "PostModelRequest": [{
      "hooks": [{
        "type": "command",
        "command": "\"/absolute/path/to/node\" \"/absolute/path/to/latest-model-usage.js\"",
        "timeout": 5
      }]
    }]
  }
}
```

## 启用并选择提供方

在交互终端开启 **Custom status line** 并启动 Codex。

```sh
codex --enable tui_extensions_statusline
```

<details class="command-notes">
<summary>命令解析</summary>

`--enable` 仅本次启动生效。运行 `codex features enable tui_extensions_statusline` 可写入 `config.toml`，后续直接运行 `codex`。[Codex CLI 参考](https://learn.chatgpt.com/docs/cli/reference)

</details>

1. 在 `/hooks` 审核并信任上一步登记的用量 Hook。[Hook 信任与加载](../agent-engineering/hooks.md#codex脚本复用加载与信任)
2. 在 `/statusline` 选 **Choose a status line provider**，再选 **输入缓存命中率**，按 `Esc` 返回会话。
3. 发送请求并检查状态栏的 `CH`。

当前线程有缓存读写记录时，最近一次采样零命中显示 `CH0.0%`。缺少有效采样用量或缓存读写记录时显示 `CH —`。

这个提供方固定显示 `CH`。在提供方菜单选 **Default status line** 可恢复原生状态栏。

## 状态栏数据流

TUI 把已选字段与线程数据一起发给 `cache-stats`。用量 Hook 另存单次采样的缓存计数。`renderFooter` 按线程 ID 把两路数据拼成状态栏。[查看 SVG 原图](../../site/public/diagrams/mcp-projects/codex-cache-statusline.svg)

[![TUI 经 App Server 读取 MCP 资源。用量 Hook 按线程记录最近采样。renderFooter 合并快照和采样，MCP 回调返回 UI 树。图中列出自定义状态栏十项字段及其来源。](../../site/public/diagrams/mcp-projects/codex-cache-statusline.svg)](../../site/public/diagrams/mcp-projects/codex-cache-statusline.svg "查看 SVG 原图")

### Codex 读取机制

1. **TUI 发现提供方。** `cache-stats` 用 `registerTool` 声明入口。TUI 从 `tools/list` 返回的工具元数据 `_meta["openai/ui"].entrypoints` 找到 `statusline` 的 `resourceUri`。在 `/statusline` 选定后，TUI 将服务名和工具名保存到 `tui.status_line_provider`。[提供方模板](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/skills/src/assets/samples/create-statusline/SKILL.md) · [选择保存逻辑](https://github.com/openai/codex/pull/61212)
2. **TUI 组装读取请求。** 每次读取前，TUI 将 `tui.status_line` 已选字段写入快照的 `config.statusline_items`，将当前线程数据写入 `thread`。TUI 调用 App Server 的 `mcpServer/resource/read`，传入 `threadId`、`server`、`uri` 和请求 `_meta`。快照放在请求 `_meta` 的 `com.openai/codex-statusline-state` 键下。[快照源码](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tui/src/chatwidget/statusline_state.rs) · [读取请求源码](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tui/src/statusline_provider.rs#L185-L208)
3. **App Server 转发给 MCP。** App Server 用 `threadId` 和 `server` 定位 MCP 连接，向 `cache-stats` 调用 `resources/read`，转发 `uri` 和 `_meta` 中的快照。[App Server 转发说明](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/app-server/README.md#L149-L155) · [MCP 资源读取](https://modelcontextprotocol.io/specification/2025-11-25/server/resources#reading-resources)
4. **TUI 校验并渲染。** App Server 转回资源响应。TUI 校验响应中只有一个文本资源，且 URI 与声明一致、类型为 `application/json`，再解析 UI 树并按主题渲染。每次读取限时 1 秒，成功后等 1 秒再读。读取失败时会停读并提示，可在 `/statusline` 重选提供方。线程、提供方或工作目录变化时，TUI 丢弃旧结果。[响应校验](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tui/src/chatwidget/statusline_reader/resource.rs) · [读取循环](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tui/src/chatwidget/statusline_reader.rs)

### 本例如何生成状态栏

Codex 读取流式事件 `response.completed` 中的 `response.usage`，把总输入、缓存读取和缓存写入分别映射为 `input_tokens`、`cached_input_tokens` 和 `cache_write_input_tokens`。[Codex 用量字段映射](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/codex-api/src/sse/responses.rs#L116-L148)

每次模型请求尝试后，`PostModelRequest` 通过标准输入把 `thread_id` 和 `token_usage` 交给 Hook。脚本只处理采样事件，用这三项计数覆盖 `~/.codex/cache-statusline/` 下对应线程的 `<thread_id>.json`。用量缺失或无效时写入 `null`。[事件结构](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/hooks/schema/generated/model-request.command.input.schema.json) · [Hook 源码](../../examples/mcp/codex-cache-statusline/src/latest-model-usage.ts)

收到 `resources/read` 时，MCP SDK 按 URI 调用 `registerResource` 注册的回调。回调从 `mcpReq._meta` 提取快照，作为 `state` 传给 `renderFooter`。[资源回调源码](../../examples/mcp/codex-cache-statusline/src/cache-stats-stdio.ts:131)

```ts
const snapshotKey = 'com.openai/codex-statusline-state';
const footer = await renderFooter(mcpReq._meta?.[snapshotKey]);
```

`renderFooter` 校验快照，用 `thread.id` 读取同一线程的采样文件来计算 `CH`。其他字段从 `thread` 取值，由 `config.statusline_items` 指定选项和顺序。回调把生成的 UI 树序列化到 `contents[0].text`，并附上原 URI 和 `application/json`。[字段组装源码](../../examples/mcp/codex-cache-statusline/src/cache-stats-stdio.ts:52)

### 复算累计用量

`used`、`in` 和 `out` 来自 `thread.usage.total`。总输入含普通输入、缓存读取和缓存写入。这份快照的累计输入为 48,658,925 个 token，其中 48,085,248 个从缓存读取，累计输入缓存命中率为 **98.82%**。[Codex 用量快照](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tui/src/chatwidget/statusline_state/usage.rs)

`used` 从累计输入扣除缓存读取，余下 573,677 个 token。再加上 218,767 个输出，合计 792,444。原生栏显示 `792K used`，`cache-stats` 显示 `792.4K used`。

## 验证与排查

`pnpm mcp:codex-cache-statusline:check` 用模拟请求验证 Hook、线程隔离、舍入和主题色。[协议测试](../../examples/mcp/codex-cache-statusline/tests/cache-statusline.test.ts)

<details>
<summary>状态栏排查</summary>

- 找不到提供方时，检查 `tui_extensions_statusline` 是否启用、MCP 启动路径和 Codex 配置目录。
- 已知有缓存命中且仍显示 `CH —` 时，在 `/hooks` 核对用量 Hook 是否已信任。
- 状态栏报错时，按 `F2` 查看警告。
- `/mcp` 显示 `unknown (1 tool)` 时，`unknown` 指当前会话的连接状态暂缺，`1 tool` 是工具清单的数量。[状态显示逻辑](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tui/src/history_cell/mcp.rs#L668-L707)
- `stdin is not a terminal` 表示标准输入没有接到终端。在交互式 shell 提示符直接运行启动命令。

</details>

## 选读

<details>
<summary>字段顺序与主题色</summary>

`fast-mode` 已选且有值时，速度排在 `CH` 前，例如 `Ultrafast  CH93.9%`。其余有值的受支持字段按 `tui.status_line` 排列。`CH` 沿用 Pi 页脚的一位小数精度。[Pi 页脚实现](https://github.com/earendil-works/pi/blob/v1.5.0/packages/coding-agent/src/modes/interactive/components/footer.ts)

自定义状态栏按 `status-model`、`status-usage` 等名称取主题色。原生状态栏会降低饱和度，并按终端背景调整对比度。

<small>[自定义状态栏取色](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tui/src/ui_tree/theme.rs#L87-L104) · [原生状态栏配色](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tui/src/bottom_pane/status_line_style.rs#L148-L165)</small>

</details>

<details>
<summary>在 Pi 或 MCP Inspector 调用计算工具</summary>

在 Pi 登记服务。

```bash
pi mcp add cache-stats -- \
  "$(command -v node)" "$PWD/examples/mcp/codex-cache-statusline/dist/src/cache-stats-stdio.js"
```

或启动 MCP Inspector。

```sh
npx @modelcontextprotocol/inspector node examples/mcp/codex-cache-statusline/dist/src/cache-stats-stdio.js
```

在 Pi 中调用 `get_cache_stats`，或在 Inspector 的 Tools 面板中调用。传入开头快照的最近一次采样值。

```json
{
  "inputTokens": 84756,
  "cachedInputTokens": 79616
}
```

工具返回 `{"hitRate":0.9393553258766341}`，按状态栏精度显示为 `CH93.9%`。两个参数都为零时返回 `{"hitRate":null}`。

</details>

<details>
<summary>其他用量入口</summary>

- **自定义页脚字段。** 可修改官方 Python 模板的 `render()`，或用 `/statusline` 的 **Create a custom status line** 起草提供方。[官方模板](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/skills/src/assets/samples/create-statusline/assets/statusline.py)
- **记录各次采样。** 用下方的 `PostModelRequest` 日志示例观察缓存命中变化。
- **统计一次脚本任务。** 在新会话运行 `codex exec --json`，取 `turn.completed` 里的 `usage.cached_input_tokens` 和 `usage.input_tokens`。恢复会话时，这两项为累计快照。[0.171.0 的取值逻辑](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/exec/src/event_processor_with_jsonl_output.rs)
- **自建工作台。** 连接处理目标线程的 App Server，订阅 `thread/tokenUsage/updated`，用 `tokenUsage.total` 更新累计用量，用 `last` 读取最近一次用量。[事件结构](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/app-server-protocol/schema/json/v2/ThreadTokenUsageUpdatedNotification.json)

同一份模拟用量在 `0.171.0` 的 Hook、`exec --json` 和 App Server 中均读到 950／1,000。

</details>

<details id="cache-usage-hook">
<summary>用 PostModelRequest 记录缓存用量</summary>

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

重开 Codex，在 `/hooks` 审核并信任此定义。发送一条请求，检查脚本同目录的 `cache-usage.jsonl` 是否新增用量。验证后可移除这个 Hook。异步写入时模型请求可以继续，退出前可能仍有待写入的记录。[Hook 信任与加载](../agent-engineering/hooks.md#codex脚本复用加载与信任)

tmux 状态栏或系统菜单栏可用目标线程 ID 筛选日志。汇总时按线程、请求 ID 和尝试序号去重，分别加总输入与缓存读取量，再相除。这个汇总仅覆盖带有效用量的成功采样。

</details>
