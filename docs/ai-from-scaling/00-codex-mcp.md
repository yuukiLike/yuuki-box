# 跨会话保存与取回记录

`yuuki-continue` 把项目记录写入 Markdown。两个会话只要使用相同的存储目录和项目名，就能读到同一份文件。

<div class="heading-alias" id="先看-mcp-全景" aria-hidden="true"></div>
<div class="heading-alias" id="mcp-架构" aria-hidden="true"></div>

## 保存与取回

首次使用先[接入 Codex](#接入-codex)或[接入 Pi](#接入-pi)。<mark class="caution">同名保存会覆盖旧记录。</mark>练习时选未使用的项目名。

<div class="example-pair">

```text title="会话 A · 保存" frame="code" wrap
请调用 yuuki-continue 的 save_checkpoint。
项目 mcp-learning，下一步是核对页脚的命中率。返回文件路径。
```

```text title="新会话 B · 取回" frame="code" wrap
请调用 yuuki-continue 的 resume 取回 mcp-learning。
只展示 Markdown 原文。
```

</div>

<ol class="process-flow">
  <li><b>会话 A</b><code>saved=true</code></li>
  <li><b>同一份文件</b><code>mcp-learning.md</code></li>
  <li><b>会话 B</b><code>found=true</code></li>
</ol>

打开回执里的 `path`，对照原文中的「下一步」。默认文件在 `~/.yuuki/continue/`。换成不存在的项目名，`found=false` 表示读取完成、没有记录。

## 接入 Codex

在仓库根目录安装并编译。需 Node.js ≥22.22 和 pnpm 11.14。

```sh
pnpm mcp:codex-records:install
pnpm mcp:codex-records:build
codex mcp add yuuki-continue -- "$(command -v node)" \
  "$PWD/examples/mcp/codex-records/dist/server.js"
```

重开 Codex，输入 `/mcp` 核对连接。

<details id="接入-pi">
<summary>接入 Pi</summary>

安装并编译后，在仓库根目录运行。

```sh
pi mcp add yuuki-continue -- "$(command -v node)" \
  "$PWD/examples/mcp/codex-records/dist/server.js"
```

用 `/reload` 重载，再用 `/mcp` 检查。连接关闭时，用 `pi mcp list` 查看启动错误，核对脚本路径。

</details>

<details id="对照源码">
<summary>文件写入与调用计数</summary>

<div class="heading-alias" id="stdio-test" aria-hidden="true"></div>

`save_checkpoint` 先写临时文件，再用 `rename()` 替换目标。`resume` 只读原文。独立的统计层会写 SQLite，首次成功响应记一次连接，工具调用另计。

运行 `pnpm mcp:codex-records:check` 检查进程启动、连接和退出。

[工具实现](../../examples/mcp/codex-records/src/server.ts) · [计数规则](../../examples/mcp/codex-records/README.md#查看调用计数) · [进程测试](../../examples/mcp/codex-records/tests/usage.test.mjs)

</details>
