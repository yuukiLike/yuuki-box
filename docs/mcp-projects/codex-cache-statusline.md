# Codex 缓存状态栏

<figure class="statusline-preview">
  <figcaption>Codex CLI 状态栏 · Catppuccin Mocha · 同一对话的用量示例</figcaption>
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

**`CH93.9%` 看最近一次模型生成请求。** 模型接口在响应的 `usage` 里报告这次输入 84,756 个 token，其中 79,616 个从缓存读取。`cache-stats` 用 `79,616 ÷ 84,756` 得到 93.9%。原生栏可以显示旁边的 `48.7M in`、`219K out` 和 `792K used`，这些数都算整个对话的累计量。

[手写一个页脚](#手写一个页脚) · [完整流程图](#完整流程图)

<details>
<summary>复算 792K used 和累计命中率</summary>

<div class="heading-alias" id="复算累计用量" aria-hidden="true"></div>

同一份响应里，`usage.input_tokens` 是本次总输入，`usage.input_tokens_details.cached_tokens` 是其中从缓存读取的部分。

[![最近一次采样的缓存读取量是 79,616，总输入 84,756，命中率 93.9%。线程累计命中率为 98.82%，used 为总输入减去缓存读取再加输出，共 792,444 个 token。图中同时解释上下文比例、两种输出舍入，以及 K 和 M。](../../site/public/diagrams/mcp-projects/codex-statusline-readings.svg)](../../site/public/diagrams/mcp-projects/codex-statusline-readings.svg "查看状态栏读数与复算")

</details>

## 在 Codex 登记服务

Codex CLI 0.171.0 · Node.js ≥22.22 · pnpm 11.14

<details>
<summary>查看从登记服务到显示 CH 的接入图</summary>

[![安装并编译后登记 MCP 和用量 Hook。用实验开关启动 Codex，在 /hooks 信任脚本，在 /statusline 选择 Choose a status line provider 和输入缓存命中率。按 Esc 返回，发请求并查看 CH。](../../site/public/diagrams/mcp-projects/codex-statusline-setup.svg)](../../site/public/diagrams/mcp-projects/codex-statusline-setup.svg "查看接入顺序")

</details>

在仓库根目录运行。

```sh
pnpm mcp:codex-cache-statusline:install
pnpm mcp:codex-cache-statusline:build
codex mcp add cache-stats -- \
  "$(command -v node)" \
  "$PWD/examples/mcp/codex-cache-statusline/dist/src/cache-stats-stdio.js"
codex mcp get cache-stats
```

`codex mcp add` 保存服务的启动命令。Codex 启动这个本地进程，用它的标准输入和输出交换 MCP 消息。核对 `args` 中的脚本路径。同名登记会更新路径。[MCP 配置](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)

### 登记用量 Hook

Hook 是 Codex 在指定事件到来时运行的脚本。本例用它记录每个线程最近一次采样的用量。

合并到 Codex 的 `hooks.json`（默认 `~/.codex/hooks.json`），保留已有事件。填入 Node.js 和 `dist/src/latest-model-usage.js` 的绝对路径。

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

```sh
codex --enable tui_extensions_statusline
```

<details class="command-notes">
<summary>命令解析</summary>

`--enable` 仅本次生效。`codex features enable tui_extensions_statusline` 写入 `config.toml`。[CLI 参考](https://learn.chatgpt.com/docs/cli/reference)

</details>

1. 在 `/hooks` 核对并信任刚登记的 `PostModelRequest` 脚本。
2. 打开 `/statusline`，进入 **Choose a status line provider**，选择 **输入缓存命中率**。
3. 按 Esc 返回对话，发一条消息。有有效采样和缓存记录时，页脚显示 `CH` 和百分比。

`cache-stats` 始终保留 `CH` 栏。切回原生页脚时，在同一菜单选 **Default status line**。[Hook 信任](../agent-engineering/hooks.md#codex脚本复用加载与信任)

## 状态栏数据流

原生页脚由 Codex 终端界面（TUI）从当前对话取值并绘制。选中 `cache-stats` 后，Codex 通过内置的 App Server 向这个 MCP 服务读取页脚内容，再由 TUI 绘制。

[![App Server 将用量推给 TUI。原生栏直接取对话状态并拼接文本。接入后，renderFooter 将请求快照与 Hook 的磁盘采样合并成 UI 树。两条路径都由 TUI 渲染页脚。](../../site/public/diagrams/mcp-projects/codex-statusline-comparison.svg)](../../site/public/diagrams/mcp-projects/codex-statusline-comparison.svg "查看原生与自定义状态栏对照图")

顶部预览勾选了用量字段。原生栏取累计量显示 `in`、`out`、`used`，缓存读写计数留在用量数据里。`Context` 取最近一次用量与窗口大小。[原生取值](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tui/src/chatwidget/status_surfaces.rs#L674-L756) · [默认字段](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tui/src/chatwidget.rs#L473-L476)

### 资源地址与页脚绑定

**MCP 规定怎么发现和读取。Codex 规定怎么把资源接到页脚。** 服务启动时，用 MCP SDK 的 `registerResource()` 把自定义地址 `ui://codex-cache-statusline/footer` 绑定到读取函数。两条消息都用了 `_meta`，发送者和内容各有不同。

- **发现时，服务 → Codex。** 服务在 `tools/list` 的响应中返回工具描述。工具的 `_meta["openai/ui"]` 告诉 Codex 去哪个 URI 读页脚。选中提供方后，Codex 记住服务名和工具名。
- **刷新时，Codex → 服务。** TUI 先调用 Codex 自带的 `mcpServer/resource/read`。App Server 再向 MCP 服务发送标准请求 `resources/read`。请求的 `_meta["com.openai/codex-statusline-state"]` 带着当前对话和勾选的栏目。

[![上方箭头从服务指向 Codex，工具描述的 _meta 提供页脚地址。下方箭头从 Codex 指向服务，读取请求的 _meta 提供当前对话和栏目。服务把页脚内容返回 Codex 绘制。](../../site/public/diagrams/mcp-projects/codex-statusline-resource-binding.svg)](../../site/public/diagrams/mcp-projects/codex-statusline-resource-binding.svg "查看两处 _meta 的方向")

<small>[MCP 资源与 URI](https://modelcontextprotocol.io/specification/2025-11-25/server/resources#common-uri-schemes) · [Codex 页脚约定](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/skills/src/assets/samples/create-statusline/SKILL.md)</small>

### 会话与请求快照

**快照就是第二条消息里的那份 JSON。** 这里的 session 指当前对话，`thread.id` 是它的标识。模型生成请求结束时，Hook 另把这次用量写入采样文件，默认路径是 `~/.codex/cache-statusline/<线程 ID>.json`。图中把这个文件简写为 `A.json`。

资源回调取出快照，交给本例的 `renderFooter()`。它从快照取模型名和栏目，再按 `thread.id` 读文件、算 `CH`，把拼好的内容交回 Codex 绘制。[资源回调](../../examples/mcp/codex-cache-statusline/src/cache-stats-stdio.ts:131) · [采样文件](../../examples/mcp/codex-cache-statusline/src/latest-model-usage.ts)

[![TUI 从当前对话 A 和栏目设置组装 StatuslineState，随读取请求发给 cache-stats。Hook 把线程 A 的最近采样写到 A.json。renderFooter 根据同一个线程 ID 合并请求数据和磁盘数据，返回排版 JSON，由 Codex TUI 画出页脚。](../../site/public/diagrams/mcp-projects/codex-statusline-session-snapshot.svg)](../../site/public/diagrams/mcp-projects/codex-statusline-session-snapshot.svg "查看会话、请求快照与采样文件图")

<div class="heading-alias" id="codex-读取机制" aria-hidden="true"></div>

<div class="heading-alias" id="本例如何生成状态栏" aria-hidden="true"></div>

### 完整流程图

[打开完整 SVG（可放大）](../../site/public/diagrams/mcp-projects/codex-cache-statusline.svg)

<details>
<summary>在页内查看全图</summary>

[![同一对话的两种页脚对照。接入时 Codex 记录服务的启动命令，工具描述指向已注册资源。模型用量一路送给 TUI，一路由 Hook 按线程写入磁盘。原生栏直接取内存值。自定义服务将请求中的快照与最近采样合成排版 JSON，由 TUI 解析并绘制。图末解释十项字段及用量口径。](../../site/public/diagrams/mcp-projects/codex-cache-statusline.svg)](../../site/public/diagrams/mcp-projects/codex-cache-statusline.svg "打开状态栏完整流程 SVG")

<small>[TUI 用量通知](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tui/src/chatwidget/protocol.rs#L59-L63) · [Codex 组装读取请求](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tui/src/statusline_provider.rs#L198-L219) · [响应校验](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tui/src/chatwidget/statusline_reader/resource.rs)</small>

<small>[用量映射](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/codex-api/src/sse/responses.rs#L116-L148) · [字段组装](../../examples/mcp/codex-cache-statusline/src/cache-stats-stdio.ts:52) · [资源回调](../../examples/mcp/codex-cache-statusline/src/cache-stats-stdio.ts:131)</small>

<small>[原生配色](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tui/src/bottom_pane/status_line_style.rs#L148-L165) · [UI 树配色](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tui/src/ui_tree/theme.rs#L87-L104) · [Pi 页脚精度](https://github.com/earendil-works/pi/blob/v1.5.0/packages/coding-agent/src/modes/interactive/components/footer.ts)</small>

</details>

## 手写一个页脚

先显示固定文字，再从 Codex 读取模型名，最后从 Hook 读取用量。在现有示例包里新建 `examples/mcp/codex-cache-statusline/src/footer-lab.ts`。练习用独立的服务名 `footer-lab`。以下命令都在仓库根目录运行。

<details>
<summary>1 · 让 Codex 显示「已连接」</summary>

在新文件里写入下面的服务。工具描述告诉 Codex 页脚在哪，资源回调返回文字。

```ts
import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { z } from 'zod';

const uri = 'ui://footer-lab/footer';
const mimeType = 'application/json';
const stateKey = 'com.openai/codex-statusline-state';

function footerText(_state: unknown) {
  return '已连接';
}

serveStdio(() => {
  const server = new McpServer({ name: 'footer-lab', version: '0.1.0' });
  server.registerTool('footer', {
    title: '手写页脚',
    inputSchema: z.object({}),
    _meta: { 'openai/ui': { entrypoints: [{ type: 'statusline', resourceUri: uri }] } },
  }, () => ({ content: [] }));

  server.registerResource('footer', uri, { mimeType }, async (_uri, { mcpReq }) => {
    const line = await footerText(mcpReq._meta?.[stateKey]);
    return { contents: [{ uri, mimeType, text: JSON.stringify(line) }] };
  });
  return server;
});
```

`contents` 是 MCP 返回资源内容的数组。Codex 的页脚入口要求其中恰好一项。它把 `text` 按 JSON 解析，这里得到字符串，终端就显示这串文字。

```sh
pnpm mcp:codex-cache-statusline:install
pnpm mcp:codex-cache-statusline:build
codex mcp add footer-lab -- \
  "$(command -v node)" "$PWD/examples/mcp/codex-cache-statusline/dist/src/footer-lab.js"
codex --enable tui_extensions_statusline
```

在 `/statusline` 中打开 **Choose a status line provider**，选 **手写页脚**，按 Esc。看到 **已连接** 就说明资源已经接到页脚。这一步只用 MCP 服务。

</details>

<details>
<summary>2 · 把固定文字换成当前模型名</summary>

在同一文件里，用下面的代码替换 `footerText` 函数。资源回调传进来的 `state` 就是 Codex 的请求快照。先取模型名，线程 ID 留给下一步查用量。

```ts
const snapshotSchema = z.object({
  thread: z.object({
    id: z.uuid(),
    model: z.object({ display_name: z.string() }),
  }),
});

function footerText(state: unknown) {
  const snapshot = snapshotSchema.safeParse(state);
  if (!snapshot.success) return '等待对话快照';
  return snapshot.data.thread.model.display_name;
}
```

再次运行 `pnpm mcp:codex-cache-statusline:build`，退出并用同一实验开关重开 Codex，让服务加载新代码。页脚现在应显示当前模型名。看到 **等待对话快照** 时，在资源回调里检查 `mcpReq._meta?.[stateKey]` 的 `thread` 字段。

</details>

<details>
<summary>3 · 在模型名后加上单次缓存命中率</summary>

先[登记用量 Hook](#登记用量-hook)。这个 Hook 按线程保存采样。在文件顶部引入示例包的读取函数，再将 `footerText` 换成下面的异步函数。沿用第二步的 `snapshotSchema`。

```ts
import { readLatestModelUsage } from './latest-model-usage.js';

async function footerText(state: unknown) {
  const snapshot = snapshotSchema.safeParse(state);
  if (!snapshot.success) return '等待对话快照';

  const { id, model } = snapshot.data.thread;
  const usage = await readLatestModelUsage(id);
  if (!usage?.input_tokens) return `${model.display_name} CH —`;

  const percent = 100 * usage.cached_input_tokens / usage.input_tokens;
  return `${model.display_name} CH${percent.toFixed(1)}%`;
}
```

重新编译并重开 Codex，在 `/hooks` 核对并信任脚本。发一条消息，再看模型名后面的 `CH`。用开头那次采样应算出 **CH93.9%**。若模型名已出现，`CH` 仍是横线，快照这一路已经接通，下一处查 Hook 是否为同一个 `thread.id` 写入了有效用量。

练习按本次有效采样直接算百分比。完整的 `cache-stats` 还检查线程是否有缓存读写记录，以决定何时显示横线。[完整提供方](../../examples/mcp/codex-cache-statusline/src/cache-stats-stdio.ts:64)

练习后可在 `/statusline` 选回原提供方。要移除练习服务的登记，运行 `codex mcp remove footer-lab`。

</details>

## 验证与排查

`pnpm mcp:codex-cache-statusline:check` 用模拟请求验证 Hook、线程隔离、舍入和主题色。[协议测试](../../examples/mcp/codex-cache-statusline/tests/cache-statusline.test.ts)

<details>
<summary>状态栏排查</summary>

[![找不到提供方时检查开关和配置路径。CH 横线缺有效采样或缓存记录，CH0.0% 是最近一次零命中。有缓存时在 /hooks 检查信任。读取失败按 F2。图中还解释 unknown 和 stdin 报错。](../../site/public/diagrams/mcp-projects/codex-statusline-troubleshooting.svg)](../../site/public/diagrams/mcp-projects/codex-statusline-troubleshooting.svg "查看状态栏排查图")

<small>[读取循环](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tui/src/chatwidget/statusline_reader.rs) · [MCP 状态](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tui/src/history_cell/mcp.rs#L668-L707)</small>

</details>

## 选读

<details>
<summary>在 Pi 或 MCP Inspector 调用计算工具</summary>

在 Pi 登记。

```bash
pi mcp add cache-stats -- \
  "$(command -v node)" "$PWD/examples/mcp/codex-cache-statusline/dist/src/cache-stats-stdio.js"
```

启动 Inspector。

```sh
npx @modelcontextprotocol/inspector node examples/mcp/codex-cache-statusline/dist/src/cache-stats-stdio.js
```

调用 `get_cache_stats`。Inspector 从 Tools 面板进入。

```json
{
  "inputTokens": 84756,
  "cachedInputTokens": 79616
}
```

返回 `{"hitRate":0.9393553258766341}` → `CH93.9%`。两项为零时返回 `{"hitRate":null}`。

</details>

<details>
<summary>其他用量入口</summary>

[![改页脚用 Create a custom status line 或 Python 模板。留采样历史用 PostModelRequest。脚本读取 codex exec --json 的 turn.completed.usage，工作台使用 App Server 的 thread/tokenUsage/updated。](../../site/public/diagrams/mcp-projects/codex-statusline-usage-entrypoints.svg)](../../site/public/diagrams/mcp-projects/codex-statusline-usage-entrypoints.svg "查看用量入口对照图")

<small>[Python 模板](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/skills/src/assets/samples/create-statusline/assets/statusline.py) · [追加日志](#cache-usage-hook) · [exec 用量](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/exec/src/event_processor_with_jsonl_output.rs) · [App Server 通知](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/app-server-protocol/schema/json/v2/ThreadTokenUsageUpdatedNotification.json)</small>

</details>

<details id="cache-usage-hook">
<summary>用 PostModelRequest 追加用量日志</summary>

在 Codex 配置目录创建 `cache-usage.mjs`。这个 Hook 单独登记。[事件结构](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/hooks/schema/generated/model-request.command.input.schema.json)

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

合并到 `hooks.json`，保留已有事件并替换脚本路径。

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

重开 Codex，在 `/hooks` 信任脚本。发一条请求后检查 `cache-usage.jsonl`。退出前可能仍有异步记录待写入。[Hook 信任](../agent-engineering/hooks.md#codex脚本复用加载与信任)

</details>
