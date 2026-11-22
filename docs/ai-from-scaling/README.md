# 四小时路线：模型基础与 Agent 入门

训练一个字符模型，再用现成模型运行 Agent 工具循环。两项实验互不依赖，需基础 JavaScript 和终端操作。

<div class="heading-alias" id="mcp-练习怎么选" aria-hidden="true"></div>
<div class="heading-alias" id="音乐-mcp选修" aria-hidden="true"></div>
<div class="heading-alias" id="音乐-mcp" aria-hidden="true"></div>
<div class="heading-alias" id="番外工具调用怎样长成-agent" aria-hidden="true"></div>

## MCP 练习路线

先运行[最简 demo](00-minimal-mcp.md)，再用[记录服务](00-codex-mcp.md)完成跨会话保存与取回。已有工具调用经验，可以直接从记录服务开始。[MCP 案例顺序](../mcp-projects/README.md)

## 四小时跨专题路线

共 240 分钟，含 30 分钟休息与提问；MCP 实验另计。

| 时间 | 内容 | 这一段要完成什么 |
| --- | --- | --- |
| 00—50 分钟 | [预测、上下文与训练](01-understand-models.md) | 从字符预测理解参数更新，再看上下文、训练规模与助手 |
| 50—60 分钟 | 休息与提问 | 说明参数、上下文和工具的区别 |
| 60—110 分钟 | [训练一个小语言模型](02-train-a-model.md) | 比较训练前后的预测，观察上下文长度与 loss |
| 110—120 分钟 | 休息与整理 | 保存一份模型，记下一个它仍然会犯的错 |
| 120—170 分钟 | [搭建工具调用 Harness](03-build-a-harness.md) | 跑通工具循环，找到可加统计、策略和审计的三个入口 |
| 170—180 分钟 | 休息与提问 | 找出模型提出动作与程序执行动作的交界处 |
| 180—230 分钟 | [接真实模型并做对照实验](04-experiments.md) | 切换模型接口，制造错误、拒绝、循环和取消，检查真实结果 |
| 230—240 分钟 | 复述与验收 | 用两份产物解释学习、推理、行动和验证 |

<div class="heading-alias" id="我们会做出什么" aria-hidden="true"></div>

## 实验产物

- MCP 记录服务。观察工具发现、调用与文件持久化，运行命令见 [MCP 案例](../mcp-projects/README.md)。
- [字符语言模型](02-train-a-model.md) · 用上下文分数表预测，按 loss 更新参数，再生成短句。<br>
  `pnpm model:train-character-model`
- [工具调用 Harness](03-build-a-harness.md) · 读活动计划、算预算、审批保存，处理限额、取消与结果。<br>
  `pnpm agent:tool-calling-harness:offline`

完成离线工具循环后，按[真实模型课](04-experiments.md)配置 API key。<br>
`pnpm agent:tool-calling-harness:live`

## 开始前准备

在仓库根目录执行：

```bash
node --version
```

使用 Node.js ≥22.22 和 pnpm 11.14。MCP 需安装固定版本 SDK。小模型与 Harness 无需 npm 依赖，也无需下载模型或使用 GPU。

参考实现：[Codex MCP](../../examples/mcp/codex-records/src/server.ts)、[最简 demo](../../examples/mcp/minimal/src/demo.ts)、[小模型](labs/tiny-model.mjs)、[Harness](labs/harness.mjs)。

<mark class="caution">真实模型调用会产生用量</mark>，需 DeepSeek API key；其余实验可离线，Codex 篇沿用已有模型配置。

<div class="heading-alias" id="学完以后检查什么" aria-hidden="true"></div>

## 验收标准

- MCP 验收：Codex 可调用自建 Server，工具结果来源清楚。
- 比较训练前后输出；只改变上下文再生成，区分输入变化与参数更新。
- 能沿着 `assistant.tool_calls → 本地执行 → tool 结果 → 下一轮模型请求` 追踪一次任务。
- 能让保存请求被拒绝，也能经审批后创建文件，并核对文件内容。
- 能区分模型回答结束、工具执行成功，以及用户任务确实完成。

<div class="heading-alias" id="学完以后接到哪里" aria-hidden="true"></div>

## 延伸方向

Transformer 实现可先复习 [Attention 与 KV Cache](../kv-cache/02-attention-and-kv.md)，再参考 Karpathy 的 [makemore](https://github.com/karpathy/makemore) 从字符模型走到神经网络结构。

接入 Yuuki 读[共享运行时](../../examples/shared/runtime/README.md)与[可取消和恢复的运行](../agent-engineering/05-harness-vertical-slice.md)。MCP 用 Markdown 持久化；最简 demo 清理临时记录，Codex 保留日常记录。小型 Harness 事件仅存在内存与终端，持久化和恢复留到工程专题。

[文档目录](../../site/src/pages/index.astro)
