# 搭建工具调用循环

**Harness** 负责检查和执行模型提出的工具请求，再把结果交回模型。本课用固定脚本模拟提议。

使用 Node.js ≥22.22 和 pnpm 11.14，在仓库根目录运行。[实验源码](labs/harness.mjs)

<div class="heading-alias" id="前十分钟-沿着一次任务看循环" aria-hidden="true"></div>

## 沿着一次任务看循环

<div class="example-pair">

```bash title="运行命令" frame="code" wrap
pnpm agent:tool-calling-harness:offline
```

```text title="三条工具回执与最终回答" wrap
read_plan → 20 人，预算 800 元
calculate_total → total=780，remaining=20
save_note → permission_denied
run.answered → 已回答
```

</div>

余额为 `800 − (20 × 35 + 80) = 20` 元。未指定写入路径时，`save_note` 被拒绝，程序仍可回答预算问题。

[![模型提出工具请求，Harness 检查并执行，把配对结果加入下一轮上下文](../../site/public/diagrams/ai-from-scaling/harness-loop.svg)](../../site/public/diagrams/ai-from-scaling/harness-loop.svg)

<div class="heading-alias" id="第十到二十分钟-写出工具契约与实现" aria-hidden="true"></div>

## 写出工具契约与实现

工具定义告诉模型可用的操作和参数。下面的函数在本地运行，[MCP 缓存工具](../mcp-projects/README.md)则在独立进程中执行。

```js
{
  type: 'function',
  function: {
    name: 'calculate_total',
    description: '用人数、每人费用、场地费和预算计算总额与余额，金额单位为元。',
    parameters: {
      type: 'object',
      properties: {
        people: { type: 'integer' },
        perPerson: { type: 'number' },
        venue: { type: 'number' },
        budget: { type: 'number' },
      },
      required: ['people', 'perPerson', 'venue', 'budget'],
      additionalProperties: false,
    },
  },
}
```

随后在 `executeTool()` 里找到实际计算：

```js
const total = Math.round((people * perPerson + venue) * 100) / 100;
return {
  ok: true,
  total,
  remaining: Math.round((budget - total) * 100) / 100,
  withinBudget: total <= budget,
};
```

schema 描述输入契约；程序仍要检查工具名、参数 JSON、字段及数值范围。

本课使用三个工具：

| 工具 | 实际行为 | 谁提供能力 |
| --- | --- | --- |
| `read_plan` | 返回源码内置的活动计划 | 本地函数 |
| `calculate_total` | 计算花费、余额和是否超预算 | 本地函数 |
| `save_note` | 请求向启动时指定的路径创建摘要 | 本地函数与审批逻辑 |

