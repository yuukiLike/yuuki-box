# MCP 最简 demo：工具调用与文件读写

换一个进程，保存的记录还能取回吗？脚本启动两次服务，通过 MCP（Model Context Protocol）调用工具。第一次写入 Markdown，第二次从同一个临时目录读回。无需模型或账号。

<div class="heading-alias" id="1-运行先看到完整结果" aria-hidden="true"></div>
<div class="heading-alias" id="1-运行与结果" aria-hidden="true"></div>

## 运行与结果

在仓库根目录运行。需 Node.js&nbsp;≥22.22 和 pnpm&nbsp;11.14。

<div class="example-pair">

```bash title="运行命令" frame="code"
pnpm mcp:minimal:install
pnpm mcp:minimal:demo
```

```text title="成功时的输出"
[结果] 保存成功 | saved=true
[结果] 读取成功 | found=true
```

</div>

终端的两条 `[文件]` 日志应指向同一个路径。`save_checkpoint` 写入记录，重启后的 `resume` 读回原文。

<details>
<summary>调用与重启日志</summary>

安装依赖后可离线运行示例。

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
换一个项目名，再读一次记录。
……
--- Markdown 结束 ---
[验证] 新进程已从同一文件读回记录。
[清理] 演示临时目录已删除。
```

</details>

## 只换项目名

再跑一次演示。重启后连续调用两次 `resume`，第二次把项目名从 `yuuki-box` 改成 `another-project`。先预测结果，再执行。

```bash
pnpm mcp:minimal:demo --compare
```

<details class="qa">
<summary>为什么同一次连接能先返回 true，再返回 false？</summary>

服务端用目录和项目名拼出路径。演示只写入了 `yuuki-box.md`，所以两次查询结果不同。

| 项目名 | 要读的文件 | 工具结果 |
| --- | --- | --- |
| `yuuki-box` | `yuuki-box.md` | `found=true` |
| `another-project` | `another-project.md` | `found=false` |

第二次调用正常返回了“没有记录”。如果连接断开，客户端连这条结果也收不到。[对照超时与取消](../ai-communication/05-failure.md)

</details>

[下一篇 · 在 Codex 中保存与取回记录](00-codex-mcp.md#保存与取回)

<details id="接入-pi">
<summary>接入 Pi</summary>

演示完成后，在仓库根目录注册已编译的服务。练习记录单独保存在 `~/.yuuki/minimal-continue/`。

```bash
pi mcp add yuuki-minimal --env "YUUKI_CONTINUE_DIR=$HOME/.yuuki/minimal-continue" -- \
  "$(command -v node)" "$PWD/examples/mcp/minimal/dist/src/stdio.js"
```

用 [Pi 的服务列表](../mcp-projects/README.md#接入-pi)核对 `save_checkpoint` 和 `resume`。

</details>

<div class="heading-alias" id="教学流程与你的操作" aria-hidden="true"></div>
<div class="heading-alias" id="实验流程" aria-hidden="true"></div>

## MCP 工具调用流程

`demo.ts` 充当 Host，用固定的工具名和参数驱动 `client.ts`。Client 通过 stdio 与独立的 Server 进程交换真实 MCP 消息。

[![demo.ts 与 client.ts 在同一进程运行，Client 经 stdio 连接独立的 Server 进程](../../site/public/diagrams/ai-from-scaling/00-minimal-mcp-roles.svg)](../../site/public/diagrams/ai-from-scaling/00-minimal-mcp-roles.svg)

<details>
<summary>发现工具与调用工具的时序</summary>

[![客户端用 tools/list 获取工具清单，用 tools/call 发送工具名和参数；服务端校验参数、执行工具并返回结果](../../site/public/diagrams/ai-from-scaling/00-minimal-mcp-flow.svg)](../../site/public/diagrams/ai-from-scaling/00-minimal-mcp-flow.svg)

已知工具定义时，可直接用 `tools/call`，不必每次先发 `tools/list`。

</details>

<div class="heading-alias" id="选读与参考" aria-hidden="true"></div>

## 选读

<details>
<summary>源码与调试</summary>

1. [demo.ts](../../examples/mcp/minimal/src/demo.ts) 安排调用，固定工具名和参数。
2. [client.ts](../../examples/mcp/minimal/src/client.ts) 通过 `listTools()` 和 `callTool()` 收发 MCP 消息。
3. [server.ts](../../examples/mcp/minimal/src/server.ts) 注册工具，在回调中实际读写文件。

检查非法参数：

```bash
pnpm mcp:minimal:demo --invalid
```

SDK 按[输入规则](../../examples/mcp/minimal/src/contracts.ts)拒绝项目名 `../outside`；演示应以非零状态退出。

<div class="heading-alias" id="typescript-stack" aria-hidden="true"></div>

- [TypeScript 技术栈](extra-mcp-typescript.md)：Zod 校验、编译、进程通信和测试。
- [MCP 工具发现与调用](../ai-communication/04-mcp.md)：消息格式、协议版本和错误类型。

</details>

[下一课](00-codex-mcp.md)把脚本换成 Codex 或 Pi，检查两个会话能否取回同一份原文。
