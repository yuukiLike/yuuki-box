# 缓存命中率与 Codex 页脚

<div class="heading-alias" id="先复算-ch" aria-hidden="true"></div>

## 工具和页脚从哪里取数

总输入 200 个 token，其中 150 个命中缓存。**命中率 = 150 ÷ 200 = 75%**。

- **调用工具**　`tools/call` 把这两个数交给 `get_cache_stats`，返回 `hitRate: 0.75`。
- **刷新页脚**　Codex 从 `tools/list` 返回的工具描述中取出页脚地址 `resourceUri`，按这个地址发出 `resources/read`。服务按当前对话最近一次采样计算。用量相同时，页脚显示 `CH75.0%`。

**把命中数改成 0，会让真实页脚归零吗？** 上面的演示用同一组数展示两种结果。实际调用工具只计算传入的参数，手动试算不会改写采样。刷新页脚也无需先调用工具。

<div class="heading-alias" id="参数校验" aria-hidden="true"></div>

两个数都须是非负整数。输入 200、命中 0，命中率是 `0`。两者都为 0，工具返回 `null`。命中数超过总输入时返回 `isError: true`。

<div class="heading-alias" id="完整流程图" aria-hidden="true"></div>

每次模型请求后，`PostModelRequest` Hook 把用量写入本机 `~/.codex/cache-statusline/<线程 ID>.json`。服务按读取请求中的 `thread.id` 找到对应文件。缺少采样、总输入为零或对话尚无缓存读写记录时，页脚显示 `CH —`。

![线程 A 的读取请求和 A.json 按同一线程 ID 配对，服务计算 CH，Codex 绘制页脚。](../../site/public/diagrams/mcp-projects/codex-statusline-session-snapshot.svg)

## 在本机接入 Codex

需 Node.js ≥22.22、pnpm 11.14 和 Codex CLI。以下命令在仓库根目录运行，实验页脚沿用 Codex CLI 0.171.0。

### 登记服务

`cache-stats` 是给这条连接起的本地名称，已有同名配置时先核对，避免覆盖。`--` 后是 Codex 启动服务的命令。服务对外提供的工具名仍是 `get_cache_stats`。

```sh wrap
pnpm mcp:codex-cache-statusline:install
pnpm mcp:codex-cache-statusline:build
codex mcp add cache-stats -- "$(command -v node)" \
  "$PWD/examples/mcp/codex-cache-statusline/dist/src/cache-stats-stdio.js"
codex mcp get cache-stats
```

重开 Codex，在 `/mcp` 确认连接，发送下面的请求。预期返回 `{"hitRate":0.75}`。

```text wrap
请调用 get_cache_stats，传入 inputTokens=200、cachedInputTokens=150，显示原始结果。
```

### 登记用量 Hook

取得 Node.js 和脚本的绝对路径。

```sh wrap
command -v node
printf '%s\n' "$PWD/examples/mcp/codex-cache-statusline/dist/src/latest-model-usage.js"
```

替换下面的两个路径，将 `PostModelRequest` 合并到 `~/.codex/hooks.json`，保留已有事件和脚本。

```json wrap
{
  "hooks": {
    "PostModelRequest": [{
      "hooks": [{
        "type": "command",
        "command": "\"/absolute/path/to/node\" \"/absolute/path/to/latest-model-usage.js\"",
        "timeout": 5
      }]
    }]
  }
}
```

1. 在终端运行 `codex --enable tui_extensions_statusline`。
2. 在 `/hooks` 核对脚本后信任该 Hook。
3. 在 `/statusline` 选择 **Choose a status line provider → 输入缓存命中率**。按 Esc 返回，发一条消息，对照最近一次采样复算 `CH`。

找不到提供方时检查实验开关和服务路径。读取超时按 F2 查看警告。恢复原生页脚时选择 **Default status line**。

页脚能显示，是否就说明 `get_cache_stats` 被调用过？下一章用 LabX 逐条核对请求。

[Codex 页脚约定](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/skills/src/assets/samples/create-statusline/SKILL.md)
