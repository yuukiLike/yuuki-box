# A2A 运行时如何调度多个 Agent

Codex 把登录代码交给 Claude 审查，拿到任务号 `T17` 后断线。Claude 在这段时间里交回了报告。只要独立运行的进程保存了结果，Codex 重连后就能**查原任务，取回同一份报告**。

图中用固定事件模拟委托过程。委托是消息，T17 是任务，报告是产物。

## 谁接收委托，谁保存结果

[![Codex 通过 MCP 工具提交任务。独立运行时核对权限、调度执行、保存任务和报告，适配器连接本机 Claude 或远程 Agent。](../../site/public/diagrams/agent-engineering/08-a2a-runtime.svg)](../../site/public/diagrams/agent-engineering/08-a2a-runtime.svg)

- **MCP 工具入口**把委托、查询和取消交给运行时。短问题可以直接返回答案，耗时审查先返回任务号。
- **运行时**用程序检查权限、派发任务、转交消息。要让任务在界面关闭后继续，调度进程和执行端都要能独立存活。SQLite 可以保存任务与事件，大报告按版本单独存放。
- **执行适配器**把同一个审查请求交给本机命令行或远程服务。接入支持 Agent2Agent（A2A）协议的服务时，可以从 Agent Card 读取能力，再发送消息、查询任务和接收产物。

本机直接调用命令行也能完成委托。和独立部署的 Agent 互通时，再接入 [A2A 协议](https://a2a-protocol.org/latest/specification/)。

[A2A 与 MCP 如何配合](https://a2a-protocol.org/latest/topics/a2a-and-mcp/)

<details>
<summary>用哪些 MCP 工具接入</summary>

`agent_list` 列出允许委托的 Agent。调用 `agent_delegate` 后，宿主可以用 `task_get` 查询，或用 `task_wait` 等待状态变化。遇到提问用 `task_reply`，停止用 `task_cancel`。`task_list` 只列出当前调用方可访问的任务。

这些是示例自定义工具。双方支持 MCP Tasks 扩展时，还可以使用 `tasks/get`、`tasks/update` 和 `tasks/cancel`。宿主仍需把结果交给模型，安排下一轮执行。单独保存任务号不会唤醒 Codex。

[MCP 工具规范](https://modelcontextprotocol.io/specification/latest/server/tools) · [MCP Tasks 扩展](https://tasks.extensions.modelcontextprotocol.io/specification/2026-07-28/tasks)

</details>

## 什么时候沿用 T17

| <span style="white-space: nowrap">触发条件</span> | 运行时的下一步 |
| --- | --- |
| 缺少上限 | 暂停 T17。收到“最多重试 3 次”后，在原会话继续。 |
| 等待超时 | 查询 T17。若状态未知，先核对执行记录，避免重复派发。 |
| 片段迟到 | 已确认取消的 T17 保持终态。记录片段，不拼成报告。 |
| 改后复审 | 为新版本创建 T18，关联 T17 的报告，保留初审结果。 |

同一轮工作可以用 `contextId` 关联多次审查。每次审查都有自己的 `taskId`。任务一旦完成、失败、被拒绝或已取消，就不能重新打开。[A2A 任务生命周期](https://a2a-protocol.org/latest/topics/life-of-a-task/)

<details>
<summary>重启后怎样找到任务和会话</summary>

保存本地任务号、执行端和对方返回的任务号或会话号。远程 A2A 服务会生成自己的任务号。本地的 `T17` 只在本地使用。

重启后先查询对方，再决定是否恢复。如果提交后丢失回执，又无法按请求标识核对，就标记为待核实。A2A 允许服务端按消息编号去重，不能假定每个服务都实现了去重。

[A2A 操作语义与任务标识](https://a2a-protocol.org/latest/specification/)

</details>

## 多个 Agent 怎样分工

[![主从模式由 Codex 分派两份审查，流水线先实现再审查，对等模式允许各方相互委托。](../../site/public/diagrams/agent-engineering/08-scheduling.svg)](../../site/public/diagrams/agent-engineering/08-scheduling.svg)

审查登录代码时，建议从**主从模式**开始。Codex 把同一版本分别交给 Claude 检查逻辑、Gemini 检查测试覆盖，最后核对两份报告。每份报告都要标明对应的代码版本。

如果第二步必须读取第一步的产物，就按流水线执行。允许对等委托时，运行时要沿父任务追踪调用链，拦截循环，并对整棵任务树限制并发、耗时和费用。

<details>
<summary>两个 Agent 可以共享哪些内容</summary>

- **私有会话**各自保存对话历史。任务关联不会自动同步聊天记录。
- **任务输入**只带固定版本的差异、重试规则和报告格式。
- **共享产物**按权限读取。由执行环境限制写入，报告中的文字不能授予新权限。

[工具执行权限](02-mcp-policy.md) · [上下文与运行报告](06-context-and-report.md)

</details>

返回[上一篇](07-scenario-regression.md) · [总览](README.md) · 下一篇 [Computer Use 的执行原理](computer-use.md)。
