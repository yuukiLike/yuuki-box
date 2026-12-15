# 模型与 Agent 入门

<div class="heading-alias" id="四小时跨专题路线" aria-hidden="true"></div>

## 学习路线

<ol class="process-flow">
  <li><b>预测</b>看前几个字</li>
  <li><b>训练</b>用误差调整概率</li>
  <li><b>调用工具</b>程序执行请求</li>
  <li><b>验证</b>检查实际产物</li>
</ol>

1. [预测与上下文](01-understand-models.md) → [训练字符模型](02-train-a-model.md)　比较「小猫吃」和「小鸟吃」的下一字概率，观察训练损失与验证损失。
2. [工具调用循环](03-build-a-harness.md) → [验证任务结果](04-experiments.md)　核算预算，检查保存审批、执行回执和文件是否一致。

<div class="heading-alias" id="我们会做出什么" aria-hidden="true"></div>
<div class="heading-alias" id="开始前准备" aria-hidden="true"></div>

## 本地复现

网页图表和命令共用两份离线脚本。需 Node.js ≥22.22、pnpm 11.14，在仓库根目录运行。

```sh
pnpm model:train-character-model
pnpm agent:tool-calling-harness:offline
```

[字符模型](labs/tiny-model.mjs)用 `--save` 保存参数。[工具循环](labs/harness.mjs)默认不写文件。

<details>
<summary>接入模型与外部工具</summary>

[真实模型](04-experiments.md#live-model)需要 DeepSeek API key，发送任务和工具结果会产生用量。

- [用 MCP 审查 PR](../mcp-projects/pr-review.md) · 读取代码并验证运费
- [运行恢复](../agent-engineering/05-harness-vertical-slice.md) · 保存运行状态
- [Attention 与 KV Cache](../kv-cache/02-attention-and-kv.md) · 理解计算复用

</details>
