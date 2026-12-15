# MCP 工具授权与结果限额

## 服务新增了一个删除工具

假设文件服务原本只有 `list_directory` 和 `read_file`。更新后，`tools/list` 多了 `delete_file`。宿主怎样保证它不会执行？

1. **展示前**　宿主把 `allowedTools` 限定为这两个只读工具。服务版本、描述或参数规则变化后重新检查。
2. **调用前**　核对来源、工具、参数、路径和审批。即使请求直接指定 `delete_file`，也应返回 `permission_denied`。测试服务收到的删除调用应为零。

这套策略尚未接入运行时。以下验证使用受控测试服务和临时目录，只模拟删除请求。

![发现工具后筛选允许清单，调用前再次校验，返回内容受到大小限制。](../../site/public/diagrams/agent-engineering/02-mcp-policy.svg)

<div class="heading-alias" id="权限边界与错误记录" aria-hidden="true"></div>

## 工具返回了什么

- **文本超过 262144 字节**　达到上限就停止接收，返回错误或标记截断。保存文件和交给模型的内容分别限制大小。
- **文本要求删除文件**　将内容作为外部材料处理。即使模型据此提出删除，调用前的权限检查仍须拒绝并记录。

## 服务进程能访问什么

`description` 和 `readOnlyHint` 都由服务提供。即使工具只读文件，进程也可能上传内容。核对启动程序、版本和依赖，在运行环境中限制目录、凭据和网络。删除与覆盖默认拒绝，须单独确认目标和授权范围。

日志只保存服务、工具、版本、脱敏参数摘要、耗时、字节数、截断标记、审批和终态。凭据和整段用户内容不进入日志。

[MCP 工具的安全考虑](https://modelcontextprotocol.io/specification/2026-07-28/server/tools#security-considerations)
