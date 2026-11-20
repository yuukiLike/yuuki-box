---
next:
  link: /ai-from-scaling/00-codex-mcp/
  label: MCP 记录服务
---

# MCP 最简 demo：工具调用与文件读写

本章演示从 Host 到 Server 的整条调用链，不是在现有应用里安装 MCP 服务。脚本模拟宿主，不接入模型；客户端和服务端仍通过 MCP 真实通信。

[![最简 demo 的三个角色：demo.ts 代替 Codex、Zed 或 Raycast 等宿主，与 client.ts 同进程运行；MCP 客户端通过 stdio 与独立子进程中的服务端真实通信，server.ts 执行工具](../../site/public/diagrams/ai-from-scaling/00-minimal-mcp-roles.svg)](../../site/public/diagrams/ai-from-scaling/00-minimal-mcp-roles.svg)

<div class="heading-alias" id="教学流程与你的操作" aria-hidden="true"></div>
<div class="heading-alias" id="实验流程" aria-hidden="true"></div>

## MCP 工具调用流程

[![客户端用 tools/list 获取工具清单，用 tools/call 发送工具名和参数；服务端校验参数、执行工具并返回结果](../../site/public/diagrams/ai-from-scaling/00-minimal-mcp-flow.svg)](../../site/public/diagrams/ai-from-scaling/00-minimal-mcp-flow.svg)

已知工具定义时，可直接用 `tools/call`，不必每次先发 `tools/list`。

<div class="heading-alias" id="1-运行先看到完整结果" aria-hidden="true"></div>
<div class="heading-alias" id="1-运行与结果" aria-hidden="true"></div>

## 运行与结果

`save_checkpoint` 把记录写入 Markdown；重启服务后，`resume` 从同一文件取回原文。持久化由工具实现，不是 MCP 自带的记忆。

在仓库根目录安装依赖、运行演示（Node.js&nbsp;≥22.22、pnpm&nbsp;11.14）：

```bash
pnpm install:mini-mcp
pnpm demo:mini-mcp
```

输出如下（省略启动日志与部分记录）：

```text
[MCP] tools/list → save_checkpoint, resume
[MCP] tools/call → save_checkpoint | project=yuuki-box
[结果] 保存成功 | saved=true
[文件] <临时目录>/yuuki-box.md
[演示] 原服务进程已关闭；使用同一存储目录启动新进程。
[MCP] tools/call → resume | project=yuuki-box
[结果] 读取成功 | found=true
[文件] <临时目录>/yuuki-box.md

--- resume 返回的 Markdown ---
# yuuki-box
……
## 下一步
test
……
--- Markdown 结束 ---
[验证] 新进程已从同一文件读回记录。
[清理] 演示临时目录已删除。
```

核对 `saved=true`、重启后的 `found=true` 以及返回的原文。方括号是客户端日志标签，不是协议字段。演示安装后可离线运行。

接入 Codex：[MCP 记录服务](00-codex-mcp.md) → [本地天气](07-weatherkit-mcp.md)。

<div class="heading-alias" id="选读与参考" aria-hidden="true"></div>

## 选读

<details>
<summary>源码与调试</summary>

1. [demo.ts](../../examples/minimal-mcp/src/demo.ts) 安排调用，固定工具名和参数。
2. [client.ts](../../examples/minimal-mcp/src/client.ts) 通过 `listTools()` 和 `callTool()` 收发 MCP 消息。
3. [server.ts](../../examples/minimal-mcp/src/server.ts) 注册工具，在回调中实际读写文件。

检查非法参数：

```bash
pnpm demo:mini-mcp --invalid
```

SDK 按[输入规则](../../examples/minimal-mcp/src/contracts.ts)拒绝项目名 `../outside`；演示应以非零状态退出。

<div class="heading-alias" id="typescript-stack" aria-hidden="true"></div>

- [TypeScript 技术栈](extra-mcp-typescript.md)：Zod 校验、编译、进程通信和测试。
- [MCP 工具发现与调用](../ai-communication/04-mcp.md)：消息格式、协议版本和错误类型。

</details>
