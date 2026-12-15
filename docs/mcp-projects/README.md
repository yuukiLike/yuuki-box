# 用 MCP 计算缓存命中率

Codex 通过 MCP（Model Context Protocol，模型上下文协议）调用 `cache-stats` 服务的 `get_cache_stats` 工具。传入同一次请求的总输入和缓存命中数，即可得到命中率。

<div class="heading-alias" id="按成果选择" aria-hidden="true"></div>
<div class="heading-alias" id="按难度排序" aria-hidden="true"></div>

## 直接调用

已在 `/mcp` 看到 `cache-stats` 时，在对话中发送下面的请求。首次使用先[登记服务](#登记服务)。

<div class="example-pair">

```text title="发送给 Codex" frame="code" wrap
请调用 get_cache_stats，传入 inputTokens=200、cachedInputTokens=100，显示工具返回的原始结果。
```

```json title="工具返回"
{ "hitRate": 0.5 }
```

</div>

**命中率 = 缓存命中数 ÷ 总输入。** 总输入已包含命中部分。手动调用只计算传入的数值。要自动读取当前对话的用量，接入 [Codex 缓存状态栏](codex-cache-statusline.md)。

## 登记服务

需 Node.js ≥22.22、pnpm 11.14 和 Codex CLI。在仓库根目录运行。已有同名配置时，先核对路径，重新登记会更新它。

```sh
pnpm mcp:codex-cache-statusline:install
pnpm mcp:codex-cache-statusline:build
codex mcp add cache-stats -- "$(command -v node)" \
  "$PWD/examples/mcp/codex-cache-statusline/dist/src/cache-stats-stdio.js"
codex mcp get cache-stats
```

<details class="command-notes">
<summary>命令解析</summary>

`--` 后是 Node 和脚本的绝对路径。Codex 按配置启动服务，通过标准输入输出（stdio）交换消息。

[Codex MCP 配置](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)

</details>

核对脚本路径，重开 Codex，在 `/mcp` 确认服务已连接，再[调用工具](#直接调用)。

<details id="接入-pi">
<summary>用 Pi 调用同一个工具</summary>

安装并编译后，在仓库根目录运行。

```sh
pi mcp add cache-stats -- "$(command -v node)" \
  "$PWD/examples/mcp/codex-cache-statusline/dist/src/cache-stats-stdio.js"
pi mcp list
```

已打开的会话用 `/reload` 重载，再用 `/mcp` 检查连接。Codex 页脚是宿主扩展，Pi 可直接调用计算工具。

[Pi MCP 配置](https://docs.pi.dev/latest/mcp#quick-setup)

</details>

<details>
<summary>不接模型，检查真实 MCP 调用</summary>

安装后运行 `pnpm mcp:codex-cache-statusline:check`。测试会启动服务，在临时目录验证工具、资源读取和不同对话的隔离。

[协议测试](../../examples/mcp/codex-cache-statusline/tests/cache-statusline.test.ts) · [工具注册](../../examples/mcp/codex-cache-statusline/src/cache-stats-stdio.ts) · [命中率计算](../../examples/mcp/codex-cache-statusline/src/cache.ts)

</details>

## 进阶与选修

<div class="heading-alias" id="两套天气教程怎么选" aria-hidden="true"></div>
<div class="heading-alias" id="想继续研究哪一层" aria-hidden="true"></div>
<div class="heading-alias" id="延伸方向" aria-hidden="true"></div>

<details>
<summary>调用报文与实现</summary>

- [工具调用与资源读取](../ai-communication/04-mcp.md) · 对照两条请求
- [TypeScript 参数校验](../ai-from-scaling/extra-mcp-typescript.md) · 定位错误输入
- [工具源](../agent-engineering/01-mcp-tool-source.md) → [调用权限](../agent-engineering/02-mcp-policy.md)
- [工具调用简史](../ai-from-scaling/extra-tool-use-story.md)

</details>

<details>
<summary>其他本地案例与远程授权</summary>

- [记录服务](../ai-from-scaling/00-codex-mcp.md) · 跨会话读写同一份文件
- [本地天气](../ai-from-scaling/07-weatherkit-mcp.md) · 按逐小时预报找出门时段
- [Blender 建模](../ai-from-scaling/05-blender-mcp.md) · 从尺寸生成 STL
- [GitHub 修复验证](../ai-from-scaling/06-github-lab-mcp.md) · 三个版本共用一条断言
- [PR 审查](pr-review.md) · 组合提示词、资源和工具
- [远程天气与授权](../ai-communication/weather-mcp/README.md) · 在本地天气基础上增加 OAuth，尚未完成真实联调

</details>

<details>
<summary>音乐选修</summary>

[钢琴排练台](../ai-from-scaling/07-music-space-mcp.md) → [舞台预演台](../ai-from-scaling/08-music-photo-mcp.md)

</details>
