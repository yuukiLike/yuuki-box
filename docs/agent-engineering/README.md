# Agent 工程

## 工具调用与结果验证

[搭建工具循环](../ai-from-scaling/03-build-a-harness.md) → [核对回执与文件](../ai-from-scaling/04-experiments.md)

<ol class="process-flow">
  <li><b>模型</b>提出工具和参数</li>
  <li><b>Harness</b>检查权限与审批</li>
  <li><b>工具</b>执行并返回结果</li>
  <li><b>Harness</b>记录结果与终态</li>
</ol>

预算案例可[离线运行](../ai-from-scaling/labs/harness.mjs)。[接入真实模型](../ai-from-scaling/04-experiments.md#live-model)会产生用量。

## 按任务选择

| 任务 | 路径 |
| --- | --- |
| 复用步骤 | [Skill 结构](03-skills-structure.md) → [触发与校验](04-skills-validation.md) |
| 调用外部服务 | [MCP 工具源](01-mcp-tool-source.md) → [权限与限额](02-mcp-policy.md) |
| 执行前后检查 | [Hook 事件与处理](hooks.md) |
| 取消、崩溃和重启 | [运行恢复](05-harness-vertical-slice.md) → [运行报告](06-context-and-report.md) → [故障回归](07-scenario-regression.md) |
| 委托审查 | [A2A 任务与重连](08-a2a-runtime.md) |

<mark class="caution">工具源与运行恢复是设计练习，尚未接入现有 runtime。</mark> 外部描述不能授予执行权限。取消后仍须查明已经发生的写入、请求和计费。

<details>
<summary>Computer Use</summary>

[界面观察与执行](computer-use.md) → [Codex 入口选择](cua-repl.md) → [同类工具](computer-use-ecosystem.md) → [检查动作结果](computer-use-misconceptions.md)

</details>

<details>
<summary>模型与多模态 API</summary>

[OpenAI API 额度](openai-api.md) · [语音笔记、口答复习与配乐](openai-api-projects.md)

</details>
