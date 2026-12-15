# 把外部工具接入 Harness

## 谁读取 README.md

在 [Swift 运行时](../../examples/shared/runtime/Sources/main.swift:317) 中，`run` 把请求交给 `tool`。找到 `case "read_file"`，可以看到内建工具只读工作区内符合路径规则的普通文件，最多读取 32 KiB 的 UTF-8 文本。运行时用 `tool_call_id` 将结果配回请求。

接入 MCP 后，由外部服务读取文件。宿主用 `tools/list` 发现工具，按来源区分同名工具。例如，宿主记录 `mcp.filesystem.read_file`，调用时向 `filesystem` 服务发送原名 `read_file`。

<div class="heading-alias" id="先看正常返回与中途断连" aria-hidden="true"></div>

## 正常返回与中途断连

以下是设计练习。仓库尚未实现 `ToolSource` 适配器和文件服务。用临时目录中的 `README.md` 作为测试文件。

1. **发送前**　核对工具来源、参数、路径和授权。保存调用意图，再发出 `tools/call`。
2. **正常返回**　核对请求 ID、类型和大小。保存回执，再把有长度限制的结果交给模型。
3. **中途断连**　请求已发出却没有回执，无法确认执行结果时，将结果记为 `unknown`，运行状态记为 `interrupted`。先核对外部状态，避免自动重放。

超时、取消和迟到的响应都要关联原请求。取消等待或恢复会话都不能撤销已完成的操作。

![宿主检查权限、保存意图后发出请求。收到结果时保存回执，断连时保留未知状态。](../../site/public/diagrams/agent-engineering/01-mcp-tool-source.svg)
