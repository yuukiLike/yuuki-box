# 「接着做」MCP 服务

Codex、Pi 等 Host 提供 MCP Client。Host 启动本例的 `dist/server.js`，Server 的工具回调存取 Markdown。

安装、编译、连接与跨会话验证见教程。[MCP 服务：保存与取回记录](../../../docs/ai-from-scaling/00-codex-mcp.md)

## 源码与检查

- 工具注册、Markdown 读写和 `serveStdio()` 入口。[src/server.ts](src/server.ts)
- 请求 ID 配对、调用计时和 SQLite 持久化。[src/usage.ts](src/usage.ts)
- 直接启动子进程，用临时目录验证连接、调用和退出。[tests/usage.test.mjs](tests/usage.test.mjs)

在仓库根目录检查类型、编译并运行测试。

```bash
pnpm mcp:codex-records:check
```

## 保存什么、保存在哪里

| 工具 | 输入 | 行为 |
| --- | --- | --- |
| `save_checkpoint` | 必填 `project`、`next`；可选 `context`、`stopWhen` | 保存或替换该项目的一份 Markdown |
| `resume` | `project` | 返回原文；不存在时返回 `found: false` |
| `get_usage_stats` | 无 | 返回连接次数、工具调用次数、成功/失败、耗时和 Host 软件分组 |

默认目录是 `~/.yuuki/continue/`。同项目再次保存会替换整份旧记录。项目名接受 1–64 个小写字母、数字或连字符，以字母或数字开头。多个会话同时保存时，以最后完成替换的记录为准。读取超过 16 KiB 的文件会报告错误。

需要独立目录时，在注册命令的 `--` 前加入 `--env YUUKI_CONTINUE_DIR=/你的绝对路径`。文件写入失败会作为工具错误返回，不会报告保存成功。

取回的记录会交给调用方会话。`stopWhen` 是文档里的停点说明，Agent 的执行仍由 Host 和用户控制。

## 查看调用计数

在已接入服务的会话中调用 `get_usage_stats`。

```text
用 yuuki-continue 查看调用统计。
```

统计从启用统计的版本开始。Node 自带的 SQLite 将数据保存在记录目录下的 `.usage.sqlite`。多个 MCP 进程共享该目录时，通过事务累加，重启后可以继续读取。

- **连接次数**按 stdio 服务进程统计。在首次跟踪到 `initialize`、`server/discover`、`tools/list` 或 `tools/call` 的 JSON-RPC `result` 时记一次。进程启动和失败的握手不产生连接计数。
- **调用次数**统计连接后已生成响应的 `tools/call`，包括输入校验失败、未知工具和工具自身的错误。`result.isError: true` 或 JSON-RPC `error` 计为失败。`found: false` 是正常的未找到。工具发现和 `get_usage_stats` 不增加调用数。
- **耗时**从收到请求计到生成响应，按工具、Host 和总体汇总。提前终止而未生成响应的调用不会进入统计。
- **Host 分组**按客户端声明的软件名称和版本汇总，缺失时显示 `null`。

只持久化连接标识、Host 名称/版本、工具名、计数、耗时和时间，不保存工具参数、项目名、Markdown 内容或错误正文。统计写入失败时，原有存取结果保留，响应文本和 stderr 会提示统计缺失；不会自动重置损坏的统计文件。查看不可读的统计会明确返回工具错误。

`codex mcp remove yuuki-continue` 移除 Codex 的服务配置。存储目录由服务单独管理。
