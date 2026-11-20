# 四小时路线：模型基础与 Agent 入门

训练一个字符模型，再用现成模型运行 Agent 工具循环。两项实验互不依赖，需基础 JavaScript 和终端操作。

<div class="heading-alias" id="mcp-练习怎么选" aria-hidden="true"></div>

## MCP 练习路线

| 路线 | 内容 | 第一份成果 |
| --- | --- | --- |
| 1 · 最简 demo | [工具调用与文件读写](00-minimal-mcp.md) | 保存记录，重启服务后取回 |
| 2 · 记录服务 | [MCP 服务：保存与取回](00-codex-mcp.md) | 在 Codex 会话中保存、取回本地记录 |
| 3 · 天气查询 | [本地 Apple 天气 MCP](07-weatherkit-mcp.md) | 离线样本、WeatherKit 配置与天气查询 |
| 其他案例 | [MCP 案例](../mcp-projects/README.md) | 缓存命中率、STL 模型或修复验证报告 |

本地案例之后，[远程 MCP 与授权](../ai-communication/weather-mcp/README.md)增加网站登录与多用户权限。协议见[应用通信](../ai-communication/README.md)。

各演示统一在仓库根目录运行，例如 `pnpm demo:mini-mcp`、`pnpm demo:tiny-model`、`pnpm demo:harness`；运行 `pnpm run` 查看全部脚本。

工程选读：[TypeScript 技术栈](extra-mcp-typescript.md)，含 Zod 校验、编译、进程通信与测试。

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

| 产物 | 观察什么 |
| --- | --- |
| MCP 记录服务 | 工具发现、调用与文件持久化 |
| 字符语言模型 | 用上下文分数表预测，按 loss 更新参数，再生成短句 |
| 工具调用 Harness | 读活动计划、算预算、审批保存，处理限额、取消与结果 |

Harness 先用脚本检查循环，再接 DeepSeek。字符小模型只练习续写；工具调用使用现成模型。

## 开始前准备

在仓库根目录执行：

```bash
node --version
```

使用 Node.js ≥22.22。MCP 需 pnpm 安装固定版本 SDK；小模型与 Harness 无需 npm 依赖，均无需下载模型或 GPU。

参考实现：[Codex MCP](../../examples/codex-continue-mcp/src/server.ts)、[最简 demo](../../examples/minimal-mcp/src/demo.ts)、[小模型](labs/tiny-model.mjs)、[Harness](labs/harness.mjs)。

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

<div class="heading-alias" id="音乐-mcp选修" aria-hidden="true"></div>

## 音乐 MCP

音乐选修：[钢琴排练台](07-music-space-mcp.md)定位小节、独听声部；[舞台预演台](08-music-photo-mcp.md)调整场景并导出短片。

## 番外：工具调用怎样长成 Agent

[工具调用简史](extra-tool-use-story.md)串起 ReAct、Plugins、Code Interpreter、function calling、MCP 与 Skills，区分 Skills 首次推出与开放标准发布的日期。

返回[文档目录](../../site/src/pages/index.astro)，或选择 [MCP 案例](../mcp-projects/README.md)。
