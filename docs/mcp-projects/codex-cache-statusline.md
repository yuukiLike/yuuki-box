# Codex 缓存状态栏

`CH` 显示当前对话**最近一次模型采样**的输入缓存命中率。Codex 提供对话 ID，用量 Hook 保存该对话的采样，`cache-stats` 用 ID 找到对应文件。

<div class="heading-alias" id="先复算-ch" aria-hidden="true"></div>
<div class="heading-alias" id="在-codex-登记服务" aria-hidden="true"></div>

## 登记用量 Hook

以下步骤沿用 Codex CLI 0.171.0 的实验页脚。先[登记 cache-stats](README.md#登记服务)，已连接可直接继续。

将 `PostModelRequest` 合并到 Codex 的 `hooks.json`（默认 `~/.codex/hooks.json`），保留其他事件和已有脚本。把两个占位路径换成 Node 和编译后的 `dist/src/latest-model-usage.js` 的绝对路径。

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

<details>
<summary>查找两个绝对路径</summary>

在仓库根目录运行。

```sh
command -v node
printf '%s\n' "$PWD/examples/mcp/codex-cache-statusline/dist/src/latest-model-usage.js"
```

[接入顺序图](../../site/public/diagrams/mcp-projects/codex-statusline-setup.svg) · [采样脚本](../../examples/mcp/codex-cache-statusline/src/latest-model-usage.ts) · [Hook 加载与信任](../agent-engineering/hooks.md#codex脚本复用加载与信任)

</details>

## 启用并选择提供方

```sh
codex --enable tui_extensions_statusline
```

<details class="command-notes">
<summary>命令解析</summary>

`--enable` 仅本次生效。此版本可用 `codex features enable tui_extensions_statusline` 持久启用。

[CLI 参考](https://learn.chatgpt.com/docs/cli/reference)

</details>

1. 在 `/hooks` 核对脚本路径并信任该 Hook。
2. 进入 `/statusline` → **Choose a status line provider** → **输入缓存命中率**。
3. 按 Esc 返回对话并发送消息。出现有效采样和缓存记录后，确认页脚显示 `CH` 百分比。

切回原生页脚时，在同一菜单选择 **Default status line**。

<div class="heading-alias" id="codex-读取机制" aria-hidden="true"></div>
<div class="heading-alias" id="本例如何生成状态栏" aria-hidden="true"></div>
<div class="heading-alias" id="会话与请求快照" aria-hidden="true"></div>
<div class="heading-alias" id="资源地址与页脚绑定" aria-hidden="true"></div>

## 验证与排查

<details>
<summary>找不到提供方、显示横线或读取超时</summary>

[![先检查实验开关和服务路径。若有缓存记录仍显示横线，在 /hooks 核对信任。按 F2 查看读取警告。](../../site/public/diagrams/mcp-projects/codex-statusline-troubleshooting.svg)](../../site/public/diagrams/mcp-projects/codex-statusline-troubleshooting.svg)

</details>

<details>
<summary>为什么单次命中率和累计值不同？</summary>

[![最近一次命中 79,616 个，总输入 84,756 个，CH 为 93.9%。整个对话累计命中率为 98.82%。](../../site/public/diagrams/mcp-projects/codex-statusline-readings.svg)](../../site/public/diagrams/mcp-projects/codex-statusline-readings.svg)

[其他用量入口](../../site/public/diagrams/mcp-projects/codex-statusline-usage-entrypoints.svg)

</details>

<details>
<summary>按对话 ID 追踪一次刷新</summary>

`PostModelRequest` 将最近一次采样写到 `~/.codex/cache-statusline/<线程 ID>.json`。刷新时，`renderFooter` 从读取请求的快照取得 `thread.id`，只读这一份文件。

[![请求快照中的线程 ID A 对应 Hook 写入的 A.json。服务合并快照和采样，Codex 绘制结果。](../../site/public/diagrams/mcp-projects/codex-statusline-session-snapshot.svg)](../../site/public/diagrams/mcp-projects/codex-statusline-session-snapshot.svg)

[原生与自定义页脚对照](../../site/public/diagrams/mcp-projects/codex-statusline-comparison.svg) · [页脚读取与绘制](../../examples/mcp/codex-cache-statusline/src/cache-stats-stdio.ts) · [Codex 页脚约定](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/skills/src/assets/samples/create-statusline/SKILL.md)

</details>

<div class="heading-alias" id="完整流程图" aria-hidden="true"></div>

[完整数据流图](../../site/public/diagrams/mcp-projects/codex-cache-statusline.svg) · [工具调用与资源读取](../ai-communication/04-mcp.md)
