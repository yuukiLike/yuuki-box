---
prev:
  link: /ai-from-scaling/00-minimal-mcp/
  label: MCP 最简 demo
next:
  link: /ai-from-scaling/07-weatherkit-mcp/
  label: Apple 天气 MCP
---

# MCP 服务：保存与取回记录

用「接着做」MCP <mark class="key">保存记录，换会话取回</mark>。

## 接入 Codex

准备 Node.js ≥22.22、pnpm 11.14 和 Codex CLI。在仓库根目录安装依赖、编译服务：

```bash
pnpm install:codex-continue-mcp
pnpm build:codex-continue-mcp
```

接着注册服务：

```bash
codex mcp add yuuki-continue -- \
  "$(command -v node)" \
  "$PWD/examples/codex-continue-mcp/dist/server.js"

codex mcp get yuuki-continue
```

`$PWD` 表示当前目录。重开 Codex，在 `/mcp` 确认连接。

## 保存与取回

在 Codex 中说：

```text
用 yuuki-continue 给 mcp-learning 保存接续记录：
已理解 Codex 提供 MCP 客户端。
下一步读 examples/codex-continue-mcp/src/server.ts，找到保存记录的代码。
能解释参数怎样变成 Markdown 就停。
```

核对 `save_checkpoint` 的调用结果，以及 `~/.yuuki/continue/mcp-learning.md` 的内容。

换一个 Codex 会话：

```text
用 yuuki-continue 取回 mcp-learning 的接续记录，先展示原文。
```

`resume` 应返回原文，不执行其中的下一步。同项目再次保存会替换整份记录。

<div class="heading-alias" id="先看-mcp-全景" aria-hidden="true"></div>

## MCP 架构

<mark class="key">本章只提供 Server</mark>，不再模拟整条调用链。Codex 是 Host，内置 MCP Client。模型提出调用，Codex 检查，Client 经 stdio 发请求，Server 读写文件并返回结果。

通用架构图和其他宿主的接入方式见[MCP 角色与平台](../ai-communication/04-mcp.md#先分清你hostclientserver)。

## 对照源码

在 [server.ts](../../examples/codex-continue-mcp/src/server.ts) 中定位：

- `registerTool()`、`inputSchema`：注册工具、声明参数。
- `writeFile()`、`rename()`、`readFile()`：保存或取回记录。
- `serveStdio()`：通过标准输入、输出连接 Codex。

改源码后重新运行 `build` 并重开会话：Codex 启动的是 `dist/server.js`。

<div class="heading-alias" id="本课完成" aria-hidden="true"></div>

下一篇：[查询本地天气](07-weatherkit-mcp.md) · [其他 MCP 案例](../mcp-projects/README.md)

<details>
<summary>接入文档与源码</summary>

- [Codex 客户端配置](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)
- [工具参数与存储目录](../../examples/codex-continue-mcp/README.md)
- [客户端实现与通信排查](00-minimal-mcp.md#选读)

</details>