模型提议，客户端执行并返回结果。[Tool Calls](https://api-docs.deepseek.com/guides/tool_calls/)

<div class="heading-alias" id="第二十到三十分钟-接回工具结果" aria-hidden="true"></div>

## 接回工具结果

一次模型回复可能包含这样的调用片段：

```json
{
  "id": "calculate",
  "type": "function",
  "function": {
    "name": "calculate_total",
    "arguments": "{\"people\":20,\"perPerson\":35,\"venue\":80,\"budget\":800}"
  }
}
```

`arguments` 是 JSON 字符串，要解析并校验，不能作为代码执行。[Chat Completions API](https://api-docs.deepseek.com/api/create-chat-completion/)

`runHarness()` 的结果回传步骤：

```js
messages.push({
  role: 'assistant',
  content: message.content ?? null,
  tool_calls: calls,
});

for (const call of calls) {
  const result = await runTool(call, { ...toolOptions, signal });
  messages.push({
    role: 'tool',
    tool_call_id: call.id,
    content: JSON.stringify(result),
  });
}
```

先追加调用，再按 `tool_call_id` 追加结果；下一轮将两者同时发给模型。

最多请求模型 4 次，每轮最多 4 个工具调用，拒绝重复 ID；文本须以 `stop`、工具须以 `tool_calls` 结束，截断等异常记为失败。

### 三个可自定义入口

包装函数时保留原有输入和输出。按要观察的动作选择入口。

- **请求模型**时经过 `complete(messages, { signal })`。发出请求前可检查预算，返回后可记录耗时和 `usage`。
- **执行工具**时经过 `runTool(call, options)`。在这里校验参数、检查权限、等待审批或拒绝执行。
- **报告运行事件**时经过 `emit(event)`。在这里记录 `model.request`、`model.usage`、`tool.proposed`、`tool.result` 和终态。

<details>
<summary>选读 · 给每次模型调用计时</summary>

运行离线练习，检查计时是否覆盖整个请求。

```bash
node --input-type=module <<'JS'
import { runHarness, scriptedModel } from './docs/ai-from-scaling/labs/harness.mjs';

const withTiming = (complete) => async (messages, options) => {
  const started = performance.now();
  try {
    return await complete(messages, options);
  } finally {
    console.log(JSON.stringify({ type: 'model.duration', elapsedMs: performance.now() - started }));
  }
};

const result = await runHarness({
  complete: withTiming(scriptedModel()),
  emit: (event) => console.log(JSON.stringify(event)),
});
console.log(result.answer);
JS
```

应看到四条 `model.duration`，最终回答说明预算余额和未保存的原因。包装器保留信号、结果和异常，`return await` 覆盖完整耗时。

**执行前控制，`emit` 记录。** 它是同步回调；已有限轮与 `model.usage`，未实现累计 token 拦截、跨会话审计或持久化。离线无 token 用量，缺失 `usage` 记为未知。

统一统计模型与工具时，要让两类调用都经过这些入口。

</details>

<details class="qa">
<summary>LangChain 等框架怎样对应这三个入口？</summary>

下表只作接口对照，本课未引入框架依赖。

| 框架与官方入口 | 扩展逻辑 | 对照本课 |
| --- | --- | --- |
| [LangChain 自定义中间件](https://docs.langchain.com/oss/javascript/langchain/middleware/custom) | `createMiddleware` 定义模型与工具钩子 | 包装 `complete`、`runTool` |
| [Vercel AI SDK 模型中间件](https://ai-sdk.dev/docs/ai-sdk-core/middleware) | `wrapLanguageModel` 包装参数与回复 | 本例仅实现非流式调用 |
| [OpenAI Agents SDK 检查与审批](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)、[运行追踪](https://developers.openai.com/api/docs/guides/agents/integrations-observability) | guardrail、审批与自定义 span | 输入输出检查、执行决策与记录 |

读 `wrapModelCall(request, handler)` 时，找检查发生的位置与调用 `handler` 的时机；顺序与状态约定以框架文档为准。

</details>

<div class="heading-alias" id="第三十到四十分钟-让保存经过你的决定" aria-hidden="true"></div>

<div class="heading-alias" id="第三十到四十分钟-保存审批" aria-hidden="true"></div>

## 保存审批

```bash
AI_HARNESS_DIR=$(mktemp -d)
pnpm agent:tool-calling-harness:offline --write-to "$AI_HARNESS_DIR/summary.md"
```

先核对内容与路径，输入 `n` 确认未创建；重跑输入 `y`，再查看：

```bash
cat "$AI_HARNESS_DIR/summary.md"
```

预期总花费 780 元、余额 20 元。再运行并允许保存到同一路径，已有文件会被拒绝覆盖。

`--write-to` 固定路径，模型只提交文本；非交互终端拒绝审批，只允许创建指定的新文件。

<div class="heading-alias" id="最后十分钟-分清终态和任务结果" aria-hidden="true"></div>

## 分清终态和任务结果

| 终态 | 表示什么 | 还需要检查什么 |
| --- | --- | --- |
| `answered` | 收到了正常结束的最终回答 | 工具是否成功，用户任务是否完成 |
| `failed` | 模型请求或协议处理失败 | 错误原因与已经产生的结果 |
| `cancelled` | 用户发出取消，循环停止 | 停止前的工具是否已经执行 |
| `limit_reached` | 用完允许的模型请求次数 | 任务还有哪些部分没完成 |

`AbortController` 统一取消信号；审批用 readline，还需连接它收到的 `Ctrl+C`：

```js
terminal.once('SIGINT', cancel);
```

`cancel()` 同时停止审批与模型请求；输入失败不能代替任务取消。[Node.js readline SIGINT](https://nodejs.org/api/readline.html#event-sigint)

事件只在内存和终端中保留。[运行恢复](../agent-engineering/05-harness-vertical-slice.md)
