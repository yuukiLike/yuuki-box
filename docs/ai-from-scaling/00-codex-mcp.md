# MCP 服务：保存与取回记录

把最简示例里的固定调用换成对话。给练习取一个项目名，两次会话都用这个名字指向同一份 Markdown。

## 保存与取回

在 Codex 或 Pi 输入 `/mcp` 检查 `yuuki-continue`。首次使用先[接入 Codex](#接入-codex)或[接入 Pi](#接入-pi)。

同名项目再次保存会覆盖原记录。已有 `mcp-learning` 记录时，先换名，取回时用新名字。

<div class="example-pair">

```text title="保存提示词" frame="code" wrap
请调用 yuuki-continue 的 save_checkpoint，为 mcp-learning 保存接续记录。
我已理解 Codex 提供 MCP 客户端。
下一步读 examples/mcp/codex-records/src/server.ts，找到保存记录的代码。
能解释参数怎样变成 Markdown 就停。
```

```text title="核对保存回执" wrap
saved=true
path 指向练习项目的 Markdown
```

</div>

打开回执中的 `path` 核对内容。默认路径是 `~/.yuuki/continue/mcp-learning.md`。

<div class="example-pair">

```text title="新会话提示词" frame="code" wrap
请调用 yuuki-continue 的 resume，取回 mcp-learning 的接续记录。
展示返回的 Markdown 原文后就停。
```

```text title="核对取回结果" wrap
found=true
「下一步」与保存时一致
```

</div>

核对 `found=true` 和原文中的「下一步」。`resume` 回调只读取记录。已经能换会话取回同一份原文，就可以直接[进入下一个案例](../mcp-projects/codex-cache-statusline.md)。

## 接入 Codex

需要 Node.js ≥22.22、pnpm 11.14 和 Codex CLI。在仓库根目录安装依赖、编译服务。

```bash
pnpm mcp:codex-records:install
pnpm mcp:codex-records:build
```

在同一目录注册服务。

```bash
codex mcp add yuuki-continue -- \
  "$(command -v node)" \
  "$PWD/examples/mcp/codex-records/dist/server.js"
```

<details class="command-notes" id="mcp-add-command">
<summary>命令解析</summary>

`yuuki-continue` 是服务名。`--` 结束注册选项，后面是启动命令和参数。`$(command -v node)` 找到 Node，脚本的绝对路径以当前目录 `$PWD` 开头。

</details>

`codex mcp get yuuki-continue` 可核对写入的启动配置。重开 Codex CLI 后，在 `/mcp` 确认服务可用，再[保存与取回](#保存与取回)。[Codex CLI 接入说明](https://learn.chatgpt.com/docs/extend/mcp?surface=cli#configure-with-the-cli)

## 接入 Pi

按上文安装并编译后，用启动脚本的绝对路径注册。以下以 `~/codex/yuuki-box` 为例，按实际克隆位置替换仓库路径。

```bash
pi mcp add yuuki-continue -- \
  "$(command -v node)" \
  "$HOME/codex/yuuki-box/examples/mcp/codex-records/dist/server.js"
```

<details class="command-notes" id="pi-mcp-add-command">
<summary>命令解析</summary>

`--` 后依次是 `$(command -v node)` 找到的 Node 路径和启动脚本的绝对路径。Pi 将这两个路径保存到 `~/.pi/agent/mcp.json`，从其他项目打开 Pi 时也会使用这条注册。

</details>

在 Pi 会话中也可以在命令前加 `!` 执行。注册后输入 `/reload`，再用 `/mcp` 确认 `yuuki-continue` 已连接。两个 Host 使用同一记录目录和 `project` 时，可以[取回同一条记录](#保存与取回)。[Pi 的 `!` 用法](https://docs.pi.dev/latest/usage#run-a-terminal-command)

若 `/mcp` 显示 `MCP connection closed`，运行 `pi mcp list` 查看启动错误。若 Node 找不到 `dist/server.js`，核对编译产物的绝对路径，再重跑注册命令覆盖同名配置。[Pi MCP 排查说明](https://docs.pi.dev/latest/mcp#diagnose-connection-problems)

<div class="heading-alias" id="先看-mcp-全景" aria-hidden="true"></div>

## MCP 架构

Codex 是 Host，自带 MCP Client。本例提供 Server。一次本地调用经过四步。

1. `codex mcp add` 保存 Node 路径和脚本路径。Host 加载配置后，Client 启动服务进程，通过 stdin 和 stdout 通信。
2. Client 通过 `tools/list` 获取工具定义。Host 按自己的工具策略把可用的名称、说明和参数规则提供给模型。
3. 模型提出工具名和实参。Host 接受调用后，由 Client 发送 `tools/call`。
4. Server 校验参数并执行回调，再由 Host 把结果交给模型。

配置写入、会话加载配置、服务连通是三个时点。Host 可以在会话启动后后台连接，也可以提供重载入口。[MCP 角色与平台](../ai-communication/04-mcp.md#先分清你hostclientserver) · [Claude Code 工具可用性](https://code.claude.com/docs/en/mcp#tool-availability)

## 对照源码

打开源码，沿 `server.registerTool('save_checkpoint', 工具定义, 回调)` 看三个位置。

| 位置 | 作用 |
| --- | --- |
| 工具名和 `description` | 模型据此判断何时调用，例如保存进度时选 `save_checkpoint`。 |
| `inputSchema` | 告知模型该传 `project` 和 `next` 等参数，SDK 在运行时校验输入。 |
| 回调 | `save_checkpoint` 调用 `writeFile()` 和 `rename()` 写入记录，`resume` 调用 `readFile()` 读取原文。 |

工具说明描述用途，实际动作由回调和进程权限决定。`resume` 的回调读取 Markdown，独立的统计层还会写入 SQLite。[查看 server.ts](../../examples/mcp/codex-records/src/server.ts) · [检查工具说明和实际行为](../agent-engineering/02-mcp-policy.md#权限边界与错误记录)

`serveStdio()` 是服务入口。修改源码后运行 `pnpm mcp:codex-records:build`，再重开会话以运行新的 `dist/server.js`。

<div class="heading-alias" id="本课完成" aria-hidden="true"></div>

<details id="stdio-test">
<summary>测试怎样验证启动、连接和退出</summary>

```bash
pnpm mcp:codex-records:check
```

`check` 检查 TypeScript 类型、编译并用 Node 自带的 `node --test` 运行 `tests/*.test.mjs`，其中包括 `usage.test.mjs`。测试回调的 `t` 是 Node 为该用例传入的 `TestContext`。两个辅助函数共用这一个 `t`，用 `t.after(...)` 登记各自的清理。[Node.js TestContext 文档](https://nodejs.org/api/test.html#class-testcontext)

在「只启动进程不算连接」这条用例里，测试代码扮演 Host。

1. `fixture(t)` 通过 `mkdtemp` 在系统临时目录下创建一个带随机后缀的空目录，并登记用例结束后删除。
2. `connect(t, directory, { initialize: false })` 启动真正的 `dist/server.js`，用环境变量传入临时目录，并登记关闭进程。stdin 保持打开，测试跳过 MCP 初始化，也没有调用工具。
3. 等待 150 毫秒后检查服务尚未返回退出码、统计文件尚未创建。`host.close()` 关闭 stdin，等待服务正常退出。

计数由示例的 `UsageTransport` 实现。它将**首次成功的协议响应**记为一次连接，通常初始化或服务发现成功就已计数。生成一次 `tools/call` 的响应才进入调用统计，查看统计本身除外。`resume` 正常返回 `found=false` 时，工具调用仍然成功。[测试代码](../../examples/mcp/codex-records/tests/usage.test.mjs) · [计数细则](../../examples/mcp/codex-records/README.md#查看调用计数)

</details>

<details>
<summary>参数、存储目录与客户端源码</summary>

- [工具参数与存储目录](../../examples/mcp/codex-records/README.md#保存什么保存在哪里)
- [最简客户端与通信排查](00-minimal-mcp.md#选读)

</details>

[案例顺序](../mcp-projects/README.md) · [下一篇：Codex 缓存状态栏](../mcp-projects/codex-cache-statusline.md)
