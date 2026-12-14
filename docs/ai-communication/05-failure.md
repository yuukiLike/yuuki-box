# 第五章：取消、超时与重试

客户端只等 20 毫秒，服务端需要 120 毫秒。先预测两端各会记下什么。

## 先运行

<div class="example-pair">

```bash title="运行命令" frame="code" wrap
node docs/ai-communication/labs/05-failure.ts
```

```text title="两次请求的结果" wrap
第一次等待超时 → 服务端累计读取 1 次
第二次取消等待 → 服务端累计读取 2 次
```

</div>

<div class="heading-alias" id="看图" aria-hidden="true"></div>

## 客户端等待与服务端执行

[![客户端在 20 毫秒时停止等待，服务端在 120 毫秒时才完成读取](../../site/public/diagrams/ai-communication/05-timeout.svg)](../../site/public/diagrams/ai-communication/05-timeout.svg)

服务端在内存中记录读取次数，不修改用户文件。第二次读取由脚本主动发起，客户端没有自动重试。

## 再试一次之前

重试前<mark class="key">确认上一次是否已执行</mark>，避免重复操作。

请求 id 只配对回答，不保证操作只执行一次。[JSON-RPC 规范](https://www.jsonrpc.org/specification)

<div class="heading-alias" id="到这里就停" aria-hidden="true"></div>

## 验收标准

第一次请求超时，服务端仍读了一次；第二次取消等待，服务端读数仍增至两次。

<details>
<summary>代码与迟到结果</summary>

源码：[05-failure.ts](labs/05-failure.ts) · [rpc-client.ts](labs/rpc-client.ts) · [note-server.ts](labs/note-server.ts)。

实验里的 `AbortController` 只取消客户端等待，没有把取消消息发给服务端。

超时或取消会删除等待项；迟到结果被忽略，不会把原调用改成成功。

| 响应状态 | 可确认的信息 |
| --- | --- |
| 成功响应 | 服务端明确返回结果 |
| 错误响应 | 服务端明确返回错误 |
| 超时或断线 | 最终结果没有可靠到达，执行情况可能未知 |
| 点击取消 | 用户要求停止，还要继续传给执行方 |

实验不自动重试；应用需按操作约定去重、查询结果或人工核对。

</details>

<details class="qa">
<summary>怎样把取消传下去？</summary>

MCP 普通请求用 `notifications/cancelled`，任务增强请求用 `tasks/cancel`；仍需处理迟到结果。[取消规范](https://modelcontextprotocol.io/specification/2025-11-25/basic/utilities/cancellation)

Yuuki 的 [run.cancel](../../examples/shared/runtime/Sources/main.swift:236) 取消 Swift 任务和网络请求、唤醒待确认操作；已完成工具仍保留记录。[运行时说明](../../examples/shared/runtime/README.md)

运行恢复见[把一次运行管到底](../agent-engineering/05-harness-vertical-slice.md)。

</details>

[上一课](04-mcp.md) · [目录](README.md) · [HTTP 重连](03-sse-http.md)
